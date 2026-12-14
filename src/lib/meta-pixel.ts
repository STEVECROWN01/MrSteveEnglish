/* TASK 129 — import du référentiel pays : code ISO alpha-2 depuis
   le nom français du pays (paramètre co de Meta, alimenté par la
   fiche d'inscription du formulaire). */
import { PAYS_VILLES } from "./pays-villes";

/**
 * TASK 59 — META PIXEL (instruction propriétaire, Events Manager) :
 * mesure d'audience et de conversion pour les campagnes Meta
 * (Facebook / Instagram).
 *
 * CONVERSIONS API (CAPI) — configuration complémentaire : chaque
 * événement de conversion est envoyé en DOUBLE —
 *   1. Côté NAVIGATEUR (pixel fbq, ci-dessous) ;
 *   2. Côté SERVEUR (route /api/meta-conversions → Graph API) avec le
 *      MÊME event_id : Meta déduplique automatiquement les deux
 *      copies (event_name + event_id identiques = 1 seul événement
 *      compté). Si le navigateur bloque le pixel (adblock, iOS…), la
 *      copie serveur passe quand même — fiabilité maximale.
 *
 * ÉVÉNEMENTS DU TUNNEL :
 *   • PageView         — chaque page (code de base + navigations <Link>)
 *   • ViewContent      — page /programme (offre unique vue, 70 000 XOF)
 *   • Lead             — formulaire d'inscription validé, données
 *                        enregistrées, redirection paiement confirmée
 *   • InitiateCheckout — juste avant la redirection vers Maketou
 *   • Purchase         — page /bienvenue (URL de retour du paiement
 *                        réussi configurée dans Maketou)
 *
 * TASK 90 — PIXEL DÉDIÉ AU PRE-LAUNCH (instruction propriétaire :
 * « Ceci c'est pour le Pre-launch qu'on va le faire, afin de
 * pouvoir tracker aussi les événements sur le pre-launch mais
 * particulièrement avec ce pixel ») : le tunnel pre-launch
 * (/pre-launch + /bienvenue?offre=prelaunch) est tracé sur son
 * PROPRE pixel (META_PIXEL_ID_PRELAUNCH) ; le reste du site garde
 * le pixel principal (META_PIXEL_ID). Chaque tunnel garde ainsi un
 * entonnoir PROPRE côté Events Manager — les campagnes du
 * pre-launch optimisent sans être polluées par les événements du
 * programme principal, et réciproquement.
 *
 * TASK 126 — CLÉ user_data TOUJOURS PRÉSENTE (external_id) : Meta
 * Events Manager signalait « Send missing user data parameters for
 * one or more of your events » (diagnostics Conversions API) — les
 * copies serveur ViewContent (envoyées à l'arrivée sur la page,
 * AVANT toute saisie : pas d'email/téléphone à transmettre) et
 * Purchase (retour paiement sans données stockées — ex. tunnel
 * pre-launch dont le CTA mène DIRECTEMENT au paiement sans
 * formulaire) ne portaient AUCUNE clé user_data exploitable
 * (seulement IP + user-agent) → Meta ne pouvait ni attribuer ni
 * optimiser ces événements. Solution conforme à la doc
 * Conversions API (Customer Information Parameters) : « external_id
 * — a unique ID from the advertiser » : chaque visiteur reçoit un
 * UUID anonyme (mse_vid, localStorage), envoyé avec CHAQUE copie
 * serveur → tout événement porte TOUJOURS au moins une clé
 * user_data, hachée SHA-256 côté serveur. Les PII réelles (em/ph)
 * continuent d'être envoyées quand elles existent (Lead,
 * InitiateCheckout, Purchase avec données stockées).
 *
 * TASK 127 — EXCLUSION DU TRACKING PAR ADRESSE IP (instruction
 * propriétaire) : les adresses IP des appareils du propriétaire
 * (ordinateur, téléphone) sont configurables dans les variables
 * d'environnement Vercel TRACKING_EXCLUDED_IP_1 et
 * TRACKING_EXCLUDED_IP_2. Depuis ces adresses, AUCUN événement ne
 * part vers Meta — ni le pixel navigateur, ni la copie serveur
 * (y compris le Purchase de /bienvenue). Décision demandée à
 * /api/tracking-status par le code de base du layout (script
 * inline, AVANT l'hydratation) qui pose window._mseTrackingReady —
 * toutes les fonctions ci-dessous l'attendent avant d'envoyer ;
 * la route /api/meta-conversions revérifie l'IP côté serveur
 * (défense en profondeur).
 *
 * VARIABLES D'ENVIRONNEMENT (voir .env.example) :
 *   • NEXT_PUBLIC_META_PIXEL_ID  — identifiant du pixel, PUBLIC par
 *     nature (présent dans le HTML de chaque page), lisible côté
 *     navigateur ET serveur ;
 *   • META_CAPI_ACCESS_TOKEN     — token Conversions API, SECRET :
 *     uniquement côté serveur (route API), JAMAIS préfixé
 *     NEXT_PUBLIC_, jamais exposé dans le bundle client.
 */

/** Identifiant du pixel fourni par le propriétaire (Events Manager).
 *  Priorité à la variable d'environnement NEXT_PUBLIC_META_PIXEL_ID
 *  (à configurer dans Vercel) ; repli sur la valeur connue pour que le
 *  site continue de tracer même si la variable n'est pas encore
 *  configurée. */
export const META_PIXEL_ID =
  process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "1873557434014896";

/** TASK 90 — PIXEL DÉDIÉ AU PRE-LAUNCH : identifiant du pixel du
 *  tunnel pre-launch (code de base fourni par le propriétaire depuis
 *  son Events Manager). Priorité à la variable d'environnement
 *  NEXT_PUBLIC_META_PIXEL_ID_PRELAUNCH (à configurer dans Vercel) ;
 *  repli sur la valeur fournie pour que le site trace dans tous les
 *  cas. */
export const META_PIXEL_ID_PRELAUNCH =
  process.env.NEXT_PUBLIC_META_PIXEL_ID_PRELAUNCH ?? "1471081818211439";

/** TASK 90 — Une route (pathname + query string) fait-elle partie du
 *  tunnel PRE-LAUNCH ? La landing /pre-launch, ou le retour paiement
 *  /bienvenue?offre=prelaunch (URL de retour Maketou du produit
 *  pre-launch). Fonction PURE : utilisée côté navigateur (choix du
 *  pixel à l'envoi) et côté serveur (la route /api/meta-conversions
 *  valide le pixelId reçu avec la MÊME définition). */
export function contextePrelaunch(pathname: string, search: string): boolean {
  if (pathname.startsWith("/pre-launch")) return true;
  if (pathname.startsWith("/bienvenue")) {
    return new URLSearchParams(search).get("offre") === "prelaunch";
  }
  return false;
}

/** TASK 90 — pixel à utiliser pour un contexte donné (tunnel
 *  pre-launch → pixel pre-launch ; tout le reste du site → pixel
 *  principal). */
export function pixelPourContexte(pathname: string, search: string): string {
  return contextePrelaunch(pathname, search)
    ? META_PIXEL_ID_PRELAUNCH
    : META_PIXEL_ID;
}

/** TASK 90 — pixel de la page EN COURS (côté navigateur uniquement ;
 *  côté serveur, renvoie le pixel principal par défaut). */
function pixelActif(): string {
  if (typeof window === "undefined") return META_PIXEL_ID;
  return pixelPourContexte(window.location.pathname, window.location.search);
}

/** Valeur et devise de l'offre unique (source : lib/site.ts OFFRE —
 *  70 000 FCFA ; XOF est le code ISO du franc CFA). */
export const PRODUIT = {
  content_name: "De Comprendre à Parler™",
  content_category: "Coaching anglais",
  content_ids: ["de-comprendre-a-parler"],
  content_type: "product",
  value: 70000,
  currency: "XOF",
} as const;

/** TASK 69 — produit de l'offre PRE-LAUNCH (lib/site.ts PRELAUNCH —
 *  15 000 FCFA) : ViewContent sur /pre-launch, InitiateCheckout au
 *  clic des CTA de la page, Purchase sur la variante prelaunch de
 *  /bienvenue. Distinct du produit principal → les campagnes Meta
 *  peuvent optimiser séparément les deux offres. */
export const PRODUIT_PRELAUNCH = {
  content_name: "Pre-launch • De COMPRENDRE à PARLER™",
  content_category: "Coaching anglais",
  content_ids: ["prelaunch-de-comprendre-a-parler"],
  content_type: "product",
  value: 15000,
  currency: "XOF",
} as const;

/* Le code de base définit window.fbq (file d'attente) avant même le
   chargement de fbevents.js — typage global pour TypeScript. */
declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    /** TASK 90 — pixels déjà initialisés (miroir du window._msePx posé
     *  par le code de base du layout) : garantit qu'un événement part
     *  toujours sur le pixel de SON tunnel, même après une navigation
     *  interne <Link> d'un tunnel vers l'autre (ex. lien footer de
     *  /pre-launch vers l'accueil) — le pixel du tunnel d'arrivée est
     *  initialisé à la demande juste avant l'envoi. */
    _msePx?: Record<string, boolean>;
    /** TASK 127 — promesse de décision du tracking posée par le code
     *  de base du layout (script inline) AVANT l'hydratation :
     *  true = événements envoyés normalement, false = adresse IP
     *  EXCLUE (variables Vercel) → AUCUN envoi. Les fonctions de
     *  cette bibliothèque l'attendent avant de partir. */
    _mseTrackingReady?: Promise<boolean>;
  }
}

/** Génère un identifiant d'événement unique (déduplication Pixel ↔
 *  Conversions API : les DEUX copies de l'événement partagent cet id).
 *  crypto.randomUUID est disponible sur tous les navigateurs modernes
 *  (contexte sécurisé) ; repli manuel sinon. */
export function pixelEventId(prefix: string): string {
  let id = "";
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    id = crypto.randomUUID();
  } else {
    id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
  return `${prefix}.${id}`;
}

/* ============================================================
 * TASK 127 — VERROU D'EXCLUSION PAR ADRESSE IP (côté navigateur).
 * ============================================================ */
/** Décision de tracking pour CE visiteur : true = envoi normal des
 *  événements vers Meta, false = adresse IP EXCLUE (variables Vercel
 *  TRACKING_EXCLUDED_IP_1 / TRACKING_EXCLUDED_IP_2) → AUCUN envoi.
 *
 * La décision est prise par le code de base du pixel (script inline
 * du layout, exécuté AVANT l'hydratation) via la route
 * /api/tracking-status, puis posée dans window._mseTrackingReady et
 * mise en cache pour la session (sessionStorage, côté script
 * inline) — une seule requête par session.
 *
 * Défaillance OUVERTE par sécurité : si la promesse est absente
 * (HTML très ancien servi depuis un cache navigateur) ou rompue, on
 * trace comme avant — les visiteurs normaux ne peuvent jamais être
 * privés de tracking par une erreur ; l'IP reste de toute façon
 * contrôlée côté serveur par la route /api/meta-conversions. */
async function trackingAutorise(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const ready = window._mseTrackingReady;
  if (!ready) return true;
  try {
    return await ready;
  } catch {
    return true;
  }
}

/** Paramètres optionnels de suivi d'un événement pixel. */
type TrackOptions = {
  /** Même event_id côté navigateur et côté serveur (CAPI) — Meta
   *  déduplique les deux copies. */
  eventId?: string;
};

/** TASK 90 — s'assure que le pixel donné est initialisé (init +
 *  verrou autoConfigMatching de la Task 60) avant tout envoi :
 *  idempotent. Nécessaire quand une navigation interne amène un
 *  visiteur d'un tunnel vers l'autre SANS rechargement — le code de
 *  base du layout ne s'exécute qu'au chargement d'une page. */
function assurerPixel(id: string): void {
  if (typeof window === "undefined" || typeof window.fbq !== "function") {
    return;
  }
  window._msePx = window._msePx ?? {};
  if (window._msePx[id]) return;
  window.fbq("init", id);
  window.fbq("set", "autoConfigMatching", "false", id);
  window._msePx[id] = true;
}

/**
 * Envoie un événement Meta Pixel côté navigateur (PageView, Lead,
 * Purchase…). No-op silencieux si le pixel n'est pas disponible :
 * bloqueur de publicité, script pas encore chargé, JavaScript
 * désactivé — aucune erreur console, aucun impact sur l'expérience
 * du visiteur. L'event_id, quand il est fourni, est transmis à fbq
 * pour la déduplication avec la copie serveur.
 *
 * TASK 90 : l'événement part sur LE PIXEL DU TUNNEL de la page
 * courante (fbq trackSingle) — jamais « sur tous les pixels
 * initialisés » (fbq track) — pour que les deux tunnels ne se
 * polluent JAMAIS mutuellement, même après une navigation interne
 * entre les deux.
 */
export async function trackPixel(
  event: string,
  params?: Record<string, unknown>,
  options?: TrackOptions,
): Promise<void> {
  /* TASK 127 — IP exclue (appareil du propriétaire) : AUCUN
     événement navigateur ne part vers Meta, aucune exception. */
  if (!(await trackingAutorise())) return;

  if (typeof window === "undefined" || typeof window.fbq !== "function") {
    return;
  }
  const id = pixelActif();
  assurerPixel(id);
  if (options?.eventId) {
    window.fbq("trackSingle", id, event, params ?? {}, {
      eventID: options.eventId,
    });
  } else {
    window.fbq("trackSingle", id, event, params ?? {});
  }
}

/** Données d'identification envoyées à la copie SERVEUR de
 *  l'événement (Conversions API) — Meta les hache en SHA-256 côté
 *  serveur de notre route API (jamais en clair dans le code client
 *  au-delà de ce qui est déjà saisi par le prospect).
 *
 * TASK 129 — EVENT MATCH QUALITY : Meta signale (alertes « Update
 *  Recommended » sur PageView/ViewContent/Purchase) que les
 *  paramètres first name / last name / phone / email ne sont envoyés
 *  que sur une petite fraction des événements. Le formulaire du site
 *  collecte TOUTES ces données (nom, email, pays, ville, WhatsApp) :
 *  elles sont désormais relayées sur CHAQUE copie serveur — prénom,
 *  nom, ville et code pays en plus d'email et téléphone. */
export type PixelPii = {
  /** email du prospect (brut — haché côté serveur). */
  email?: string;
  /** numéro WhatsApp au format E.164, ex. "+2290196123456" (brut —
   *  haché côté serveur). */
  phoneE164?: string;
  /** prénom du prospect (fn — haché côté serveur, normalisation
   *  Meta : minuscules sans diacritiques, lettres uniquement). */
  firstName?: string;
  /** nom / noms de famille (ln — haché côté serveur). */
  lastName?: string;
  /** ville (ct — hachée côté serveur). */
  city?: string;
  /** code pays ISO 3166-1 alpha-2 MINUSCULE (co), ex. « bj » —
   *  haché côté serveur ; toute valeur non conforme est ignorée. */
  country?: string;
};

/** Lit un cookie first-party par nom (ex. _fbp / _fbc). */
function readCookie(name: string): string | undefined {
  if (typeof document === "undefined" || !document.cookie) return undefined;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : undefined;
}

/* ============================================================
 * TASK 126 — IDENTIFIANT VISITEUR ANONYME (external_id).
 * ============================================================ */
/** Clé localStorage de l'identifiant visiteur (« Mr Steve English
 *  visitor ID ») : UUID créé au premier événement du visiteur,
 * conservé pour tout le site — STABLE d'une page à l'autre et d'une
 * session à l'autre. */
const VISITEUR_KEY = "mse_vid";

/** Cache en mémoire de l'identifiant visiteur (évite de relire le
 *  localStorage à chaque événement de la session). */
let visiteurEnMemoire: string | undefined;

/** Retourne l'identifiant visiteur (le CRÉE au premier appel) :
 *  UUID stable par navigateur ; si le stockage local est indisponible
 *  (navigation privée stricte), UUID éphémère par chargement —
 *  l'événement porte quand même une clé user_data valide. Anonyme :
 *  aucune donnée personnelle, aucun identifiant tiers — juste un
 *  identifiant propre au site, exactement ce que la doc Meta
 *  recommande pour les événements sans PII connue. */
function pixelVisitorId(): string {
  if (typeof window === "undefined") return "";
  if (visiteurEnMemoire) return visiteurEnMemoire;
  try {
    const existant = window.localStorage.getItem(VISITEUR_KEY);
    if (existant && existant.length >= 8) {
      visiteurEnMemoire = existant;
      return existant;
    }
  } catch {
    /* stockage indisponible — UUID éphémère ci-dessous */
  }
  let id = "";
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    id = crypto.randomUUID();
  } else {
    id = `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  }
  try {
    window.localStorage.setItem(VISITEUR_KEY, id);
  } catch {
    /* navigation privée — pas persistable, id éphémère */
  }
  visiteurEnMemoire = id;
  return id;
}

/* ============================================================
 * TASK 129 — PII DU FORMULAIRE D'INSCRIPTION (attachement
 * automatique). Le formulaire /inscription enregistre la fiche du
 * prospect dans localStorage (clé mse_inscription = INSCRIPTION_KEY
 * de lib/receipt.ts — répliquée ici en constante pour ne pas tirer
 * receipt.ts — qui dépend de jspdf — dans le bundle serveur de
 * meta-capi). TOUT événement copie serveur d'un visiteur DÉJÀ
 * INSCRIT porte désormais ces paramètres : le match Meta devient
 * maximal sur ViewContent/PageView (retours), Lead,
 * InitiateCheckout et Purchase — c'est exactement la correction
 * demandée par l'alerte « Share Parameters — Customer
 * Information » de l'Event Match Quality.
 * ============================================================ */
const INSCRIPTION_STORAGE_KEY = "mse_inscription";

/** Extrait les PII de la fiche d'inscription du localStorage (si le
 *  visiteur s'est déjà inscrit — sinon undefined : un visiteur
 *  nouveau n'a encore rien saisi, on n'invente RIEN).
 *  Convention de découpe du nom (celle de receipt.ts, Task 72,
 *  francophone) : premier mot = prénom (fn), le reste = nom (ln). */
function piiDepuisInscription(): PixelPii | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.localStorage.getItem(INSCRIPTION_STORAGE_KEY);
    if (!raw) return undefined;
    const v = JSON.parse(raw) as Partial<{
      nom: string;
      email: string;
      pays: string;
      ville: string;
      whatsapp: string;
    }>;
    const out: PixelPii = {};
    if (typeof v.email === "string" && v.email.trim()) {
      out.email = v.email.trim();
    }
    if (typeof v.whatsapp === "string" && v.whatsapp.trim()) {
      out.phoneE164 = v.whatsapp.trim();
    }
    if (typeof v.nom === "string" && v.nom.trim()) {
      const mots = v.nom.trim().split(/\s+/);
      out.firstName = mots[0];
      if (mots.length > 1) out.lastName = mots.slice(1).join(" ");
    }
    if (typeof v.ville === "string" && v.ville.trim()) {
      out.city = v.ville.trim();
    }
    if (typeof v.pays === "string" && v.pays.trim()) {
      /* nom français du pays → code ISO alpha-2 minuscule (le format
         EXACT du paramètre co de Meta — la liste est celle qui
         construit déjà le dropliste du formulaire). */
      const code = PAYS_VILLES.find((p) => p.nom === v.pays?.trim())?.code;
      if (code) out.country = code;
    }
    return Object.keys(out).length > 0 ? out : undefined;
  } catch {
    /* fiche illisible — aucun attachement */
    return undefined;
  }
}

/**
 * Envoie un événement en DOUBLE — pixel navigateur (fbq) + copie
 * serveur (Conversions API via /api/meta-conversions) — avec le même
 * event_id pour la déduplication automatique chez Meta.
 *
 * La copie serveur est fire-and-forget en keepalive : elle survit à la
 * navigation vers Maketou. Si le token CAPI n'est pas configuré, la
 * route répond ok:false silencieusement — le pixel navigateur, lui,
 * fonctionne dans tous les cas.
 *
 * TASK 129 — PII AUTOMATIQUES : les données de la fiche
 * d'inscription (email, téléphone, prénom, nom, ville, pays) sont
 * attachées à CHAQUE copie serveur d'un visiteur déjà inscrit ;
 * l'appelant qui fournit ses propres PII (Lead, InitiateCheckout,
 * Purchase) garde la PRIORITÉ — ses champs explicites écrasent les
 * champs déduits du même nom. Un visiteur NOUVEAU ne porte que
 * external_id (+ fbp/fbc) : aucune donnée inventée. */
export async function trackPixelWithCAPI(
  event: string,
  params?: Record<string, unknown>,
  options?: TrackOptions & { pii?: PixelPii },
): Promise<void> {
  /* TASK 127 — IP EXCLUE (appareils du propriétaire) : NI la copie
     navigateur NI la copie serveur ne partent — aucun appel fbq,
     aucun fetch vers /api/meta-conversions. La route revérifie
     l'IP de son côté (défense en profondeur) : même un navigateur
     qui exécuterait une ancienne version du code ne peut pas faire
     partir d'événement serveur depuis une IP exclue. */
  if (!(await trackingAutorise())) return;

  trackPixel(event, params, { eventId: options?.eventId });

  if (!options?.eventId) return; // sans event_id : pas de copie serveur

  /* PII finales : fiche d'inscription en BASE, champs explicites de
     l'appelant PAR-DESSUS (l'email du Lead soumis à l'instant
     écrase celui de la fiche, etc.). */
  const pii: PixelPii = {
    ...(piiDepuisInscription() ?? {}),
    ...(options.pii ?? {}),
  };

  try {
    void fetch("/api/meta-conversions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        eventName: event,
        eventId: options.eventId,
        /* TASK 90 : pixel DU TUNNEL concerné — la copie serveur part
           sur le MÊME pixel que la copie navigateur (la déduplication
           event_id de Meta s'applique PAR pixel) ; la route valide
           ce pixelId contre la liste blanche des deux pixels du site. */
        pixelId: pixelActif(),
        eventSourceUrl:
          typeof window !== "undefined" ? window.location.href : undefined,
        customData: params,
        userData: {
          email: pii.email,
          phoneE164: pii.phoneE164,
          /* TASK 129 — paramètres Customer Information de Meta : le
             serveur les hache en fn/ln/ct/co (SHA-256) exactement
             comme em/ph. */
          firstName: pii.firstName,
          lastName: pii.lastName,
          city: pii.city,
          country: pii.country,
          /* TASK 126 — identifiant visiteur : la clé user_data est
             TOUJOURS présente (external_id, haché côté serveur) →
             plus AUCUN événement serveur sans paramètre user_data
             (diagnostic Events Manager résolu). */
          externalId: pixelVisitorId(),
          fbp: readCookie("_fbp"),
          fbc: readCookie("_fbc"),
        },
      }),
    }).catch(() => {
      /* fire-and-forget : aucune erreur ne doit impacter l'UX */
    });
  } catch {
    /* fetch indisponible — ignoré */
  }
}
