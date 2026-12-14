"use client";

import { useEffect, useRef, useState } from "react";
import { CHECKOUT_URL, CTA_LABELS, waLink } from "@/lib/site";
import { sendInscriptionEmail, type InscriptionFormData } from "@/lib/inscription-email";
import { PRODUIT, trackPixelWithCAPI, pixelEventId } from "@/lib/meta-pixel";
import { INSCRIPTION_KEY } from "@/lib/receipt";
import {
  OBJECTIFS,
  SITUATIONS,
  labelObjectif,
  labelSituation,
  lireUtm,
  objectifValide,
  situationValide,
  type UtmParams,
} from "@/lib/profil-prospect";
import { Container, PageHero } from "../layout-primitives";
import { Reveal } from "../reveal";
import { CtaArrow } from "../buttons";
import { SelectPaysField, SelectVilleField, ListboxField } from "../pays-ville-fields";
import { PaymentLogos } from "../payment-logos";
import { WhatsAppField } from "../whatsapp-field";
import { validerWhatsApp } from "@/lib/indicateurs-tel";
import { IconCheck } from "../icons";

/**
 * PAGE 7 — INSCRIPTION (instructions propriétaire — renommage
 * contact → inscription : route /inscription, composant InscriptionPage)
 * Fonction : conversion finale — le formulaire qualifie le prospect
 * pour L'OFFRE UNIQUE (Programme « De Comprendre à Parler™ » —
 * 03 mois — 70 000 FCFA — paiement unique), puis — à la soumission —
 * les données sont envoyées DIRECTEMENT PAR EMAIL à
 * stevensakpovi@gmail.com (fiche professionnelle structurée, avec le
 * texte original du prospect) et le prospect est dirigé vers la
 * page produit Maketou. Si l'email échoue, un lien de secours
 * WhatsApp contenant la même fiche est proposé — aucune donnée
 * n'est perdue.
 *
 * TASK 57 (instruction propriétaire) — PROFIL PAR MENUS DÉROULANTS :
 * l'ancienne évaluation par rédaction libre en anglais (Task 27) est
 * SUPPRIMÉE. Deux menus déroulants OBLIGATOIRES la remplacent (aucune
 * option présélectionnée, placeholder non sélectionnable) :
 * « Laquelle de ces situations te décrit le mieux aujourd'hui ? »
 * (beginner_absolute / understands_but_blocked / speaks_with_errors /
 * unknown_level) et « Quel est ton objectif principal avec l'anglais ? »
 * (job_interview / career_business / travel_abroad / clients_colleagues /
 * exam_training / daily_confidence / other) — les libellés COMPLETS
 * sont transmis au coach (valeurs courtes en base/localStorage).
 *
 * TASK 57 — UX DE SOUMISSION « grande plateforme » :
 * • validation AVANT redirection (erreurs claires, focus premier champ
 *   en erreur, données conservées — aucune perte) ;
 * • état de chargement (bouton désactivé) contre les soumissions
 *   multiples ;
 * • TOAST DE SUCCÈS « fond vert pur » dès la soumission valide,
 *   durée 3 s puis disparition ;
 * • redirection AUTOMATIQUE vers le paiement à la fin du toast —
 *   l'email au coach part en fire-and-forget avec keepalive (il
 *   survit à la navigation) : plus aucune attente serveur ;
 * • champs UTM (utm_source…utm_term) transmis au coach pour
 *   l'attribution publicitaire ;
 * • la saisie du numéro WhatsApp est PLAFONNÉE à la longueur maximale
 *   du pays (impossible de taper des chiffres sans fin) ;
 * • l'autoremplissage du navigateur ne casse plus le style sombre
 *   (règle :-webkit-autofill dans globals.css).
 *
 * Le numéro WhatsApp du COACH n'est JAMAIS affiché (instruction
 * propriétaire). TASK 49 (instruction propriétaire) : le formulaire
 * demande en revanche le NUMÉRO WHATSAPP DU PROSPECT, juste après le
 * pays et la ville — l'indicatif international est déduit du pays
 * sélectionné et affiché comme préfixe du champ, et la saisie est
 * validée selon les longueurs usuelles du pays (le coach pourra
 * recontacter le prospect directement sur WhatsApp).
 */

/* — Le programme (offre unique) — plus de choix de formule
     (instruction propriétaire : la conversion tourne autour d'UNE
     SEULE offre). — */
const PROGRAMME_LABEL =
  "Programme « De Comprendre à Parler™ » — 03 mois — 70 000 FCFA — paiement unique";

/* Task 57 (instruction propriétaire) : libellés des deux menus
   déroulants obligatoires qui remplacent la rédaction libre en
   anglais (Task 27, supprimée). */
const SITUATION_LABEL =
  "Laquelle de ces situations te décrit le mieux aujourd'hui ?";
const SITUATION_PLACEHOLDER = "Sélectionne ta situation actuelle";
const OBJECTIF_LABEL = "Quel est ton objectif principal avec l'anglais ?";
const OBJECTIF_PLACEHOLDER = "Sélectionne ton objectif principal";

/* Astérisque obligatoire — ROUGE dans tout le formulaire (instruction
   propriétaire Task 28). */
function Req() {
  return (
    <span aria-hidden="true" className="font-semibold text-red-button">
      *
    </span>
  );
}

type FormState = {
  nom: string;
  age: string;
  profession: string;
  email: string;
  pays: string;
  ville: string;
  /** numéro WhatsApp LOCAL (sans indicatif) tel que saisi */
  whatsapp: string;
  /** valeur technique de la situation (ex. "beginner_absolute") — Task 57 */
  situation: string;
  /** valeur technique de l'objectif (ex. "job_interview") — Task 57 */
  objectif: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

const INITIAL_FORM: FormState = {
  nom: "",
  age: "",
  profession: "",
  email: "",
  pays: "",
  ville: "",
  whatsapp: "",
  situation: "",
  objectif: "",
};

const FIELD_ORDER: (keyof FormState)[] = [
  "nom",
  "age",
  "profession",
  "email",
  "pays",
  "ville",
  "whatsapp",
  "situation",
  "objectif",
];

function validate(f: FormState): FormErrors {
  const e: FormErrors = {};
  if (f.nom.trim().length < 3) {
    e.nom = "Indique ton nom complet (nom et prénom).";
  }
  const age = Number(f.age);
  if (!f.age || !Number.isInteger(age) || age < 10 || age > 99) {
    e.age = "Indique ton âge en années (entre 10 et 99).";
  }
  if (f.profession.trim().length < 2) {
    e.profession = "Indique ta profession (ou ton statut : étudiant…).";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) {
    e.email = "Indique une adresse email valide.";
  }
  if (f.pays.trim().length < 2) {
    e.pays = "Sélectionne ton pays de résidence.";
  }
  if (f.ville.trim().length < 2) {
    e.ville = "Sélectionne ta ville (choisis d'abord ton pays).";
  }
  // Task 49 : le numéro WhatsApp n'est validé QUE si le pays est
  // déjà choisi (sinon l'erreur « pays » est montrée en premier —
  // TASK 111 : le champ est TOUJOURS SAISSISSABLE, les chiffres
  // tapés sans pays sont conservés et validés dès que le pays arrive).
  if (f.pays.trim().length >= 2) {
    const wa = validerWhatsApp(f.pays, f.whatsapp);
    if (!wa.ok) e.whatsapp = wa.erreur;
  }
  // Task 57 : menus déroulants obligatoires — la valeur doit faire
  // partie de la liste (aucune option présélectionnée par défaut).
  if (!situationValide(f.situation)) {
    e.situation =
      "Veuillez sélectionner la situation qui correspond le mieux à votre cas.";
  }
  if (!objectifValide(f.objectif)) {
    e.objectif =
      "Veuillez sélectionner l'option qui correspond le mieux à votre situation.";
  }
  return e;
}

/** Fiche de secours (WhatsApp) si l'email échoue — mêmes
 *  informations (situation, objectif, UTM — Task 57), pour que le
 *  coach ne perde rien. */
function buildFallbackMessage(f: InscriptionFormData, utm: UtmParams): string {
  const lignesUtm = Object.keys(utm).length
    ? Object.entries(utm).map(([k, v]) => `• utm_${k} : ${v}`)
    : ["• Aucun paramètre de campagne (accès direct)"];
  return [
    "NOUVEAU PROSPECT — MR STEVE ENGLISH",
    "(envoi de secours : l'email n'est pas passé)",
    "",
    "IDENTITÉ",
    `• Nom complet : ${f.nom.trim()}`,
    `• Âge : ${f.age} ans`,
    `• Profession : ${f.profession.trim()}`,
    "",
    "LOCALISATION & CONTACT",
    `• Pays : ${f.pays.trim()}`,
    `• Ville : ${f.ville.trim()}`,
    `• Numéro WhatsApp : ${f.whatsapp}`,
    "",
    "EMAIL",
    `• ${f.email.trim()}`,
    "",
    "SITUATION ACTUELLE",
    `• ${labelSituation(f.situation) || f.situation}`,
    "",
    "OBJECTIF PRINCIPAL",
    `• ${labelObjectif(f.objectif) || f.objectif}`,
    "",
    "SOURCE DE L'INSCRIPTION",
    ...lignesUtm,
    "",
    "PROGRAMME (offre unique)",
    `• ${PROGRAMME_LABEL}`,
    "",
    "— Message envoyé depuis le formulaire du site Stevens AKPOVI",
  ].join("\n");
}

export function InscriptionPage() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [sending, setSending] = useState(false);
  /** null = pas envoyé ; "ok" = toast vert affiché ; "fail" = email
   *  en échec (secours WhatsApp) — Task 57 : le succès ne dépend plus
   *  de la réponse du serveur email (redirection immédiate). */
  const [result, setResult] = useState<"ok" | "fail" | null>(null);
  const [fallbackMessage, setFallbackMessage] = useState("");
  /** Timers (toast 3 s / redirection / navigation) — nettoyés au
   *  démontage. navTimer : court délai final entre les événements
   *  Meta et le changement de page (laisse le pixel vider sa file). */
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
      if (navTimer.current) clearTimeout(navTimer.current);
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const set = (key: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    // L'erreur disparaît dès que le champ redevient valide en saisie
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    const errs = validate(form);
    // Task 57 (instruction propriétaire) : validation AVANT toute
    // redirection — message d'erreur clair par champ, focus sur le
    // premier champ en erreur, et les données déjà saisies sont
    // CONSERVÉES (rien n'est effacé, aucune perte).
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const first = FIELD_ORDER.find((k) => errs[k]);
      if (first) {
        document.getElementById(`f-${first}`)?.focus();
      }
      return;
    }
    setErrors({});
    // État de chargement immédiat — empêche toute soumission multiple
    // (le bouton reste désactivé jusqu'à la redirection).
    setSending(true);
    // Task 49 : validation garantie OK ici (validate() a déjà passé) —
    // on en déduit les deux formats du numéro WhatsApp du prospect :
    // « pretty » pour l'email au coach / le secours WhatsApp, « e164 »
    // (format machine) pour le localStorage.
    const wa = validerWhatsApp(form.pays, form.whatsapp);
    const whatsappPretty = wa.ok ? wa.pretty : "";
    const whatsappE164 = wa.ok ? wa.e164 : "";
    // Task 57 : UTM capturés (URL courante, sinon copie persistée par
    // le script du layout à l'arrivée sur le site).
    const utm = lireUtm();
    // Task 34 (reçu post-paiement) : persister les données
    // d'inscription dans le navigateur — la page #/bienvenue s'en sert
    // pour PERSONNALISER le reçu PDF du client (nom, email,
    // profession, ville, pays, date). Repli silencieux si localStorage
    // indisponible (le reçu affichera « Non renseigné »). Les UTM et
    // la situation/objectif sont conservés au passage (Task 57).
    try {
      window.localStorage.setItem(
        INSCRIPTION_KEY,
        JSON.stringify({
          nom: form.nom.trim(),
          age: form.age,
          profession: form.profession.trim(),
          email: form.email.trim(),
          pays: form.pays.trim(),
          ville: form.ville.trim(),
          whatsapp: whatsappE164,
          situation: form.situation,
          objectif: form.objectif,
          utm,
          dateInscription: new Date().toISOString(),
        }),
      );
    } catch {
      /* localStorage indisponible — ignoré */
    }
    // Envoi direct par email (FormSubmit AJAX depuis le navigateur) —
    // Task 57 : fire-and-forget avec keepalive (la requête SURVIT à la
    // navigation) : la redirection vers le paiement n'attend PLUS la
    // réponse du serveur email (autrefois jusqu'à 12 s + 1,8 s —
    // ressenti comme beaucoup trop lent par le propriétaire).
    const payload: InscriptionFormData = {
      nom: form.nom.trim(),
      age: form.age,
      profession: form.profession.trim(),
      email: form.email.trim(),
      pays: form.pays.trim(),
      ville: form.ville.trim(),
      whatsapp: whatsappPretty,
      situation: form.situation,
      objectif: form.objectif,
      utm,
    };
    sendInscriptionEmail(payload).then(({ ok }) => {
      // Échec connu AVANT la redirection → on annule la redirection,
      // on masque le toast et on propose le secours WhatsApp (aucune
      // donnée perdue). Échec après redirection : couvert par keepalive.
      if (!ok && redirectTimer.current) {
        clearTimeout(redirectTimer.current);
        redirectTimer.current = null;
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = null;
        setResult("fail");
        setFallbackMessage(buildFallbackMessage(payload, utm));
        setSending(false);
      }
    });
    // TASK 59 + CONVERSIONS API — META PIXEL : « Lead » puis
    // « InitiateCheckout » ne sont déclenchés QUE dans le rappel de
    // redirection, c'est-à-dire quand les TROIS conditions sont
    // réunies : ① champs validés (validate() a bloqué la soumission
    // sinon) ; ② données enregistrées (localStorage écrit + email
    // parti avec keepalive — un échec serveur connu AVANT la
    // redirection annule la redirection, donc les événements) ;
    // ③ redirection vers la page produit Maketou confirmée (elle
    // s'exécute). Chaque événement part en DOUBLE — pixel navigateur
    // + copie serveur Conversions API (/api/meta-conversions) — avec
    // le MÊME event_id : Meta déduplique automatiquement. Les
    // double-clics sont rendus impossibles par l'état sending
    // (bouton désactivé) et chaque événement ne part qu'une fois, à
    // un seul endroit du code.
    const leadEventId = pixelEventId("lead");
    const checkoutEventId = pixelEventId("checkout");
    const pixelPii = {
      email: form.email.trim(),
      phoneE164: whatsappE164 || undefined,
    };
    // Task 57 (instruction propriétaire) : TOAST VERT PUR qui confirme
    // automatiquement que tout est bien réussi — durée 3 s, puis
    // disparition ; la redirection vers la page de paiement est
    // AUTOMATIQUE et se déclenche à la fin du toast (plus aucune
    // attente serveur).
    setResult("ok");
    toastTimer.current = setTimeout(() => setResult(null), 3000);
    redirectTimer.current = setTimeout(() => {
      // Triple condition réunie → événements de conversion.
      trackPixelWithCAPI(
        "Lead",
        {
          content_name: "Formulaire De Comprendre à Parler™",
          content_category: "Coaching anglais",
        },
        { eventId: leadEventId, pii: pixelPii },
      );
      // InitiateCheckout : juste avant la redirection Maketou —
      trackPixelWithCAPI(
        "InitiateCheckout",
        {
          content_name: PRODUIT.content_name,
          content_ids: PRODUIT.content_ids,
          content_type: PRODUIT.content_type,
          value: PRODUIT.value,
          currency: PRODUIT.currency,
          num_items: 1,
        },
        { eventId: checkoutEventId, pii: pixelPii },
      );
      // Court délai pour laisser le pixel vider sa file avant la
      // navigation (la copie serveur, elle, part en keepalive et
      // survit au changement de page).
      navTimer.current = setTimeout(() => {
        window.location.href = CHECKOUT_URL;
      }, 250);
    }, 3000);
  }

  return (
    <div className="on-dark min-h-[calc(100svh-72px)] bg-black text-white">
      {/* TASK 111 (instruction propriétaire) : l'espace AU-DESSUS DU
          TITRE est réduit DE MOITIÉ — padding dédié pt-[64px] mobile /
          lg:pt-[96px] (les PageHero standard portent 112/168 px).
          Avec la bande rouge h-8 (32 px) / md:h-10 (40 px), l'espace
          VISUEL au-dessus du titre tombe à ~32 px mobile / ~56 px
          desktop — moitié des anciens ~64/112 px. */}
      {/* TASK 127 (instruction propriétaire) : le sous-titre passe de
          « Un formulaire. Et ton programme de 03 mois peut démarrer
          cette semaine. » à « Remplie ce formulaire ci-dessous pour
          t'enregistrer afin de passer au paiement. » */}
      <PageHero
        dark
        title="Prêt à parler anglais avec confiance ?"
        subtitle="Remplie ce formulaire ci-dessous pour t'enregistrer afin de passer au paiement."
        className="pt-[64px] lg:pt-[96px]"
      />

      <section
        id="inscription"
        className="relative scroll-mt-20 pb-12 pt-8 lg:pb-24 lg:pt-12"
      >
        {/* Task 29 (instruction propriétaire) : nappes de couleur
            derrière la carte pour rendre la translucidité lisible.
            TASK 109 (instruction propriétaire) : la section ne porte
            PLUS d'overflow-hidden — le panneau des menus déroulés
            (« Quel est ton objectif principal avec l'anglais ? ») ne
            doit PLUS se cacher derrière le footer ; les nappes
            décoratives vivent dans leur PROPRE enveloppe clippée, la
            listbox (z-[60]) déborde librement au-dessus du footer. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="absolute left-[8rem] top-[2rem] h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(255,26,26,0.30)_0%,transparent_62%)] blur-2xl"
          />
          <div
            className="absolute right-[8rem] top-[8rem] h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(96,110,190,0.30)_0%,transparent_62%)] blur-2xl"
          />
        </div>
        <Container className="relative">
          <div className="mx-auto max-w-[42rem]">
            {/* TASK 107 (instruction propriétaire) : le bloc
                « Bienvenue à toi. » qui vivait sous le sous-titre est
                SUPPRIMÉ — la page d'inscription va droit au formulaire. */}

            {/* — Formulaire de qualification — */}
            <Reveal delay={120}>
              <form onSubmit={handleSubmit} noValidate className="mt-0">
                <div>
                  <label htmlFor="f-nom" className="form-label">
                    Nom complet <Req />
                  </label>
                  <input
                    id="f-nom"
                    type="text"
                    autoComplete="name"
                    value={form.nom}
                    onChange={set("nom")}
                    aria-invalid={Boolean(errors.nom)}
                    aria-describedby={errors.nom ? "err-nom" : undefined}
                    placeholder="Ex. : Kossi Adjovi"
                    className="form-input mt-2"
                  />
                  {errors.nom ? (
                    <p id="err-nom" role="alert" className="form-error">
                      {errors.nom}
                    </p>
                  ) : null}
                </div>

                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="f-age" className="form-label">
                      Âge <Req />
                    </label>
                    <input
                      id="f-age"
                      type="number"
                      inputMode="numeric"
                      min={10}
                      max={99}
                      autoComplete="none"
                      value={form.age}
                      onChange={set("age")}
                      aria-invalid={Boolean(errors.age)}
                      aria-describedby={errors.age ? "err-age" : undefined}
                      placeholder="Ex. : 28"
                      className="form-input mt-2"
                    />
                    {errors.age ? (
                      <p id="err-age" role="alert" className="form-error">
                        {errors.age}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <label htmlFor="f-profession" className="form-label">
                      Profession <Req />
                    </label>
                    <input
                      id="f-profession"
                      type="text"
                      autoComplete="organization-title"
                      value={form.profession}
                      onChange={set("profession")}
                      aria-invalid={Boolean(errors.profession)}
                      aria-describedby={
                        errors.profession ? "err-profession" : undefined
                      }
                      placeholder="Ex. : comptable, étudiant…"
                      className="form-input mt-2"
                    />
                    {errors.profession ? (
                      <p id="err-profession" role="alert" className="form-error">
                        {errors.profession}
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Task 39 (instruction propriétaire) : « Pays » est
                    désormais un DROPLISTE de TOUS les pays (avec
                    drapeaux + recherche) et « Ville » un dropliste qui
                    ne propose QUE les villes du pays choisi — il faut
                    donc sélectionner le pays AVANT la ville. Changer de
                    pays réinitialise la ville. Les valeurs restent des
                    chaînes simples : email au coach, localStorage et
                    reçu PDF reçoivent les mêmes données qu’avant. */}
                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  <SelectPaysField
                    id="f-pays"
                    value={form.pays}
                    onChange={(pays) => {
                      // Changer de pays réinitialise la ville ; le
                      // numéro WhatsApp est CONSERVÉ (TASK 111 : le
                      // champ est toujours actif — les chiffres tapés
                      // avant le choix du pays restent valables, la
                      // validation reprend le nouveau pays).
                      setForm((f) => ({
                        ...f,
                        pays,
                        ville: "",
                      }));
                      setErrors((prev) => ({
                        ...prev,
                        pays: undefined,
                        ville: undefined,
                        whatsapp: undefined,
                      }));
                    }}
                    error={errors.pays}
                  />
                  <SelectVilleField
                    id="f-ville"
                    pays={form.pays}
                    value={form.ville}
                    onChange={(ville) => {
                      setForm((f) => ({ ...f, ville }));
                      setErrors((prev) =>
                        prev.ville ? { ...prev, ville: undefined } : prev,
                      );
                    }}
                    error={errors.ville}
                  />
                </div>

                {/* TASK 109 (instruction propriétaire) : l'ADRESSE EMAIL
                    (à gauche) et le NUMÉRO WHATSAPP (à droite) vivent sur
                    la MÊME LIGNE, SOUS la ligne pays/ville. Task 49
                    (conservé) : l'indicatif est déduit du pays sélectionné
                    (préfixe affiché dans le champ, ex. +229 Bénin), la
                    saisie est validée selon les longueurs du pays —
                    TASK 111 : le champ est TOUJOURS ACTIF et la saisie
                    est CONSERVÉE quand le pays change. */}
                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="f-email" className="form-label">
                      Adresse email <Req />
                    </label>
                    <input
                      id="f-email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={set("email")}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "err-email" : undefined}
                      placeholder="Ex. : ton.email@exemple.com"
                      className="form-input mt-2"
                    />
                    {errors.email ? (
                      <p id="err-email" role="alert" className="form-error">
                        {errors.email}
                      </p>
                    ) : null}
                  </div>
                  <WhatsAppField
                    id="f-whatsapp"
                    pays={form.pays}
                    value={form.whatsapp}
                    onChange={(whatsapp) => {
                      setForm((f) => ({ ...f, whatsapp }));
                      setErrors((prev) =>
                        prev.whatsapp
                          ? { ...prev, whatsapp: undefined }
                          : prev,
                      );
                    }}
                    error={errors.whatsapp}
                  />
                </div>

                {/* Task 57 (instruction propriétaire) : la rédaction
                    libre en anglais (Task 27) est SUPPRIMÉE — deux
                    menus déroulants OBLIGATOIRES la remplacent.
                    Aucune option présélectionnée : le placeholder
                    n'est pas sélectionnable et la validation bloque
                    l'envoi tant qu'un choix réel n'est pas fait. */}
                <div className="mt-8 grid gap-6">
                  <ListboxField
                    id="f-situation"
                    label={SITUATION_LABEL}
                    required
                    placeholder={SITUATION_PLACEHOLDER}
                    value={form.situation}
                    options={SITUATIONS}
                    onChange={(situation) => {
                      setForm((f) => ({ ...f, situation }));
                      setErrors((prev) =>
                        prev.situation
                          ? { ...prev, situation: undefined }
                          : prev,
                      );
                    }}
                    error={errors.situation}
                  />
                  <ListboxField
                    id="f-objectif"
                    label={OBJECTIF_LABEL}
                    required
                    placeholder={OBJECTIF_PLACEHOLDER}
                    value={form.objectif}
                    options={OBJECTIFS}
                    onChange={(objectif) => {
                      setForm((f) => ({ ...f, objectif }));
                      setErrors((prev) =>
                        prev.objectif
                          ? { ...prev, objectif: undefined }
                          : prev,
                      );
                    }}
                    error={errors.objectif}
                  />
                </div>

                {/* Soumission : email direct + redirection paiement.
                    TASK 114 (instruction propriétaire) : « …tous les CTA
                    en rouge du site, SAUF le bouton du formulaire
                    d'inscription » — ce bouton ne porte PAS l'icône ↗.
                    Le lien de secours WhatsApp (plus bas) en porte une,
                    comme les autres CTA rouges. */}
                <div className="mt-10" data-wa-cta>
                  <button
                    type="submit"
                    disabled={sending}
                    className="btn btn-primary t-btn w-full text-[1.0625rem] lg:text-[1.125rem] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {sending ? "Redirection vers le paiement…" : CTA_LABELS.inscription}
                  </button>
                  {/* TASK 107 (instruction propriétaire) : tout le bloc
                      de texte sous le bouton est remplacé par « Paiement
                      sécurisé », suivi des LOGOS des moyens de paiement
                      (MTN MoMo, Moov Money, Celtiis Cash, Orange Money,
                      Wave, Visa, MasterCard, Crypto) — comme sous les
                      boutons d'achat des pages de vente Maketou et
                      Chariow. */}
                  <p className="t-caption mt-4 text-center text-white/70">
                    Paiement sécurisé
                  </p>
                  <PaymentLogos className="mt-3" />
                </div>

                {/* Échec de l'email : aucune donnée perdue — lien de
                    secours WhatsApp avec la même fiche + paiement
                    manuel */}
                {result === "fail" ? (
                  <div
                    role="alert"
                    className="mt-6 rounded-[12px] border border-white/25 bg-white/[0.06] p-6 text-center"
                  >
                    <p className="t-body text-white">
                      L&apos;envoi par email n&apos;a pas abouti. Pour que ta
                      demande ne se perde pas, envoie-la via WhatsApp en un
                      clic :
                    </p>
                    {fallbackMessage ? (
                      <a
                        href={waLink(fallbackMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary t-btn cta-with-arrow mt-5 inline-flex"
                      >
                        Envoyer ma demande via WhatsApp
                        <CtaArrow />
                      </a>
                    ) : null}
                    <p className="t-caption mt-4 text-white/70">
                      Ou continue directement vers le{" "}
                      <a
                        href={CHECKOUT_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-4 hover:text-white"
                      >
                        paiement sécurisé du programme
                      </a>
                      .
                    </p>
                  </div>
                ) : null}
              </form>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Task 57 (instruction propriétaire) : TOAST DE SUCCÈS « fond
          vert pur » — apparaît automatiquement dès la soumission
          valide, confirme que tout est bien réussi, dure 3 s puis
          disparaît ; la redirection vers le paiement se déclenche à la
          fin du toast. Fixé en haut de l'écran, au-dessus de tout. */}
      {result === "ok" ? (
        <div role="status" aria-live="polite" className="toast-success">
          <IconCheck className="h-5 w-5 shrink-0" />
          <span>
            Inscription réussie ! Redirection vers la page de paiement…
          </span>
        </div>
      ) : null}

      {/* TASK 109 (instruction propriétaire) : PLUS AUCUN bouton CTA
          fixe sur la page d'inscription (ni barre sticky mobile, ni
          bouton de la bande rouge — le formulaire EST l'action de la
          page, tous écrans). */}

      {/* Séparateur formulaire / footer (instruction propriétaire
          Task 28) : lumière blanche bien visible qui circule
          horizontalement, de la gauche vers la droite, en continu —
          la ligne sépare le formulaire du footer. */}
      <div className="beam-separator" aria-hidden="true" />
    </div>
  );
}
