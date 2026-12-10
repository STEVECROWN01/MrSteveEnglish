/**
 * LES 10 INCLUSIONS DU PROGRAMME (source unique partagée).
 * TASK 109 (instruction propriétaire) : les cartes « Suivi de
 * progression » et « Évaluation finale » sont SUPPRIMÉES de la
 * section « Ce qui est inclus » — les cartes restantes sont
 * RENUMÉROTÉES en séquence propre 01 → 10 (le certificat clôt la
 * grille en 10e position). La value stack de la carte « Voici tout ce
 * que tu reçois pour seulement 70 000 FCFA : » et le reçu PDF dérivant
 * de cette même source perdent automatiquement les deux items (aucun
 * autre fichier à toucher).
 *
 * Le programme « De Comprendre à Parler™ » contient : 3 séances de
 * 1h30/semaine (affiché ailleurs : hero, marquee, FAQ, metas), puis
 * les 10 cartes de cette liste.
 *
 * CERTIFICAT DE FIN : 10e (et dernière) carte, avec description. Il
 * reste HORS de la value stack (filtré par `certificat: true`) où le
 * certificat apparaît en ligne DISTINCTE après la liste ; le reçu PDF
 * mappe INCLUS directement (10 titres, « Certificat de Fin » en
 * dernier tiret).
 */
export const INCLUS: {
  num: string;
  titre: string;
  corps: string;
  bonus?: boolean;
  /** Task 53 : carte « Certificat de Fin » — exclue des listes simples
   *  (value stack, page Programme, reçu) qui présentent le certificat
   *  en ligne distincte après la liste. */
  certificat?: boolean;
}[] = [
  {
    num: "01",
    titre: "Speaking & Conversation",
    corps:
      "Des conversations guidées pour une pratique intensive de la prise de parole, dans des situations de la vie réelle.",
  },
  {
    num: "02",
    titre: "Prononciation",
    corps:
      "Identification et correction de tes erreurs de prononciation pour parler plus clairement.",
  },
  {
    num: "03",
    titre: "Vocabulaire & Expressions",
    corps:
      "Le vocabulaire et les expressions dont tu as réellement besoin pour t'exprimer dans des situations concrètes.",
  },
  {
    num: "04",
    titre: "Exercices pratiques",
    corps:
      "Des exercices ciblés entre les séances pour renforcer tes acquis et accélérer ta progression.",
  },
  {
    num: "05",
    titre: "Correction personnalisée",
    corps:
      "Chaque erreur relevée et corrigée avec toi — grammaire, structures, expressions — pour parler de plus en plus juste.",
  },
  {
    num: "06",
    /* TASK 107 (instruction propriétaire) : « Communauté de pratique »
     *  devient « Communauté WhatsApp privée » (intitulé exact dicté) —
     *  partagé par la carte 06 de « Ce qui est inclus » et la value
     *  stack de la carte « Voici tout ce que tu reçois ». */
    titre: "Communauté WhatsApp privée",
    corps:
      "Pratiquer et échanger avec les autres apprenants de la cohorte — une dynamique collective qui soutient ta progression.",
  },
  {
    num: "07",
    /* TASK 107 (instruction propriétaire) : « Conseils pratiques »
     *  devient « Conseils & secrets pratiques » (intitulé exact dicté). */
    titre: "Conseils & secrets pratiques",
    corps:
      "Des conseils concrets et des astuces pour accélérer ta maîtrise de l'anglais — partagés avec toi tout au long de l'accompagnement.",
  },
  {
    num: "08",
    titre: "Confiance & Fluidité",
    corps:
      "Un travail ciblé pour t'aider à parler avec plus d'aisance, sans constamment chercher tes mots ni avoir peur de faire des erreurs.",
  },
  /* Bonus (carte 09) : ressource complémentaire, non équivalente
     aux séances. */
  {
    num: "09",
    titre: "Podcasts & Ressources",
    corps:
      "Des podcasts et ressources pédagogiques sélectionnés pour continuer à pratiquer ton anglais entre les séances, à ton rythme.",
    bonus: true,
  },
  {
    num: "10",
    titre: "Certificat de Fin",
    corps:
      "Un certificat de fin de programme, à l'issue des 03 mois, une fois le parcours complété.",
    certificat: true,
  },
];

/** Value stack : les titres des inclusions SANS le certificat —
 *  utilisée par la carte « Voici tout ce que tu reçois pour seulement
 *  70 000 FCFA : » (accueil) ; le certificat y est présenté en ligne
 *  distincte après la liste (TASK 109 : « Suivi de progression » et
 *  « Évaluation finale » n'existent plus). Le reçu PDF n'utilise PAS
 *  cette constante — il mappe INCLUS (10 titres) pour terminer sur
 *  « Certificat de Fin » en dernier tiret (instruction propriétaire). */
export const VALUE_STACK = INCLUS.filter((item) => !item.certificat).map(
  (item) => item.titre,
);
