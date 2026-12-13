/**
 * Configuration centrale du site — Stevens AKPOVI, coach d'anglais.
 * Le numéro WhatsApp n'est JAMAIS affiché sur le site : il sert uniquement
 * à construire le message du formulaire de contact, envoyé automatiquement
 * au coach à la soumission (instruction propriétaire).
 */

/**
 * Numéro WhatsApp officiel, fourni par le propriétaire.
 * Format wa.me : indicatif pays (Bénin, 229) + numéro, sans « + » ni espaces.
 * USAGE INTERNE UNIQUEMENT (formulaire) — jamais rendu visible à l'écran.
 *
 * TASK 128 (instruction propriétaire, 2026-12-13) : CORRECTION DU
 * NUMÉRO — « le bouton WhatsApp qui est dans le footer, tu as
 * configuré le mauvais numéro WhatsApp. Ce n'est pas ce numéro
 * WhatsApp-là. C'est plutôt ceci : +229 01 99 90 92 58 ». Le bouton
 * WhatsApp du footer (icône .btn-wa, TASK 125) ouvre wa.me/<numéro> :
 * l'ancien 229 01 59 17 30 98 était ERRONÉ. Le numéro réel du coach
 * est +229 01 99 90 92 58 ci-dessous — un SEUL point de configuration,
 * utilisé par TOUS les liens wa.me du site (bouton du footer sur
 * chaque page, replis d'aide inscription/bienvenue/pre-launch).
 */
export const WHATSAPP_NUMBER = "2290199909258";

/**
 * URL de CHECKOUT Maketou vers laquelle le prospect est dirigé
 * automatiquement pendant que le formulaire d'inscription part par
 * email à stevensakpovi@gmail.com (instruction propriétaire — TASK
 * 117 : « au même moment que le formulaire est soumis et envoyé à ma
 * boîte mail, l'utilisateur est redirigé directement vers le
 * checkout. Et le lien du checkout, actuellement c'est vers la page
 * de vente que ça dirige. Non, c'est pas ce que nous voulons. Ça
 * doit rediriger vers le checkout. Et voici le lien du checkout :
 * https://mrsteveenglish.mymaketou.shop/products/coaching-danglais-de-comprendre-a-parler-en-03-mois/checkout »
 * — le bouton de soumission envoie l'email ET redirige VERS LE
 * CHECKOUT (plus la fiche produit).
 */
export const CHECKOUT_URL =
  "https://mrsteveenglish.mymaketou.shop/products/coaching-danglais-de-comprendre-a-parler-en-03-mois/checkout";

/**
 * Groupe WhatsApp du programme (Task 57 — instruction propriétaire) :
 * les boutons de la page Bienvenue (post-paiement) y dirigent
 * directement les nouveaux clients — l'accueil du programme se fait
 * dans ce groupe (lien d'invitation fourni par le propriétaire).
 */
export const WHATSAPP_GROUP_URL =
  "https://chat.whatsapp.com/J6kbZayLhlW1eF76fjTcZ5?s=cl&p=a&ilr=4&iam=1";

/** Réseaux sociaux officiels (instruction propriétaire). */
export const SOCIAL_LINKS = {
  facebook: "https://www.facebook.com/Mr.SteveEnglish",
  youtube: "https://www.youtube.com/@Mr.SteveEnglish",
} as const;

/** Construit un lien WhatsApp avec message pré-rempli (encodé). Usage interne. */
export function waLink(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/**
 * TASK 125 (instruction propriétaire) : message d'aide pré-rédigé du
 * bouton WhatsApp du pied de page — « je veux m'inscrire mais je ne
 * sais pas comment faire ». Le visiteur n'a plus qu'à envoyer.
 */
export const MESSAGE_AIDE_WHATSAPP =
  "Bonjour Coach Stevens, je veux m'inscrire au programme « De COMPRENDRE à PARLER™ » mais je ne sais pas comment faire. Pouvez-vous m'aider ?";

/**
 * OFFRE UNIQUE (instruction propriétaire — la conversion tourne autour
 * d'UNE SEULE offre, plus aucun multi-format / multi-durée / multi-prix) :
 * Programme « De Comprendre à Parler™ » — 03 mois de coaching d'anglais
 * personnalisé — 70 000 FCFA — paiement unique.
 *
 * Task 50 (instruction propriétaire — recommandation expert marketing) :
 * le tarif de 70 000 FCFA est un PRIX DE LANCEMENT réel, réservé à la
 * PREMIÈRE cohorte ; à sa clôture, le programme passera à son tarif
 * normal de 120 000 FCFA. La cohorte est par ailleurs volontairement
 * limitée à 10 apprenants — contrainte opérationnelle RÉELLE (3 séances
 * live de 1h30 par semaine + suivi personnalisé), pas une urgence
 * artificielle. Ces éléments alimentent le bloc de conversion final.
 */
export const OFFRE = {
  programme: "Programme « De Comprendre à Parler™ »",
  duree: "03 mois",
  rythme: "Trois séances de 1h30 par semaine",
  prix: "70 000",
  /** Tarif normal après la période de lancement (prix de référence
   *  réel annoncé par le propriétaire — Task 50). */
  prixNormal: "120 000",
  devise: "FCFA",
  paiement: "Paiement unique",
  /** Capacité RÉELLE par cohorte (Task 50) — contrainte opérationnelle. */
  places: "10",
  resumeSousCta:
    "03 mois • Coaching en ligne • Suivi personnalisé • 70 000 FCFA",
  /* TASK 107 (instruction propriétaire) : le libellé sous le bouton
   *  de la carte « Prix de lancement » devient « Paiement sécurisé » —
   *  la rangée des logos des moyens de paiement vit juste en dessous
   *  (composant PaymentLogos). */
  sousCtaPrix: "Paiement sécurisé",
} as const;

/** Libellés des CTA — TASK 113 (instruction propriétaire) : TERMINOLOGIE
 *  « S'INSCRIRE » PARTOUT — « au lieu d'utiliser je veux rejoindre,
 *  rejoindre, réserver, réserver, je veux parler, je préfère qu'on
 *  utilise le terme s'inscrire ». Le bouton du formulaire d'inscription
 *  GARDE son libellé actuel (instruction explicite). Tous les CTA
 *  principaux mènent au formulaire d'inscription. */
export const CTA_LABELS = {
  /** TASK 113 (instruction propriétaire) : le bouton du HERO devient
   *  « Je m'inscris maintenant » (dicté).
   *  TASK 114 (instruction propriétaire) : « renomme le CTA du hero en
   *  “Je veux m'inscrire maintenant” » — libellé du HERO SEULEMENT ; les
   *  deux CTA qui partageaient la clé (sections « Trois mois. Trois
   *  séances par semaine. Une transformation. » et « Ce que tu obtiens
   *  vraiment ») gardent « Je m'inscris maintenant » (clé accompagnement). */
  hero: "Je veux m'inscrire maintenant",
  /** TASK 114 : libellé des CTA rouges des sections « Trois mois. Trois
   *  séances par semaine. Une transformation. » et « Ce que tu obtiens
   *  vraiment » — inchangé (« Je m'inscris maintenant », Task 113). */
  accompagnement: "Je m'inscris maintenant",
  decouvrir: "Découvrir le programme →",
  decouvrirCourt: "Découvrir le programme",
  /** TASK 116 (instruction propriétaire) : « le bouton qui s'affiche au
   *  bottom de l'écran quand on scroll, le bouton découvrir le
   *  programme ou bien je sais pas, ça doit être s'inscrire maintenant.
   *  S'inscrire maintenant. Renomme ça. » — libellé de la barre mobile
   *  fixe du bas de l'écran (StickyCTA) sur la page d'accueil, qui
   *  portait « Découvrir le programme » (clé decouvrirCourt). */
  sticky: "S'inscrire maintenant",
  /** TASK 113 (instruction propriétaire) : carte « Prix de lancement » —
   *  « corrige la portion “rejoindre le programme” en “s'inscrire
   *  maintenant” » (le prix reste affiché à droite, inchangé). */
  rejoindre: "S'inscrire maintenant — 70 000 FCFA",
  /** TASK 113 (instruction propriétaire) : bouton de la carte
   *  « 10 places seulement » — « renomme ce bouton en s'inscrire
   *  maintenant au lieu de rejoindre la cohorte » (prix inchangé).
   *  TASK 112 (instruction propriétaire) : le bouton vit désormais SUR
   *  la carte « 10 places seulement » — plus étroit sur téléphone, le
   *  libellé passe sur deux lignes ; espaces INSÉCABLES dans
   *  « 70 000 FCFA » pour que le montant ne soit jamais coupé entre
   *  « 70 » et « 000 » (le prix reste entier sur sa ligne).
   *  TASK 114 (instruction propriétaire) : la flèche « → » du libellé est
   *  SUPPRIMÉE — tous les CTA rouges portent désormais l'icône ↗
   *  (CtaArrow), une double flèche ferait doublon. */
  rejoindreCohorte: "S'inscrire maintenant — 70\u00A0000\u00A0FCFA",
  /** TASK 113 (instruction propriétaire) : bouton de la section
   *  « Qui suis-je ? » — « s'inscrire maintenant au lieu de rejoindre
   *  maintenant ».
   *  TASK 114 : flèche « → » du libellé supprimée, remplacée par l'icône
   *  ↗ (CtaArrow). */
  pourquoiMoi: "S'inscrire maintenant",
  /** TASK 113 (instruction propriétaire) : bouton de la partie Preuve —
   *  « s'inscrire maintenant au lieu de rejoindre le programme » ; le
   *  bouton (fond noir + balayage lumineux par défaut) devient
   *  TRANSPARENT avec TEXTE NOIR au survol. TASK 114 : bouton NOIR, pas
   *  rouge — inchangé (l'icône ↗ est réservée aux CTA rouges + le bouton
   *  blanc de la bande rouge). */
  voirResultats: "S'inscrire maintenant →",
  faq: "Pose-moi ta question →",
  /** Task 57 (instruction propriétaire) : libellé du bouton de
   *  soumission du formulaire d'inscription — l'action suivante
   *  (le paiement) doit être parfaitement claire. TASK 113 : le nom du
   *  bouton du formulaire est CONSERVÉ (instruction explicite). */
  inscription: "Réserver ma place pour 70 000 FCFA",
  /** TASK 113 (instruction propriétaire) : bouton de la bande rouge
   *  d'annonce (header) ET du footer — « S'inscrire » (dicté : « sera
   *  renommé en s'inscrire »), vers /inscription. */
  reserverPlace: "S'inscrire",
} as const;

/* ============================================================
 * TASK 69 — OFFRE PRE-LAUNCH « Pre-launch • De COMPRENDRE à
 * PARLER™ » (brief propriétaire 2026-10-18) : première cohorte de
 * 05 participants — 02 mois d'accompagnement intensif en ligne —
 *  03 séances de 1h30 par semaine — 15 000 FCFA — paiement unique.
 * STRICTEMENT DISTINCTE du programme principal de 03 mois à
 * 70 000 FCFA (OFFRE ci-dessus) : pages, paiement et reçu propres.
 * ============================================================ */
export const PRELAUNCH = {
  /** Nom exact de l'offre (brief §6 — utilisé par le reçu).
   *  Instruction propriétaire (2026-10-19) : le nom officiel est
   *  « Pre-launch » (anglais) — « Pré-lancement » reste autorisé
   *  uniquement comme mot du copywriting, jamais comme nom. */
  nom: "Pre-launch • De COMPRENDRE à PARLER™",
  duree: "02 mois",
  rythme: "Trois séances de 1h30 par semaine",
  prix: "15 000",
  devise: "FCFA",
  /** Capacité RÉELLE de la première cohorte (brief §6) — aucune
   *  place « restante » inventée, aucun faux compte à rebours. */
  places: "05",
  format: "100 % en ligne",
  paiement: "Paiement unique",
} as const;

/**
 * TASK 69 — Page produit Maketou de l'offre pre-launch.
 * Lien fourni par le propriétaire (2026-10-19) et VÉRIFIÉ : produit
 * « Pre-launch • De COMPRENDRE à PARLER™ » — 15 000 FCFA (prix
 * promotionnel barré à 70 000) — 02 mois. Les CTA de la page
 * /pre-launch dirigent directement vers ce paiement sécurisé ; si
 * l'URL était vidée, ils basculeraient sur un repli propre —
 * contact WhatsApp du coach avec message pré-rempli (aucun paiement
 * au mauvais tarif ; le tunnel du programme principal n'est jamais
 * touché). URL de retour à configurer dans Maketou :
 * /bienvenue?offre=prelaunch
 */
export const PRELAUNCH_CHECKOUT_URL =
  "https://mrsteveenglish.mymaketou.shop/products/coaching-danglais-de-comprendre-a-parler-en-03-mois-2";

/**
 * TASK 69 — Groupe WhatsApp DÉDIÉ à la cohorte pre-launch. Lien
 * d'invitation fourni par le propriétaire (2026-10-19, vérifié) :
 * la page Bienvenue (variante prelaunch) y dirige directement les
 * nouveaux participants de la première cohorte. Si l'URL était
 * vidée, la page basculerait sur le contact direct du coach
 * (repli honnête).
 */
export const PRELAUNCH_WHATSAPP_URL =
  "https://chat.whatsapp.com/I1pOO7953m63WsWBWPCpxf";

/** Pages internes (Task 48 — vraies pages SEO : chemins réels indexables)
 * — cible des CTA. La page « bienvenue » (post-paiement) n'apparaît
 * volontairement dans AUCUNE navigation : elle reçoit les clients après
 * leur paiement (URL de redirection configurée par le propriétaire dans
 * son système de paiement — l'ancienne URL …/#/bienvenue est traduite
 * automatiquement vers /bienvenue par le script inline de layout.tsx).
 * RENOMMAGE contact → inscription (instruction propriétaire) : la page du
 * formulaire s'appelle « Inscription » partout (route /inscription,
 * navigation, footer). L'ancienne route /contact renvoie en redirection
 * 308 permanente vers /inscription (next.config.ts) — les anciens liens
 * et le référencement Google sont préservés. */
export const PAGES = {
  inscription: "/inscription",
  bienvenue: "/bienvenue",
  /** Task 69 — landing de l'offre pre-launch (15 000 FCFA). */
  prelaunch: "/pre-launch",
} as const;
