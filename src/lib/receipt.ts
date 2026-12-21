import { FORMSUBMIT_ENDPOINT } from "./inscription-email";
import { INCLUS } from "./inclusions";
import { formaterLocal, indicatifDuPays } from "./indicateurs-tel";

/**
 * REÇU PDF POST-PAIEMENT (Task 34 — instruction propriétaire ;
 * Task 37 : terminologie « Reçu » uniquement — plus jamais « Facture » —
 * identité STEVENS AKPOVI — plus aucune mention « Mr Steve English » —
 * bandes haute/basse NOIRES #000000, cachet dont le texte PENDE dans
 * le MÊME sens que son cadre ;
 * Task 38 : nom de fichier « Reçu {nom du client}.pdf » — cachet
 * MONTANT (gauche-bas → droite-haut « / ») avec PAYÉ + date centrés
 * au point près dans le cadre — en-tête « STEVENS AKPOVI » à la MÊME
 * taille que « REÇU DE PAIEMENT » (15 pt) — ligne de statut verte
 * supprimée — badge vert « Paiement unique » (ex-« Inclus ») ;
 * Task 39 : PAYÉ RAPPROCHÉ de la date (écart d'encre 9,9 → ~4,9 pt,
 * la DATE ne bouge pas d'un point) pour que l'accent du É ne frôle
 * plus le bord du cadre — dégagement accent/bord interne 3,0 → ~5,3 pt
 * (cadre recentré de +2,75 pt, bloc d'encre toujours centré).
 * Task 43 : la copie email au coach n'est plus un tableau de
 * métadonnées — c'est LE REÇU PDF LUI-MÊME, en PIÈCE JOINTE (le même
 * blob que celui téléchargé par le client, donc identique octet pour
 * octet), accompagné d'un message d'envoi.
 * Task 44 : (1) CORRECTIF — l'endpoint AJAX de FormSubmit abandonne
 * les pièces jointes (vérifié : flux réel = message seul) → envoi sur
 * l'endpoint CLASSIQUE multipart (le seul documenté pour les
 * fichiers) en mode no-cors ; (2) le message devient une
 * NOTIFICATION PROFESSIONNELLE du système au Coach : nouveau client,
 * ses coordonnées, les détails du paiement, reçu joint — rédigé avec
 * retours à la ligne, SANS tableau.
 * Task 46 : nom de fichier « Reçu N° {n°} — {nom du client}.pdf »
 * (retour propriétaire : le nom doit comporter « Reçu », le NUMÉRO
 * de reçu et le nom du client). Le même nom sert aux trois usages :
 * téléchargement du client, pièce jointe de l'email au coach, et
 * mention du fichier dans le message.
 * Task 62 : « Certificat de Fin » en DERNIER TIRET du reçu, juste
 * après « Évaluation finale » (instruction propriétaire) — la grille
 * « CE QUE COMPREND LE PROGRAMME » affiche désormais les 12 titres
 * COMPLETS (le reçu ne filtre plus la carte `certificat: true`,
 * contrairement aux listes du site qui présentent le certificat en
 * ligne distincte) ; grille 3×4 PLEINE, aucune position verticale
 * ne bouge (la 4e rangée de la 3e colonne était libre).
 * TASK 125 (instruction propriétaire) : LE REÇU N'AFFICHE QUE LES
 * INFORMATIONS DU FORMULAIRE DE REÇU — plus aucune donnée empruntée
 * au formulaire d'inscription (âge, profession, ville) :
 * (1) sous le nom : le NUMÉRO DE TÉLÉPHONE (à la place de la ligne
 *     « profession · âge ») ;
 * (2) ligne suivante : le PAYS SEUL (à la place de « ville, pays ») ;
 * (3) ligne contact : l'ADRESSE E-MAIL SEULE (le téléphone, désormais
 *     sous le nom, n'y figure plus ; ligne omise sans e-mail) ;
 * (4) en-tête : la mention « Émis le … » est SUPPRIMÉE — la DATE
 *     D'ÉMISSION du reçu s'affiche dans la colonne de droite, sous le
 *     libellé conservé « DATE D'INSCRIPTION » (à la place de la date
 *     du formulaire) ;
 * (5) bandeau gris : plus de colonne « MONTANT » — le bloc est
 *     réservé à la seule DÉSIGNATION ;
 * TASK 136 (instruction propriétaire) : (a) bandeau « PAIEMENT » au-
 *     dessus du bloc des montants (sous-total / TVA / TOTAL PAYÉ),
 *     comme le bandeau « DÉSIGNATION » au-dessus de la désignation ;
 *     (b) la ligne de date du bloc de droite (DATE D'INSCRIPTION /
 *     DATE DE PAIEMENT) est SUPPRIMÉE — la date s'affiche désormais
 *     dans l'EN-TÊTE, sous le n° de reçu, simplement la date, sans
 *     libellé ; le bloc de droite ne porte plus que MODE DE PAIEMENT
 *     et la durée du programme.
 * (6) ligne « Aucun autre frais… » + badge « Paiement unique » + ses
 *     deux filets : SUPPRIMÉS ; le bloc de gauche des totaux porte
 *     le libellé vert « PAIEMENT UNIQUE » et la mention italique
 *     « Pas de frais cachés. » (à la place du montant en lettres).
 * Les montants restent affichés dans les totaux (sous-total, TVA,
 * TOTAL PAYÉ). La carte « CE QUE CE REÇU CONFIRME » du programme
 * passe à 3 lignes (garantie d'engagement supprimée ; inscription
 * définitive, aucun remboursement). L'e-mail au coach continue de
 * recevoir l'âge, la profession et la ville du formulaire
 * d'inscription (seul le reçu change).
 * TASK 137 (instruction propriétaire) : IDENTITÉ DE MARQUE des reçus
 * (supplante la règle « identité STEVENS AKPOVI, plus aucune mention
 * « Mr Steve English » » posée par la Task 37) : (a) en-tête à
 * gauche — « STEVENS AKPOVI » devient « MR STEVE ENGLISH », « Coach
 * d'anglais professionnel » devient « De COMPRENDRE à PARLER » ;
 * (b) ligne contact de l'en-tête — l'e-mail SEUL
 * mrsteveenglishusa@gmail.com (avant : stevensakpovi@gmail.com ·
 * mrsteveenglish.vercel.app) ; (c) pied de page — « © {année}
 * Stevens AKPOVI · mrsteveenglish.vercel.app · stevensakpovi@gmail.com
 * » devient « © {année} MrSteveEnglish · mrsteveenglishusa@gmail.com »,
 * l'année en TEMPS RÉEL (new Date().getFullYear() au moment de la
 * génération = du téléchargement : 2026 en 2026, 2027 en 2027) ;
 * (d) INSCRIPTION_EMAIL (stevensakpovi@gmail.com) reste la
 * destination FONCTIONNELLE de la copie FormSubmit au coach — il
 * n'apparaît PLUS nulle part sur le reçu. Règle valable pour TOUS
 * les reçus (page de remerciement /thanks ET page de bienvenue,
 * programme et pre-launch).
 * TASK 138 (instruction propriétaire) : (a) en-tête gauche — PLUS
 * AUCUN espacement de lettres sur « MR STEVE ENGLISH » (charSpace
 * retiré — l'interlettrage redevient exactement celui, naturel, de
 * « REÇU DE PAIEMENT ») ; le rôle devient « De COMPRENDRE à
 * PARLER™ » — EXACTEMENT le nom du programme de la désignation,
 * ™ compris, sans guillemets ; (b) bloc de gauche — l'étiquette
 * « REÇU DE » devient « APPRENANT » et chaque ligne porte son
 * libellé à gauche (« Nom : », « Tel : », « Pays : », « Email : ») ;
 * (c) bloc de droite — nouvelle paire PRESTATION / « Coaching en
 * ligne » ; (d) la bande « PAIEMENT » (Task 136) porte désormais le
 * LIBELLÉ du paiement — « PAIEMENT EN 03 TRANCHES » pour les
 * tranches, « PAIEMENT UNIQUE » pour programme/pre-launch — et le
 * libellé vert qui vivait sous la bande est SUPPRIMÉ : seule reste
 * la mention italique, VERTE pour les tranches, à l'encre pour
 * « Pas de frais cachés. » ; les mentions de tranches écrivent
 * « Tranche N sur 3 » (plus de « sur 03 »).
 *
 * Le client qui arrive sur #/bienvenue après son paiement peut
 * télécharger un reçu PDF TRÈS haute qualité : A4 vectoriel,
 * typographie soignée (Times + Helvetica), palette sobre (encre,
 * bandes noires), cachet « PAYÉ » OBLIQUE en VERT PUR (rgb(0,128,0)),
 * personnalisé avec ses données (nom, e-mail, téléphone, pays,
 * n° de reçu déterministe).
 *
 * AU MÊME INSTANT que le téléchargement, la COPIE EXACTE du reçu
 * (pièce jointe PDF) est envoyée automatiquement à
 * stevensakpovi@gmail.com (FormSubmit endpoint CLASSIQUE en multipart
 * FormData — le seul endpoint qui délivre les pièces jointes, cf.
 * Task 44 ; le champ « file » devient la pièce jointe de l'email,
 * accompagné d'une notification professionnelle système → Coach).
 *
 * PERF : jsPDF (~120 Ko gz) est importé DYNAMIQUEMENT au clic — le
 * bundle initial du site n'est pas alourdi (leçon Task 33).
 */

/* — Données d'inscription persistées par le formulaire d'inscription — */
export type InscriptionData = {
  /** Nom de famille (tunnel pre-launch : champ séparé du prénom ;
   *  tunnel programme : « Nom complet » saisi d'un bloc). */
  nom: string;
  /** Prénom — champ OBLIGATOIRE séparé du nom sur la page Bienvenue
   *  du Pre-launch (instruction propriétaire Task 72). Absent du tunnel
   *  programme (jamais stocké par son formulaire). */
  prenom?: string;
  age: string;
  profession: string;
  email: string;
  pays: string;
  ville: string;
  /** Numéro WhatsApp E.164 du prospect — stocké par le formulaire
   *  (utilisé par le Purchase Conversions API pour le match
   *  d'identité côté Meta, haché SHA-256 serveur) ; saisi sur la page
   *  Bienvenue pre-launch pour figurer sur le reçu et dans l'email au
   *  coach (Task 72). */
  whatsapp?: string;
  /** ISO — moment de la soumission du formulaire. */
  dateInscription: string;
};

export const INSCRIPTION_KEY = "mse_inscription";

/** Lit les données d'inscription persistées (null si absentes). */
export function readInscription(): InscriptionData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(INSCRIPTION_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<InscriptionData>;
    if (typeof v.nom !== "string") return null;
    return {
      nom: v.nom ?? "",
      prenom: typeof v.prenom === "string" ? v.prenom : undefined,
      age: v.age ?? "",
      profession: v.profession ?? "",
      email: v.email ?? "",
      pays: v.pays ?? "",
      ville: v.ville ?? "",
      /* Task 72 : le numéro WhatsApp (E.164) EST stocké par le
         formulaire du programme — il est désormais restitué (le champ
         de la page Bienvenue pre-launch et l'email au coach en ont
         besoin ; avant, la lecture l'abandonnait silencieusement). */
      whatsapp: typeof v.whatsapp === "string" ? v.whatsapp : undefined,
      dateInscription: v.dateInscription ?? "",
    };
  } catch {
    return null;
  }
}

/** Nom complet affiché : prénom + nom (pre-launch, champs séparés
 *  — instruction propriétaire Task 72) ou nom seul (programme —
 *  strictement identique à l'existant). */
export function nomComplet(d: InscriptionData): string {
  return [d.prenom?.trim(), d.nom?.trim()].filter(Boolean).join(" ");
}

/** Numéro de téléphone au format lisible — "+229 01 96 12 34 56" —
 *  reconstitué depuis le E.164 et le pays (replis : E.164 brut,
 *  puis "" si absent). Utilisé sur la ligne contact du reçu pre-launch
 *  (à la place de l'e-mail vide) et dans l'email au coach (Task 72). */
export function telLisible(d: InscriptionData): string {
  const w = d.whatsapp?.trim();
  if (!w) return "";
  const info = d.pays?.trim() ? indicatifDuPays(d.pays) : null;
  if (info && w.startsWith(`+${info.indicatif}`)) {
    const local = w.slice(1 + info.indicatif.length);
    return `${info.affiche} ${formaterLocal(local, info.groupes)}`;
  }
  return w;
}

/* — N° de reçu déterministe : MSE-YYMM-XXXX (programme) ou
     MSE-PL-YYMM-XXXX (pre-launch) — stable au re-téléchargement. — */
export function receiptNumberFor(
  d: InscriptionData,
  offre: OffreId = "programme",
): string {
  /* Task 72 : le seed porte le NOM COMPLET (prénom + nom). Pour le
     tunnel programme (sans prénom), nomComplet() = nom EXACTEMENT →
     le seed est IDENTIQUE octet pour octet à l'existant → le n° de
     reçu d'un client du programme NE CHANGE PAS. Pour le pre-launch,
     « Awa » + « Kponou » reconstitue l'ancien nom saisi d'un bloc —
     les numéros déjà émis restent stables dans tous les cas. */
  const seed = `${nomComplet(d)}|${d.email}|${d.dateInscription}`.toLowerCase();
  let h = 5381;
  for (let i = 0; i < seed.length; i++) {
    h = ((h << 5) + h + seed.charCodeAt(i)) >>> 0;
  }
  const code = h.toString(36).toUpperCase().padStart(4, "0").slice(-4);
  const dt = d.dateInscription ? new Date(d.dateInscription) : new Date();
  const ym = `${String(dt.getFullYear()).slice(2)}${String(
    dt.getMonth() + 1,
  ).padStart(2, "0")}`;
  return `${OFFRES[offre].recuPrefix}-${ym}-${code}`;
}

/* — Constantes du document — */
const M = 46; // marge gauche/droite (pt)
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const X_END = PAGE_W - M; // 549.28

/* TASK 137 — e-mail de contact AFFICHÉ sur le reçu (en-tête + pied de
   page, instruction propriétaire). NB : ce n'est PAS l'adresse de
   livraison de la copie FormSubmit au coach — celle-là reste
   INSCRIPTION_EMAIL (stevensakpovi@gmail.com) ; seule l'identité
   AFFICHÉE sur le document change. */
const EMAIL_CONTACT = "mrsteveenglishusa@gmail.com";
const NBSP = "\u00A0";

/* ============================================================
 * TASK 69 — REÇU PARAMÉTRÉ PAR OFFRE.
 * « programme » : 70 000 FCFA — 03 mois (comportement STRICTEMENT
 * identique à l'existant — aucun octet ne change pour le tunnel
 * principal). « prelaunch » : Pre-launch • De COMPRENDRE à
 * PARLER™ — 15 000 FCFA — 02 mois — première cohorte de 05.
 * Le reçu pre-launch respecte le brief : nom EXACT de
 * l'offre, durée, montant réellement payé — SANS inventer de
 * politique de remboursement ni de données de transaction.
 * ============================================================ */
/* ============================================================
 * TASK 133 — REÇUS DES PAIEMENTS EN TRANCHES (page /thanks —
 * instruction propriétaire) : le coût total du programme
 * (70 000 FCFA) peut être réglé en 03 tranches — tranche 1 :
 * 25 000 FCFA à l'inscription ; tranche 2 : 25 000 FCFA
 * exactement un mois après la tranche 1 ; tranche 3 : 20 000 FCFA
 * exactement deux mois après la tranche 1 (un mois après la
 * tranche 2). Chaque reçu est construit EXACTEMENT comme celui
 * de la page de bienvenue (mêmes bandes, cachet PAYÉ, grille des
 * inclusions, totaux) et documente LA tranche réglée : la
 * DÉSIGNATION porte la tranche, le TOTAL PAYÉ porte le montant de
 * la tranche, et « CE QUE CE REÇU CONFIRME » (TASK 135 :
 * instruction propriétaire — AUCUNE mention des tranches passées,
 * ni leur prix, ni leurs dates, ni leur cumul) dit seulement le
 * RESTE À PAYER et la PROCHAINE ÉCHÉANCE avec sa date (un mois
 * exact après la date du reçu) ; T3 : dernière tranche, tout est
 * soldé. Les dates dérivent de l'échéancier EXACT d'un
 * mois appliqué à la DATE DE PAIEMENT (ancre = premier
 * téléchargement, stable au re-téléchargement) — aucun montant
 * ni aucune date de transaction inventés.
 * ============================================================ */
export type OffreId = "programme" | "prelaunch" | "tranche1" | "tranche2" | "tranche3";

type ConfigOffre = {
  /** Ligne DÉSIGNATION du tableau. */
  titre: string;
  /** Montant affiché dans les totaux (espaces insécables). */
  prix: string;
  /** TASK 136 : bande au-dessus des totaux ; TASK 138 : la bande
   *  porte le LIBELLÉ DU PAIEMENT (« PAIEMENT EN 03 TRANCHES » /
   *  « PAIEMENT UNIQUE ») — l'ancien libellé vert sous la bande est
   *  supprimé. */
  paiementLabel: string;
  /** Mention italique sous la bande — VERTE pour les tranches
   *  (Task 125 puis Task 138). */
  paiementMention: string;
  /** Durée affichée dans la colonne droite. */
  duree: string;
  /** Libellé de la ligne durée. */
  dureeLabel: string;
  /** Lignes de description sous la désignation. */
  lignes: string[];
  /** Titre du bloc inclusions. */
  inclusTitre: string;
  /** Titres des inclusions — grille 3 colonnes, lecture par colonne
   * (règle propriétaire Task 59/62 conservée pour les deux offres). */
  inclus: string[];
  /** Préfixe du n° de reçu : MSE-YYMM-XXXX (programme) /
   * MSE-PL-YYMM-XXXX (pre-launch — distinguable au premier regard). */
  recuPrefix: string;
  /** Coches « CE QUE CE REÇU CONFIRME » — optionnelles pour les
   *  tranches (confirmations DÉRIVÉES de l'échéancier, Task 133). */
  confirmations?: string[];
  /** TASK 133 — 1/2/3 pour un reçu de tranche : confirmations
   *  dérivées de l'échéancier ; TASK 136 : la date d'en-tête d'un
   *  reçu de tranche est sa date de paiement ancrée. */
  tranche?: 1 | 2 | 3;
};

const OFFRES: Record<OffreId, ConfigOffre> = {
  programme: {
    /* TASK 125 (instruction propriétaire) : nom du programme écrit
       « De COMPRENDRE à PARLER™ » (capitales, comme sur le site et
       sur l'offre Pre-launch) ; une SEULE ligne de description ; trois
       confirmations — la garantie d'engagement est supprimée, l'inscription
       est définitive et sans remboursement. */
    titre: "Programme « De COMPRENDRE à PARLER™ »",
    prix: `70${NBSP}000${NBSP}FCFA`,
    paiementLabel: "PAIEMENT UNIQUE",
    paiementMention: "Pas de frais cachés.",
    duree: "03 mois",
    dureeLabel: "DURÉE DU PROGRAMME",
    lignes: [
      "03 mois de coaching d'anglais en ligne — 03 séances de 1h30 par semaine",
    ],
    inclusTitre: "CE QUE COMPREND LE PROGRAMME",
    inclus: INCLUS.map((item) => item.titre),
    recuPrefix: "MSE",
    confirmations: [
      "Vous êtes maintenant apprenant du programme « De COMPRENDRE à PARLER™ » 03 mois de Coaching d'anglais 100% en ligne.",
      "Le règlement intégral de 70 000 FCFA a bien été reçu — aucun autre montant ne vous est demandé.",
      "Votre inscription au programme « De COMPRENDRE à PARLER™ » est définitivement terminée et aucun remboursement ne sera accordé.",
    ],
  },
  prelaunch: {
    /* Brief pre-launch §6 : nom exact « Pre-launch • De
       COMPRENDRE à PARLER™ » (instruction propriétaire 2026-10-19 :
       « Pre-launch » en anglais — le nom, jamais « Pré-lancement »,
       qui reste autorisé uniquement dans le copywriting), 02 mois,
       15 000 FCFA, 03 séances de 1h30/semaine, 100 % en ligne,
       communauté WhatsApp. Aucune promesse de maîtrise, aucune
       politique de remboursement inventée (les conditions de
       l'offre restent à clarifier par le propriétaire avant mise
       en production). */
    titre: "Pre-launch • De COMPRENDRE à PARLER™",
    prix: `15${NBSP}000${NBSP}FCFA`,
    /* TASK 125 : même bloc de gauche que le programme (libellé vert +
       mention italique) — le montant en lettres n'est plus affiché. */
    paiementLabel: "PAIEMENT UNIQUE",
    paiementMention: "Pas de frais cachés.",
    duree: "02 mois",
    dureeLabel: "DURÉE DE L'ACCOMPAGNEMENT",
    lignes: [
      "02 mois d'accompagnement intensif en ligne — première cohorte du Pre-launch",
      "Trois séances de 1h30 par semaine  ·  Exercices pratiques  ·  Communauté WhatsApp",
    ],
    inclusTitre: "CE QUE COMPREND CETTE OFFRE",
    inclus: [
      "Trois séances par semaine",
      "Pratique orale au centre",
      "Exercices pratiques",
      /* QA Task 69 : « Accompagnement pendant deux mois » mesurait
         exactement 164 pt = largeur de colonne (chevauchement avec la
         colonne suivante sur le PDF) — libellé raccourci, même sens
         (mesuré 134,8 pt). */
      "Accompagnement sur 02 mois",
      "Communauté WhatsApp",
      "Formation 100 % en ligne",
    ],
    recuPrefix: "MSE-PL",
    confirmations: [
      "Votre inscription à l'offre Pre-launch est terminée et votre place réservée pour 02 mois.",
      "Le règlement intégral de 15 000 FCFA a bien été reçu — aucun autre montant ne vous est demandé pour cette offre.",
      /* Task 75 (instruction propriétaire) : les deux derniers
         cochets (« horaires communiqués dans la communauté » et
         « réservé à la première cohorte ») sont remplacés par un
         seul — l'appartenance au programme Pre-launch. */
      "Vous êtes désormais un apprenant du Pre-launch • De COMPRENDRE à PARLER™.",
    ],
  },
  /* — TASK 133 : les trois offres de tranches (page /thanks —
     paiements en tranches du programme). La désignation porte LA
     tranche réglée, le TOTAL PAYÉ est le montant de la tranche
     (25 000 / 25 000 / 20 000 FCFA — total 70 000 FCFA), la bande
     « PAIEMENT » porte « PAIEMENT EN 03 TRANCHES » (Task 138 —
     l'ancien libellé vert sous la bande est supprimé) et
     les confirmations sont DÉRIVÉES du reste à payer (Task 135,
     confirmationsTranche — jamais de montants inventés). — */
  tranche1: {
    titre: "Première tranche — Programme « De COMPRENDRE à PARLER™ »",
    prix: `25${NBSP}000${NBSP}FCFA`,
    paiementLabel: "PAIEMENT EN 03 TRANCHES",
    paiementMention: "Tranche 1 sur 3 — à l'inscription.",
    duree: "03 mois",
    dureeLabel: "DURÉE DU PROGRAMME",
    lignes: [
      "Tranche d'inscription — règlement du programme en 03 tranches",
      "03 mois de coaching d'anglais en ligne — 03 séances de 1h30 par semaine",
    ],
    inclusTitre: "CE QUE COMPREND LE PROGRAMME",
    inclus: INCLUS.map((item) => item.titre),
    recuPrefix: "MSE-TR1",
    tranche: 1,
  },
  tranche2: {
    titre: "Deuxième tranche — Programme « De COMPRENDRE à PARLER™ »",
    prix: `25${NBSP}000${NBSP}FCFA`,
    paiementLabel: "PAIEMENT EN 03 TRANCHES",
    paiementMention: "Tranche 2 sur 3 — un mois après la tranche d'inscription.",
    duree: "03 mois",
    dureeLabel: "DURÉE DU PROGRAMME",
    lignes: [
      "Règlement du programme en 03 tranches — deuxième tranche, un mois après l'inscription",
      "03 mois de coaching d'anglais en ligne — 03 séances de 1h30 par semaine",
    ],
    inclusTitre: "CE QUE COMPREND LE PROGRAMME",
    inclus: INCLUS.map((item) => item.titre),
    recuPrefix: "MSE-TR2",
    tranche: 2,
  },
  tranche3: {
    titre: "Troisième tranche — Programme « De COMPRENDRE à PARLER™ »",
    prix: `20${NBSP}000${NBSP}FCFA`,
    paiementLabel: "PAIEMENT EN 03 TRANCHES",
    paiementMention: "Tranche 3 sur 3 — dernière tranche.",
    duree: "03 mois",
    dureeLabel: "DURÉE DU PROGRAMME",
    lignes: [
      "Règlement du programme en 03 tranches — troisième et dernière tranche",
      "03 mois de coaching d'anglais en ligne — 03 séances de 1h30 par semaine",
    ],
    inclusTitre: "CE QUE COMPREND LE PROGRAMME",
    inclus: INCLUS.map((item) => item.titre),
    recuPrefix: "MSE-TR3",
    tranche: 3,
  },
};

/* — TASK 133 — date d'une échéance de l'échéancier des tranches :
 * date de paiement ancrée ± n mois calendaires (« exactement un
 * mois après » / « deux mois après » — l'échéancier du
 * propriétaire). */
function dateEcheance(iso: string, mois: number): string {
  const d = new Date(iso || Date.now());
  d.setMonth(d.getMonth() + mois);
  return dateLong(d.toISOString());
}

/* — TASK 135 — confirmations des reçus de tranches, ÉPURÉES sur
 * instruction propriétaire : « il ne faut pas mentionner la date
 * ou le prix de la tranche précédente… Il faut juste parler de
 * l'échéance prochaine… juste donner la date de un mois,
 * exactement un mois après la date actuelle de ce reçu » et « on
 * va juste parler du reste à payer » — T1 : reste 45 000 (70 000 −
 * 25 000) + prochaine échéance à +1 mois ; T2 : reste 20 000 +
 * prochaine échéance à +1 mois ; T3 : c'est la dernière tranche,
 * tout est soldé. AUCUNE mention des tranches passées (ni prix,
 * ni dates, ni cumul soldé). */
function confirmationsTranche(
  tranche: 1 | 2 | 3,
  datePaiement: string,
): string[] {
  if (tranche === 1) {
    return [
      "Il reste 45 000 FCFA à payer sur le coût total de 70 000 FCFA.",
      `Prochaine échéance : la deuxième tranche (25 000 FCFA), le ${dateEcheance(datePaiement, 1)} — exactement un mois après la date de ce reçu.`,
    ];
  }
  if (tranche === 2) {
    return [
      "Il reste 20 000 FCFA à payer sur le coût total de 70 000 FCFA.",
      `Prochaine échéance : la troisième tranche (20 000 FCFA), le ${dateEcheance(datePaiement, 1)} — exactement un mois après la date de ce reçu.`,
    ];
  }
  return [
    "Dernière tranche : le coût total de 70 000 FCFA est entièrement soldé.",
    "Plus aucun solde ne vous est demandé.",
  ];
}

/* Palette */
const INK: [number, number, number] = [26, 26, 30];
const GRAY: [number, number, number] = [107, 107, 115];
const LIGHT: [number, number, number] = [222, 222, 228];
const BLACK: [number, number, number] = [0, 0, 0]; // bandes haute/basse (Task 37 : noir demandé)
const GREEN: [number, number, number] = [0, 128, 0]; // vert pur (cachet)
const BAND: [number, number, number] = [245, 245, 247];

function dateLong(iso: string): string {
  const d = iso ? new Date(iso) : new Date();
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(d);
}
function dateShort(iso: string): string {
  const d = iso ? new Date(iso) : new Date();
  return new Intl.DateTimeFormat("fr-FR").format(d);
}
function dash(v: string): string {
  return v && v.trim() ? v.trim() : "Non renseigné";
}

/**
 * Construit le PDF du reçu (jsPDF vectoriel). Exportée pour les tests
 * Node (rendu/QA) — la page Bienvenue l'appelle une seule fois puis
 * télécharge ET envoie le MÊME blob (téléchargement + copie coach).
 */
export async function buildReceiptPdf(
  data: InscriptionData,
  offre: OffreId = "programme",
): Promise<{ blob: Blob; filename: string }> {
  const { jsPDF, GState } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });

  /* Task 69 : toute la personnalisation par offre passe par cette
     configuration — les coordonnées du document ne bougent pas. */
  const cfg = OFFRES[offre];

  const noRecu = receiptNumberFor(data, offre);
  /* TASK 125 : la DATE D'ÉMISSION du reçu (maintenant) s'affiche sur le
     cachet — la mention « Émis le … » de l'en-tête est supprimée.
     TASK 136 : plus AUCUNE colonne de date à droite — la date (d'émission
     pour programme/pre-launch, de paiement ancrée pour les tranches)
     remonte dans l'EN-TÊTE, sous le n° de reçu, simplement. */
  const emisLeCourt = dateShort("");

  /* — Bande noire haute (Task 37 : rouge → noir #000000) — */
  doc.setFillColor(...BLACK);
  doc.rect(0, 0, PAGE_W, 7, "F");

  /* — En-tête — */
  /* Task 38 : l'identité à la MÊME taille que « REÇU DE PAIEMENT »
     (15 pt) — avant 20 pt. TASK 137 : la marque devient « MR STEVE
     ENGLISH », le rôle « De COMPRENDRE à PARLER » et le contact
     l'e-mail SEUL mrsteveenglishusa@gmail.com. TASK 138 : le
     charSpace est RETIRÉ de la marque — l'interlettrage redevient
     exactement celui, naturel, de « REÇU DE PAIEMENT » (avant :
     2,2 pt de survide entre chaque lettre). */
  doc.setFont("times", "bold");
  doc.setFontSize(15);
  doc.setTextColor(...INK);
  doc.text("MR STEVE ENGLISH", M, 56);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...GRAY);
  /* TASK 138 : « De COMPRENDRE à PARLER™ » — EXACTEMENT le nom du
     programme tel qu'il est écrit dans la DÉSIGNATION (avec le ™),
     sans guillemets. */
  doc.text("De COMPRENDRE à PARLER™", M, 76);
  doc.setFontSize(8);
  doc.text(EMAIL_CONTACT, M, 90);

  doc.setFont("times", "bold");
  doc.setFontSize(15);
  doc.setTextColor(...INK);
  doc.text("REÇU DE PAIEMENT", X_END, 56, { align: "right" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...INK);
  doc.text(`Reçu N° ${noRecu}`, X_END, 74, { align: "right" });
  /* TASK 136 (instruction propriétaire) : « la date sera désormais
     affichée dans l'en-tête en dessous du numéro de reçu… on affiche
     simplement la date » — tranches : DATE DE PAIEMENT ancrée ;
     programme/pre-launch : date d'émission. Aucun libellé. */
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...GRAY);
  doc.text(
    cfg.tranche ? dateShort(data.dateInscription) : emisLeCourt,
    X_END,
    90,
    { align: "right" },
  );

  /* — Filet séparateur — */
  doc.setDrawColor(...INK);
  doc.setLineWidth(1.1);
  doc.line(M, 118, X_END, 118);

  /* Task 38 : la ligne verte « PAYÉ — paiement reçu en totalité ·
     Paiement unique » est SUPPRIMÉE (demande propriétaire) — le
     cachet vert plus bas et le badge « Paiement unique » suffisent. */

  /* — APPRENANT / méta — Task 37 : « FACTURÉ À » devient « REÇU DE » ;
     TASK 138 : « REÇU DE » devient « APPRENANT » — le bloc de gauche
     porte le profil de l'apprenant.
     La colonne droite est réalignée — jsPDF N'INCLUT PAS charSpace
     dans le calcul de align:"right" (les étiquettes débordaient de
     ~20 pt dans la marge droite) — et espacée régulièrement :
     label→valeur 15 pt, valeur→label suivant 18 pt (avant : 9 pt
     seulement, d'où l'impression de chevauchement). — */
  const labelRight = (t: string, y: number) => {
    // compense le charSpace que jsPDF n'ajoute pas à la largeur d'alignement
    doc.text(t, X_END - (t.length - 1) * 1.2, y, {
      align: "right",
      charSpace: 1.2,
    });
  };
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  doc.text("APPRENANT", M, 160, { charSpace: 1.2 });
  /* TASK 136 : PAS de ligne de date dans le bloc de droite (elle vit
     désormais dans l'en-tête, sous le n° de reçu) — le bloc ne porte
     plus que MODE DE PAIEMENT et la durée, re-répartis sur les
     emplacements réguliers de la colonne. */

  doc.setFont("times", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...INK);
  /* Task 72 : nom COMPLET « Prénom Nom » (pre-launch) — pour le
     programme (sans prénom) la valeur est inchangée. TASK 138 :
     chaque ligne du bloc porte son LIBELLÉ à gauche (« Nom : »,
     « Tel : », « Pays : », « Email : »). */
  doc.text(`Nom : ${dash(nomComplet(data) || data.nom)}`, M, 180);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...INK);
  /* TASK 125 (instruction propriétaire) : « c'est uniquement les
     informations du formulaire de reçu qui doivent être affichées sur
     le reçu » — ni l'âge ni la profession (données du formulaire
     d'inscription) n'y figurent plus.
     • sous le nom : le NUMÉRO DE TÉLÉPHONE du formulaire de reçu ; */
  doc.text(`Tel : ${dash(telLisible(data))}`, M, 197);
  /* • ligne suivante : le PAYS SEUL (aucune ville n'est saisie dans le
       formulaire de reçu). */
  doc.text(`Pays : ${dash(data.pays)}`, M, 212);
  /* • ligne contact : l'ADRESSE E-MAIL SEULE — le téléphone, désormais
     sous le nom, n'est plus répété ici. Sans e-mail (tunnel
     pre-launch), la ligne n'est pas dessinée. */
  if (data.email.trim()) {
    doc.text(`Email : ${data.email.trim()}`, M, 227);
  }

  /* — Bloc de droite (TASK 136 : la date en est retirée ; TASK 138 :
     nouvelle paire PRESTATION / « Coaching en ligne ») — */
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  labelRight("MODE DE PAIEMENT", 160);
  labelRight(cfg.dureeLabel, 193);
  labelRight("PRESTATION", 226);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...INK);
  doc.text("Paiement en ligne sécurisé", X_END, 175, { align: "right" });
  doc.text(cfg.duree, X_END, 208, { align: "right" });
  doc.text("Coaching en ligne", X_END, 241, { align: "right" });

  /* — Tableau : bandeau d'en-têtes — */
  doc.setFillColor(...BAND);
  doc.roundedRect(M, 250, X_END - M, 22, 4, 4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  doc.text("DÉSIGNATION", M + 10, 264, { charSpace: 1 });
  /* TASK 125 (instruction propriétaire) : la colonne « MONTANT » du
     bandeau est SUPPRIMÉE — « ce bloc est réservé uniquement pour la
     désignation ». */

  /* — Ligne principale — */
  doc.setFont("times", "bold");
  doc.setFontSize(12.5);
  doc.setTextColor(...INK);
  doc.text(cfg.titre, M + 10, 292);
  /* TASK 125 : plus aucun montant ne s'affiche sous le titre de la
     désignation (il reste dans les totaux, plus bas). */

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...GRAY);
  cfg.lignes.forEach((ligne, i) => {
    doc.text(ligne, M + 10, 307 + i * 13);
  });

  /* TASK 125 : le titre des inclusions se place 24 pt sous la dernière
     ligne de description (avec les deux lignes du Pre-launch, il reste
     exactement à 344 pt, comme avant). */
  const yInclusTitre = 307 + (cfg.lignes.length - 1) * 13 + 24;

  /* — Les inclusions du programme (Task 52 : source unique
     inclusions.ts ; Task 62 — INSTRUCTION PROPRIÉTAIRE : « Certificat
     de Fin » AJOUTÉ en DERNIER TIRET après « Évaluation finale » —
     la grille affiche désormais les 12 titres complets (le reçu ne
     filtre plus la carte `certificat: true`) ; 3 colonnes × 4
     rangées (grille PLEINE : 12 items — la 4e rangée de la 3e
     colonne, libérée depuis la Task 53, accueille le certificat),
     mêmes positions verticales que l'ancienne grille → aucun
     décalage des zones situées en dessous).
     Retour propriétaire (conservé) : LECTURE PAR COLONNE — la liste
     se remplit de HAUT EN BAS dans la 1re colonne, puis la suite
     de haut en bas dans la 2e, puis la 3e (et NON de gauche à
     droite par ligne). — */
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  doc.text(cfg.inclusTitre, M + 10, yInclusTitre, { charSpace: 1 });

  /* Task 62 : les 12 titres COMPLETS de la source unique —
     « Certificat de Fin » (carte 12, `certificat: true`) clôt le
     reçu en dernier tiret, juste après « Évaluation finale »
     (l'évaluation précède toujours le certificat — Task 61) ;
     les listes du site (accueil, page Programme) continuent de
     filtrer le certificat via VALUE_STACK. */
  const inclus = cfg.inclus;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...INK);
  /* Nb de rangées par colonne (12 items / 3 colonnes → 4 rangées ;
     calcul dynamique : reste correct si la liste change). */
  const rows = Math.ceil(inclus.length / 3);
  inclus.forEach((item, i) => {
    const col = Math.floor(i / rows);
    const row = i % rows;
    const x = M + 10 + col * 164;
    const y = yInclusTitre + 18 + row * 15;
    doc.text(`—  ${item}`, x, y);
  });

  /* — TASK 136 (instruction propriétaire) : bandeau « PAIEMENT » au-
     dessus du bloc des montants (sous-total / TVA / TOTAL PAYÉ),
     comme le bandeau « DÉSIGNATION » au-dessus de la partie
     désignation — même bande grise, mêmes coins arrondis, même
     typographie (libellé seul, à gauche). Il se place 15 pt sous
     la dernière inclusion ; le bloc des totaux descend de 16 pt
     pour garder le même rythme vertical que la désignation
     (bande → 20 pt → contenu). — */
  const yBandePaiement = yInclusTitre + 78;
  doc.setFillColor(...BAND);
  doc.roundedRect(M, yBandePaiement, X_END - M, 22, 4, 4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  /* TASK 138 : la bande porte le LIBELLÉ DU PAIEMENT (instruction
     propriétaire — « corrige la bande PAIEMENT en PAIEMENT EN 03
     TRANCHES ») : « PAIEMENT EN 03 TRANCHES » pour les tranches,
     « PAIEMENT UNIQUE » pour programme/pre-launch. Le libellé vert
     qui vivait sous la bande est SUPPRIMÉ (plus de doublon). */
  doc.text(cfg.paiementLabel, M + 10, yBandePaiement + 14, { charSpace: 1 });

  /* — Totaux (droite) + mention (gauche) — */
  /* TASK 125 : la ligne « Aucun autre frais — pas d'abonnement… », le
     badge « Paiement unique » et leurs filets étaient SUPPRIMÉS ; le
     libellé vert « PAIEMENT UNIQUE »/« PAIEMENT EN 03 TRANCHES » et
     la mention italique vivaient sous la bande. TASK 138 : le
     libellé est monté DANS la bande ci-dessus (plus dessiné ici) —
     seule la mention italique reste, à 20 pt sous la bande (même
     rythme bande → 20 pt → contenu que la désignation), VERTE pour
     les reçus de tranches (instruction propriétaire) et à l'encre
     pour « Pas de frais cachés. ». */
  const yTotaux = yInclusTitre + 120;
  doc.setFont("helvetica", "italic");
  doc.setFontSize(9.5);
  doc.setTextColor(...(cfg.tranche ? GREEN : INK));
  doc.text(cfg.paiementMention, M, yTotaux);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...GRAY);
  doc.text("Sous-total", X_END - 120, yTotaux, { align: "right" });
  doc.text("TVA", X_END - 120, yTotaux + 16, { align: "right" });
  doc.setTextColor(...INK);
  doc.text(cfg.prix, X_END, yTotaux, { align: "right" });
  doc.text("Non applicable", X_END, yTotaux + 16, { align: "right" });

  doc.setDrawColor(...INK);
  doc.setLineWidth(1);
  doc.line(X_END - 190, yTotaux + 26, X_END, yTotaux + 26);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...INK);
  doc.text("TOTAL PAYÉ", X_END - 120, yTotaux + 44, { align: "right" });
  doc.setFont("times", "bold");
  doc.setFontSize(15);
  doc.text(cfg.prix, X_END, yTotaux + 44, { align: "right" });
  const yTotalPaye = yTotaux + 44;

  /* — CACHET « PAYÉ » OBLIQUE EN VERT PUR — double cadre + date,
     légère transparence d'encre. Bande dédiée centrée sous les
     totaux : il ne masque AUCUNE ligne (leçon QA Task 34 : chevaucher
     les totaux « coupe » visuellement la phrase des frais). — */
  /* Task 38 : avec l'inclinaison MONTANTE, le coin supérieur droit du
     cadre remonte vers « TOTAL PAYÉ » — le cachet vit donc dans une
     bande dédiée, centrée entre « TOTAL PAYÉ » et le titre « CE QUE CE
     REÇU CONFIRME », où il ne masque AUCUNE ligne.
     TASK 125 : les totaux étant remontés, le centre du cachet est
     recalculé pour rester le milieu exact de cette bande (il était à
     582,75 pt quand « TOTAL PAYÉ » était à 520 pt) ; la géométrie
     interne du cachet (cadre, PAYÉ, date) ne change pas. */
  const stampCx = PAGE_W / 2;
  const yConfTitre = 646;
  /* Task 39 : DEUX centres distincts —
     • stampCy : l'AXE D'ANCRAGE DU TEXTE. La date y reste sur sa
       baseline d'origine (v=+21,5) : « ne pas toucher à la date »
       (instruction propriétaire) ;
     • stampFrameCy (= stampCy + 2,75) : le centre du CADRE, descendu
       de δ=Δ/2+0,25 (Δ=5) pour que le bloc d'encre PAYÉ+date reste
       centré dans le cadre après le rapprochement de PAYÉ. */
  const stampFrameCy = (yTotalPaye + yConfTitre) / 2;
  const stampCy = stampFrameCy - 2.75;
  const stampW = 150;
  const stampH = 58;
  /* Task 38 : angle NÉGATIF — le cachet monte désormais de la gauche
     (bas) vers la droite (haut) « / » (avant : descendant « \ »).
     Conventions opposées cadre/texte conservées (cf. Task 37) :
     corner() lit l'angle tel quel, jsPDF text() reçoit -angle. */
  const angle = -17;
  const rad = (angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  doc.saveGraphicsState();
  try {
    doc.setGState(new GState({ opacity: 0.92 }));
  } catch {
    /* GState indisponible : cachet plein — acceptable */
  }
  const corner = (dx: number, dy: number): [number, number] => [
    stampCx + dx * cos - dy * sin,
    stampFrameCy + dx * sin + dy * cos,
  ];
  const drawRotRect = (w: number, h: number, lw: number) => {
    const hw = w / 2;
    const hh = h / 2;
    const p1 = corner(-hw, -hh);
    const p2 = corner(hw, -hh);
    const p3 = corner(hw, hh);
    const p4 = corner(-hw, hh);
    doc.setDrawColor(...GREEN);
    doc.setLineWidth(lw);
    doc.line(p1[0], p1[1], p2[0], p2[1]);
    doc.line(p2[0], p2[1], p3[0], p3[1]);
    doc.line(p3[0], p3[1], p4[0], p4[1]);
    doc.line(p4[0], p4[1], p1[0], p1[1]);
  };
  drawRotRect(stampW, stampH, 2.4);
  drawRotRect(stampW - 9, stampH - 9, 0.9);
  doc.setFont("times", "bold");
  doc.setFontSize(38);
  doc.setTextColor(...GREEN);
  /* Task 38 — CENTRAGE RÉEL (bug jsPDF compensé) : l'option
     align:"center" + angle applique le décalage de centrage sur x
     SEULEMENT, dans l'espace NON tourné — le texte incliné atterrit
     donc (w/2)·sin(17°) TROP HAUT (≈16 pt pour PAYÉ, ≈8 pt pour la
     date ; dans la version Task 37 le sens inversé le poussait vers
     le BAS, la date chevauchait le trait inférieur). Preuve : matrices
     Tm du PDF (origine = ancre x − w/2 à la MÊME hauteur y) + mesure
     pixel. On calcule donc l'ancre pour que le CENTRE de chaque texte
     atterrisse exactement au point (u=0, v=cible) du repère du cadre.
     Task 39 — RAPPROCHEMENT : baseline PAYÉ v=+6 → v=+11 (Δ=5 pt vers
     le bas) : écart d'encre PAYÉ→date 9,9 → 4,9 pt et l'accent du É
     cesse de frôler le bord haut (dégagement interne 3,0 → 5,3 pt).
     La date reste à v=+21,5 SUR L'AXE stampCy=580 — INCHANGÉE au
     pixel près ; seul le CADRE descend (stampFrameCy). */
  const tilt = (-angle * Math.PI) / 180; // +17° : pente VISUELLE montante « / »
  const stampAnchor = (vt: number, w: number): [number, number] => [
    stampCx + vt * Math.sin(tilt) + (w / 2) * (1 - Math.cos(tilt)),
    stampCy + vt * Math.cos(tilt) + (w / 2) * Math.sin(tilt),
  ];
  const textePaye = "PAYÉ";
  const [axPaye, ayPaye] = stampAnchor(11, doc.getTextWidth(textePaye));
  doc.text(textePaye, axPaye, ayPaye, { align: "center", angle: -angle });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  const texteDate = `le ${emisLeCourt}`;
  const [axDate, ayDate] = stampAnchor(21.5, doc.getTextWidth(texteDate));
  doc.text(texteDate, axDate, ayDate, {
    align: "center",
    angle: -angle,
  });
  doc.restoreGraphicsState();

  /* — CE QUE CE REÇU CONFIRME (coches vertes dessinées) — */
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...GRAY);
  doc.text("CE QUE CE REÇU CONFIRME", M, yConfTitre, { charSpace: 1.2 });

  /* Task 69 : confirmations paramétrées par offre (aucune politique
     de remboursement inventée pour le pre-launch).
     TASK 125 : le programme en compte trois (garantie d'engagement
     supprimée ; inscription définitive, sans remboursement). Une
     confirmation plus longue que la largeur disponible est coupée aux
     frontières de mots — jamais au-delà de la marge droite — et sa
     suite se place sur la ligne suivante, au rythme de 17 pt du bloc
     (une coche par confirmation, sur sa première ligne). */
  const confirmations = cfg.tranche
    ? confirmationsTranche(cfg.tranche, data.dateInscription)
    : (cfg.confirmations ?? []);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...INK);
  const xConfirmation = M + 16;
  const largeurConfirmation = X_END - xConfirmation;
  const couper = (texte: string): string[] => {
    const lignes: string[] = [];
    let ligne = "";
    for (const mot of texte.split(" ")) {
      const essai = ligne ? `${ligne} ${mot}` : mot;
      if (ligne && doc.getTextWidth(essai) > largeurConfirmation) {
        lignes.push(ligne);
        ligne = mot;
      } else {
        ligne = essai;
      }
    }
    lignes.push(ligne);
    return lignes;
  };
  let yConfirmation = yConfTitre + 18;
  for (const confirmation of confirmations) {
    couper(confirmation).forEach((ligne, i) => {
      if (i === 0) {
        // coche verte (deux traits)
        doc.setDrawColor(...GREEN);
        doc.setLineWidth(1.3);
        doc.line(M, yConfirmation - 3, M + 3.2, yConfirmation + 0.5);
        doc.line(M + 3.2, yConfirmation + 0.5, M + 8.5, yConfirmation - 6.5);
      }
      doc.text(ligne, xConfirmation, yConfirmation);
      yConfirmation += 17;
    });
  }

  /* — Task 37 : bloc signature SUPPRIMÉ à la demande du propriétaire
     (« Pour Mr Steve English », le trait, « Coach Stevens »,
     « Stevens AKPOVI — Fondateur, Mr Steve English ») — le pied de
     page électronique ci-dessous suffit. — */

  /* — Pied de page — */
  doc.setDrawColor(...LIGHT);
  doc.setLineWidth(0.8);
  doc.line(M, 786, X_END, 786);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...GRAY);
  const genLe = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date());
  doc.text(
    `Document généré électroniquement le ${genLe} — valable sans signature manuscrite.`,
    PAGE_W / 2,
    798,
    { align: "center" },
  );
  /* TASK 137 : pied de page à la nouvelle identité — « © {année}
     MrSteveEnglish · mrsteveenglishusa@gmail.com » ; l'année est
     TEMPS RÉEL (new Date().getFullYear() au moment de la génération
     = du téléchargement : 2026 en 2026, 2027 en 2027). */
  doc.text(
    `© ${new Date().getFullYear()} MrSteveEnglish · ${EMAIL_CONTACT}`,
    PAGE_W / 2,
    809,
    { align: "center" },
  );

  /* — Bande noire basse (symétrie) — */
  doc.setFillColor(...BLACK);
  doc.rect(0, PAGE_H - 6, PAGE_W, 6, "F");

  /* — Nom de fichier (Task 46 — retour propriétaire) : doit contenir
     « Reçu », le NUMÉRO de reçu et le nom du client — ex.
     « Reçu N° MSE-2609-Z3KP — Jean-Baptiste Nkemba.pdf », le même
     libellé que l'en-tête du document (« Reçu N° MSE-… »). Les
     accents sont CONSERVÉS (noms de fichiers UTF-8 gérés par tous
     les navigateurs et OS modernes ; pièce jointe livrée avec ce
     format par l'endpoint classique — TESTS D/E Task 44) ; seuls les
     caractères interdits sur les systèmes de fichiers
     ( / \ : * ? " < > | et contrôles ) sont retirés du nom du client.
     Le n° de reçu (MSE-YYMM-XXXX, déterministe) ne contient que des
     caractères sûrs (lettres, chiffres, tirets). Ce nom unique sert
     aux TROIS usages : téléchargement client, pièce jointe de
     l'email au coach, mention « (fichier « … ») » dans le message. — */
  const nomFichier =
    (nomComplet(data) || data.nom)
      .replace(/[\u0000-\u001f\\/:*?"<>|]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 60) || "Client";
  const filename = `Reçu N° ${noRecu} — ${nomFichier}.pdf`;

  return { blob: doc.output("blob"), filename };
}

/** Enregistre dans le navigateur du client un blob PDF déjà construit
 *  (le même blob peut être envoyé au coach — Task 43). */
export function saveReceiptBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/**
 * Copie envoyée au coach AU MÊME INSTANT que le téléchargement
 * (instruction propriétaire Task 34, revue Task 43 puis Task 44) :
 * LE REÇU PDF LUI-MÊME en PIÈCE JOINTE — le MÊME blob que celui
 * téléchargé par le client, donc strictement identique octet pour
 * octet — accompagné d'un MESSAGE PROFESSIONNEL : le système
 * s'adresse au Coach pour l'informer qu'un nouveau client vient de
 * s'inscrire, lui transmet les informations du client (identité,
 * localisation, e-mail) et les détails du paiement, et signale que
 * le reçu de paiement est joint à l'e-mail. Message rédigé avec
 * retours à la ligne et structure nette — SANS tableau (le champ
 * unique « MESSAGE » est rendu par le modèle « basic » de
 * FormSubmit, le plus sobre des trois).
 *
 * Task 44 — CORRECTIF PIÈCE JOINTE : l'endpoint AJAX de FormSubmit
 * ABANDONNE silencieusement les fichiers (doc officielle : l'upload
 * n'est documenté que pour l'endpoint classique en
 * multipart/form-data ; vérifié empiriquement — le flux réel ne
 * livrait que le message, sans PDF). On poste donc sur l'endpoint
 * CLASSIQUE https://formsubmit.co/{email} en mode « no-cors »
 * (requête simple, sans preflight) : la soumission est traitée et
 * l'email part AVEC la pièce jointe ; la réponse (page de
 * remerciement) est simplement illisible côté JS — fire-and-forget
 * assumé, le téléchargement par blob ne quitte jamais la page donc
 * la requête a le temps de partir.
 */
export function sendReceiptPdfCopy(
  blob: Blob,
  filename: string,
  data: InscriptionData,
  receiptNo: string,
  offre: OffreId = "programme",
): void {
  const emisLe = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date());
  /* Task 72 : le corps distingue le NOM (de famille pour le
     pre-launch) du PRÉNOM (champ séparé, instruction propriétaire) ;
     le SUJET et le nom du fichier portent le nom COMPLET
     « Prénom Nom ». Pour le programme (sans prénom, téléphone
     absent du localStorage avant Task 72) : lignes identiques à
     l'existant — au numéro de téléphone près, désormais transmis
     quand il est connu (amélioration continue, même intention que
     Task 49 : le coach peut rappeler son client). */
  const nomFamille = data.nom?.trim() || "Client";
  const complet = nomComplet(data) || "Client";
  const tel = telLisible(data);
  const renseigne = (v: string, suffixe = "") =>
    v && v.trim() ? `${v.trim()}${suffixe}` : "Non renseigné";

  /* Task 69 : le message au coach identifie clairement l'OFFRE
     concernée — le coach distingue immédiatement un client du
     PROGRAMME principal (70 000 FCFA — 03 mois) d'un participant du
     PRE-LAUNCH (15 000 FCFA — 02 mois — première cohorte). */
  const estPrelaunch = offre === "prelaunch";
  /* TASK 133 : pour un reçu de tranche, le message au coach
     identifie la tranche réglée, l'état de l'échéancier (soldé,
     restant, dates) et le coût total — et n'emprunte plus les
     champs du formulaire d'inscription (profession/âge/ville),
     absents du tunnel des tranches. */
  const numeroTranche =
    offre === "tranche1" || offre === "tranche2" || offre === "tranche3"
      ? Number(offre.slice(-1))
      : 0;
  const echeance = (mois: number) => dateEcheance(data.dateInscription, mois);
  const annonce =
    numeroTranche === 1
      ? "Un client vient de régler la première tranche d'inscription (25 000 FCFA) du programme « De COMPRENDRE à PARLER™ » — paiement du programme en 03 tranches (coût total 70 000 FCFA)."
      : numeroTranche === 2
        ? "Un client vient de régler la deuxième tranche (25 000 FCFA) du programme « De COMPRENDRE à PARLER™ » — 50 000 FCFA du coût total (70 000 FCFA) sont désormais soldés."
        : numeroTranche === 3
          ? "Un client vient de régler la troisième et dernière tranche (20 000 FCFA) du programme « De COMPRENDRE à PARLER™ » — le coût total de 70 000 FCFA est désormais entièrement soldé."
          : estPrelaunch
            ? "Un participant de la PREMIÈRE COHORTE PRE-LAUNCH vient de finaliser son inscription au « Pre-launch • De COMPRENDRE à PARLER™ » (02 mois — 15 000 FCFA). Son paiement a été effectué et validé."
            : "Un nouveau client vient de finaliser son inscription au programme d'accompagnement « De Comprendre à Parler™ » (03 mois). Son paiement a été effectué et validé.";
  const ligneMontant =
    numeroTranche === 1
      ? `Montant : 25${NBSP}000${NBSP}FCFA (tranche 1 sur 03 — paiement en tranches du programme, coût total 70 000 FCFA)`
      : numeroTranche === 2
        ? `Montant : 25${NBSP}000${NBSP}FCFA (tranche 2 sur 03 — 50 000 FCFA soldés au total, reste la tranche 3)`
        : numeroTranche === 3
          ? `Montant : 20${NBSP}000${NBSP}FCFA (tranche 3 sur 03 — dernière tranche, coût total 70 000 FCFA)`
          : estPrelaunch
            ? `Montant : 15${NBSP}000${NBSP}FCFA (paiement unique — offre Pre-launch)`
            : `Montant : 70${NBSP}000${NBSP}FCFA (paiement unique)`;
  const etapeSuivante = numeroTranche
    ? "Le client a téléchargé son reçu depuis la page de remerciement dédiée aux paiements en tranches du programme."
    : estPrelaunch
      ? "Le client a été invité à rejoindre la communauté WhatsApp dédiée à la première cohorte."
      : "Le client a été invité à vous contacter sur WhatsApp pour planifier le démarrage de son accompagnement.";

  /* Message professionnel « système → Coach » : salutation,
     annonce du nouveau client, coordonnées, détails du paiement,
     pièce jointe signalée, prochaine étape, signature. Chaque
     paragraphe est séparé par une ligne vide. */
  const message = [
    "Bonjour Coach Stevens,",
    "",
    annonce,
    "",
    "Voici les informations du client :",
    "",
    `Nom : ${nomFamille}`,
    ...(data.prenom?.trim() ? [`Prénom : ${data.prenom.trim()}`] : []),
    ...(numeroTranche
      ? [`Pays : ${renseigne(data.pays)}`]
      : [
          `Profession : ${renseigne(data.profession)}`,
          `Âge : ${renseigne(data.age, " ans")}`,
          `Pays : ${renseigne(data.pays)}`,
          `Ville : ${renseigne(data.ville)}`,
        ]),
    `Adresse e-mail : ${renseigne(data.email)}`,
    ...(tel ? [`Numéro de téléphone : ${tel}`] : []),
    "",
    "Détails du paiement :",
    "",
    ligneMontant,
    "Mode de paiement : Paiement en ligne sécurisé",
    numeroTranche
      ? `Date de paiement (tranche ${numeroTranche}) : ${dateLong(data.dateInscription)}`
      : `Date d'inscription : ${dateLong(data.dateInscription)}`,
    /* TASK 135 : le REÇU (la pièce jointe) n'évoque plus les
       tranches passées — cet e-mail est la copie PRIVÉE du coach
       (son registre de suivi) : il conserve l'état complet de
       l'échéancier pour ses relances. */
    ...(numeroTranche === 1
      ? [
          `Échéancier : reste la deuxième tranche (25 000 FCFA) le ${echeance(1)}, puis la troisième tranche (20 000 FCFA) le ${echeance(2)}.`,
        ]
      : numeroTranche === 2
        ? [
            `Échéancier : reste la troisième tranche (20 000 FCFA) le ${echeance(1)} — le coût total de 70 000 FCFA sera alors soldé.`,
          ]
        : numeroTranche === 3
          ? [
              "Échéancier : aucune tranche restante — le coût total de 70 000 FCFA est entièrement soldé.",
            ]
          : []),
    `Reçu N° ${receiptNo} — émis le ${emisLe}`,
    "",
    `Vous trouverez le reçu de paiement du client en pièce jointe de cet e-mail (fichier « ${filename} »).`,
    "",
    etapeSuivante,
    "",
    "Cordialement,",
    "Le système Mr Steve English",
  ].join("\n");

  const fd = new FormData();
  fd.set(
    "_subject",
    numeroTranche
      ? `Paiement en tranches (tranche ${numeroTranche}/03) — ${complet} — Reçu ${receiptNo} en pièce jointe`
      : estPrelaunch
        ? `Nouveau participant PRE-LAUNCH — ${complet} — Reçu ${receiptNo} en pièce jointe`
        : `Nouveau client — ${complet} — Reçu ${receiptNo} en pièce jointe`,
  );
  fd.set("_template", "basic");
  fd.set("_captcha", "false");
  if (data.email?.trim()) fd.set("_replyto", data.email.trim());
  fd.set("MESSAGE", message);
  fd.set("file", new File([blob], filename, { type: "application/pdf" }));
  try {
    void fetch(FORMSUBMIT_ENDPOINT, {
      method: "POST",
      body: fd,
      mode: "no-cors",
    }).catch(() => {
      /* fire-and-forget : silencieux côté client */
    });
  } catch {
    /* silencieux — le client ne doit jamais voir d'erreur */
  }
}
