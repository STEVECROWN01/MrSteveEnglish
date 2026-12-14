/**
 * CONVERSIONS API (CAPI) — ENVOI SERVEUR (instruction propriétaire).
 *
 * Cette bibliothèque s'exécute UNIQUEMENT côté serveur (route
 * /api/meta-conversions). Elle transmet les événements du site au
 * Graph API de Meta avec le token d'accès stocké dans la variable
 * d'environnement SERVEUR META_CAPI_ACCESS_TOKEN — ce token est
 * SECRET : il ne doit JAMAIS être préfixé NEXT_PUBLIC_ (sinon il
 * serait embarqué dans le bundle JavaScript visible par tous) ni
 * commité dans le dépôt (il se configure dans Vercel → Settings →
 * Environment Variables).
 *
 * DÉDUPLICATION Pixel ↔ CAPI : le navigateur envoie chaque événement
 * via le pixel (fbq) et cette route envoie la copie serveur avec le
 * MÊME event_id. Meta regroupe automatiquement les deux copies
 * (event_name + event_id identiques) et n'en compte qu'une seule.
 *
 * Bonnes pratiques appliquées (doc Meta Conversions API) :
 *  • action_source = "website" (événement généré par la navigation) ;
 *  • user_data : email / téléphone hachés SHA-256 (normalisés avant
 *    hachage : email en minuscules sans espaces, numéro en chiffres
 *    E.164), plus fbp/fbc (cookies first-party du pixel),
 *    IP et user-agent réels captés côté serveur — Meilleur match
 *    possible des conversions ;
 *  • TASK 126 — external_id (identifiant visiteur anonyme du site,
 *    UUID mse_vid, haché SHA-256 — « hashing recommended » doc Meta) :
 *    chaque événement serveur porte TOUJOURS au moins une clé
 *    user_data, même sans PII connue (ViewContent à l'arrivée,
 *    Purchase sans données stockées) — corrige le diagnostic
 *    Events Manager « Send missing user data parameters » ;
 *  • fire-and-forget côté client : si l'envoi échoue, le pixel
 *    navigateur reste la source principale.
 */

import { META_PIXEL_ID, META_PIXEL_ID_PRELAUNCH } from "./meta-pixel";

/** Version du Graph API utilisée pour la Conversions API. */
const GRAPH_VERSION = "v21.0";

/** Token d'accès Conversions API principal (SECRET — serveur
 *  uniquement). */
function capiAccessToken(): string | undefined {
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  return token && token.trim().length > 0 ? token.trim() : undefined;
}

/** TASK 90 — Token d'accès Conversions API pour le PIXEL donné :
 *  le pixel PRE-LAUNCH peut avoir son propre token
 *  (META_CAPI_ACCESS_TOKEN_PRELAUNCH — Events Manager → pixel
 *  pre-launch → Paramètres → Conversions API → Générer un token) ;
 *  à défaut on réutilise le token principal — les tokens générés
 *  dans un même Business Manager couvrent souvent tous les actifs.
 *  Le pixel principal utilise toujours META_CAPI_ACCESS_TOKEN. */
function capiAccessTokenPour(pixelId: string): string | undefined {
  if (pixelId === META_PIXEL_ID_PRELAUNCH) {
    const dedie = process.env.META_CAPI_ACCESS_TOKEN_PRELAUNCH;
    const propre = dedie?.trim();
    if (propre && propre.length > 0) return propre;
  }
  return capiAccessToken();
}

/** True si AU MOINS un token CAPI est configuré (sinon la route
 *  répond ok:false sans tenter l'appel — le pixel navigateur
 *  fonctionne toujours, lui). TASK 90 : deux tokens possibles
 *  (principal + pre-launch optionnel). */
export function capiConfigured(): boolean {
  const dedie = process.env.META_CAPI_ACCESS_TOKEN_PRELAUNCH;
  return Boolean(capiAccessToken() || (dedie && dedie.trim().length > 0));
}

/** Normalise puis hache une valeur en SHA-256 (hex) pour user_data.
 *  Doc Meta : email → minuscules + trim ; téléphone → chiffres
 *  uniquement au format E.164 (indicatif pays inclus). */
async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function normalizePhone(e164: string): string {
  return e164.replace(/[^\d]/g, "");
}

/* ============================================================
 * TASK 129 — EVENT MATCH QUALITY (instruction propriétaire : alertes
 * « Update Recommended » Events Manager sur PageView/ViewContent/
 * Purchase ; paramètres fn/ln/ct/co quasi absents). Doc Meta
 * (Customer Information Parameters) : les prénoms/noms/villes se
 * normalisent en MINUSCULES, SANS diacritiques (é → e), LETTRES
 * UNIQUEMENT (a-z) avant hachage — « Étienne Dupont » →
 * « etienne » / « dupont », « Porto-Novo » → « portonovo ».
 * ============================================================ */
/** Normalisation Meta d’un texte de nom/ville : trim → minuscules →
 *  suppression des diacritiques (décomposition NFD, marques
 *  combinantes retirées) → lettres a-z uniquement (espaces, tirets,
 *  apostrophes, ponctuation retirés). Vide si rien ne survit. */
function normalizeNameText(valeur: string): string {
  return valeur
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z]/g, "");
}

/** Événements autorisés via cette route (liste blanche) — évite tout
 *  abus de l'endpoint avec des noms arbitraires. */
const ALLOWED_EVENTS = new Set([
  "PageView",
  "ViewContent",
  "Lead",
  "InitiateCheckout",
  "Purchase",
]);

export function isAllowedEvent(eventName: string): boolean {
  return ALLOWED_EVENTS.has(eventName);
}

/** Données d'identification du prospect reçues du navigateur (brutes
 *  — hachées AVANT tout envoi à Meta). */
export type ServerUserData = {
  email?: string;
  phoneE164?: string;
  /** TASK 129 — prénom (fn) / nom (ln) du prospect : la liste
   *  Customer Information de Meta (email, first name, last name,
   *  phone…) alimente l’Event Match Quality ; hachés SHA-256 côté
   *  serveur avec la normalisation Meta (minuscules, sans
   *  diacritiques, lettres uniquement). */
  firstName?: string;
  lastName?: string;
  /** TASK 129 — ville (ct) du prospect. */
  city?: string;
  /** TASK 129 — code pays ISO 3166-1 alpha-2 minuscule (co),
   *  ex. « bj » — seule valeur acceptée. */
  country?: string;
  /** TASK 126 — identifiant visiteur anonyme du site (UUID mse_vid,
   *  généré côté navigateur) : brut ici, haché SHA-256 dans
   *  buildUserData (doc Meta : external_id, « hashing recommended ») —
   *  garantit au moins une clé user_data sur CHAQUE événement
   *  serveur (diagnostic Events Manager résolu). */
  externalId?: string;
  fbp?: string;
  fbc?: string;
  clientIpAddress?: string;
  clientUserAgent?: string;
};

/** Construit l'objet user_data haché pour le Graph API. Exportée
 *  pour le test unitaire (t126) : vérification des hachages SHA-256
 *  contre des vecteurs connus. */
export async function buildUserData(
  userData: ServerUserData,
): Promise<Record<string, unknown>> {
  const out: Record<string, unknown> = {};
  if (userData.email) {
    out.em = [await sha256Hex(normalizeEmail(userData.email))];
  }
  if (userData.phoneE164) {
    out.ph = [await sha256Hex(normalizePhone(userData.phoneE164))];
  }
  /* TASK 129 — fn/ln/ct/co : normalisation Meta PUIS hachage SHA-256
     (identique à em/ph). Un nom d’un seul mot ne remplit que fn ;
     une valeur qui ne survit pas à la normalisation (chiffres,
     ponctuation seuls) est omise — jamais de clé vide envoyée. */
  if (userData.firstName) {
    const fn = normalizeNameText(userData.firstName);
    if (fn) out.fn = [await sha256Hex(fn)];
  }
  if (userData.lastName) {
    const ln = normalizeNameText(userData.lastName);
    if (ln) out.ln = [await sha256Hex(ln)];
  }
  if (userData.city) {
    const ct = normalizeNameText(userData.city);
    if (ct) out.ct = [await sha256Hex(ct)];
  }
  if (userData.country) {
    /* co : code ISO 3166-1 alpha-2 MINUSCULE uniquement — toute
       autre valeur (nom complet, code majuscule, 3 lettres…) est
       omise : un mauvais format ne matche jamais. */
    const co = userData.country.trim().toLowerCase();
    if (/^[a-z]{2}$/.test(co)) out.co = [await sha256Hex(co)];
  }
  if (userData.externalId) {
    /* TASK 126 — external_id : identifiant visiteur anonyme du site
       (UUID mse_vid), haché SHA-256 comme em/ph. Clé TOUJOURS
       présente → plus aucun événement serveur sans user_data. */
    out.external_id = [await sha256Hex(userData.externalId.trim())];
  }
  if (userData.fbp) out.fbp = userData.fbp;
  if (userData.fbc) out.fbc = userData.fbc;
  if (userData.clientIpAddress) out.client_ip_address = userData.clientIpAddress;
  if (userData.clientUserAgent) out.client_user_agent = userData.clientUserAgent;
  return out;
}

/** Extrait l'IP réelle du visiteur des en-têtes (Vercel : x-forwarded-for). */
function clientIpFromHeaders(headers: Headers): string | undefined {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip") ?? undefined;
}

/* ============================================================
 * TASK 127 — EXCLUSION DU TRACKING PAR ADRESSE IP (variables
 * d'environnement Vercel TRACKING_EXCLUDED_IP_1 et
 * TRACKING_EXCLUDED_IP_2, instruction propriétaire : depuis ses
 * propres appareils — ordinateur et/ou téléphone — AUCUN
 * événement de tracking ne doit partir vers Meta).
 * ============================================================ */
/** Liste des adresses IP EXCLUES du tracking. Chaque variable peut
 *  contenir une adresse (ex. IP de l'ordinateur / du téléphone) ou
 *  plusieurs séparées par des virgules ; une variable vide, absente
 *  ou non-renseignée est simplement ignorée — configurer une seule
 *  des deux ou les deux fonctionne indifféremment. Lecture à CHAQUE
 *  appel : un changement de variable côté Vercel (puis redeploy)
 *  s'applique aux nouvelles requêtes. */
export function excludedIpList(): string[] {
  const out: string[] = [];
  for (const key of ["TRACKING_EXCLUDED_IP_1", "TRACKING_EXCLUDED_IP_2"]) {
    const raw = process.env[key];
    if (typeof raw !== "string") continue;
    for (const part of raw.split(",")) {
      const ip = part.trim().toLowerCase();
      if (ip) out.push(ip);
    }
  }
  return out;
}

/** TASK 127 — Le visiteur à l'origine de cette requête peut-il être
 *  tracé ? false si son IP (première valeur de x-forwarded-for côté
 *  Vercel) figure dans la liste d'exclusion. Deux points d'appel :
 *  la route /api/meta-conversions (aucune copie serveur d'une IP
 *  exclue n'atteint le Graph API — y compris le Purchase de
 *  /bienvenue) et la route /api/tracking-status (le navigateur d'une
 *  IP exclue ne charge JAMAIS le pixel). Sécurité du défaut : sans
 *  IP identifiable (hors Vercel, en-tête absent), on ne bloque
 *  JAMAIS — les visiteurs normaux ne peuvent pas être pénalisés. */
export function trackingAllowedForHeaders(headers: Headers): boolean {
  const excluded = excludedIpList();
  if (excluded.length === 0) return true;
  const ip = clientIpFromHeaders(headers);
  if (!ip) return true;
  return !excluded.includes(ip.trim().toLowerCase());
}

/** Lit un cookie first-party depuis l'en-tête Cookie de la requête. */
function cookieFromHeaders(headers: Headers, name: string): string | undefined {
  const cookie = headers.get("cookie");
  if (!cookie) return undefined;
  const match = cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : undefined;
}

export type ServerEventInput = {
  eventName: string;
  eventId: string;
  /** TASK 90 — pixel cible (liste blanche : META_PIXEL_ID ou
   *  META_PIXEL_ID_PRELAUNCH) ; absent → pixel principal. */
  pixelId?: string;
  eventSourceUrl?: string;
  customData?: Record<string, unknown>;
  userData?: {
    email?: string;
    phoneE164?: string;
    /** TASK 129 — prénom/nom/ville/code pays du prospect : relayés
     *  depuis le navigateur, hachés en fn/ln/ct/co dans
     *  buildUserData. */
    firstName?: string;
    lastName?: string;
    city?: string;
    country?: string;
    /** TASK 126 — identifiant visiteur (mse_vid) : brut ici,
     *  haché en external_id dans buildUserData. */
    externalId?: string;
    fbp?: string;
    fbc?: string;
  };
  requestHeaders: Headers;
};

/**
 * Envoie UN événement au Graph API (Conversions API). Retourne
 * { ok, status?, error? } — jamais d'exception : l'appelant
 * (la route API) répond toujours 200 avec ok:true/false pour ne pas
 * polluer la console du navigateur en cas d'échec côté Meta.
 */
export async function sendServerEvent(
  input: ServerEventInput,
): Promise<{ ok: boolean; status?: number; error?: string }> {
  /* TASK 90 — pixel cible : tunnel pre-launch → pixel pre-launch,
     sinon pixel principal (défaut rétro-compatible avec les clients
     qui n'envoient pas encore pixelId). La route a déjà validé ce
     pixelId contre la liste blanche ; on revérifie ici par sûreté —
     un identifiant arbitraire ne peut JAMAIS atteindre le Graph
     API. */
  const pixelId =
    input.pixelId === META_PIXEL_ID_PRELAUNCH
      ? META_PIXEL_ID_PRELAUNCH
      : META_PIXEL_ID;
  const token = capiAccessTokenPour(pixelId);
  if (!token) {
    return {
      ok: false,
      error:
        "CAPI non configuré (token absent pour ce pixel — " +
        (pixelId === META_PIXEL_ID_PRELAUNCH
          ? "META_CAPI_ACCESS_TOKEN_PRELAUNCH / META_CAPI_ACCESS_TOKEN"
          : "META_CAPI_ACCESS_TOKEN") +
        ")",
    };
  }

  try {
    const userData = await buildUserData({
      ...input.userData,
      fbp: input.userData?.fbp ?? cookieFromHeaders(input.requestHeaders, "_fbp"),
      fbc: input.userData?.fbc ?? cookieFromHeaders(input.requestHeaders, "_fbc"),
      clientIpAddress: clientIpFromHeaders(input.requestHeaders),
      clientUserAgent: input.requestHeaders.get("user-agent") ?? undefined,
    });

    const payload = {
      data: [
        {
          event_name: input.eventName,
          event_time: Math.floor(Date.now() / 1000),
          event_id: input.eventId,
          action_source: "website",
          event_source_url: input.eventSourceUrl,
          user_data: userData,
          custom_data: input.customData ?? {},
        },
      ],
    };

    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${pixelId}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return { ok: false, status: res.status, error: body.slice(0, 500) };
    }
    return { ok: true, status: res.status };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erreur inconnue",
    };
  }
}
