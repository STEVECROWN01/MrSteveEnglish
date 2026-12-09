/**
 * PROFIL DU PROSPECT — SITUATION ACTUELLE & OBJECTIF (Task 57 —
 * instruction propriétaire).
 *
 * Le formulaire d'inscription ne demande PLUS de rédaction libre en
 * anglais (ancienne évaluation Task 27, supprimée) : le prospect
 * choisit désormais sa situation et son objectif dans deux menus
 * déroulants OBLIGATOIRES (aucune option présélectionnée, placeholder
 * non sélectionnable).
 *
 * Les VALEURS sont courtes et propres techniquement (stockage,
 * exports) ; les LIBELLÉS visibles restent complets et naturels.
 */

export type OptionProfil = {
  /** valeur technique stockée (ex. "beginner_absolute") */
  value: string;
  /** libellé complet visible par l'utilisateur */
  label: string;
};

/** « Laquelle de ces situations te décrit le mieux aujourd'hui ? »
 * TASK 107 (instruction propriétaire) : les options doivent ressembler
 * à de VRAIES options de dropdown — des libellés COURTS sur UNE ligne,
 * plus des phrases-paragraphes. Les valeurs techniques ne changent pas
 * (stockage, exports, email au coach — celui-ci reçoit désormais le
 * libellé court, toujours explicite). */
export const SITUATIONS: OptionProfil[] = [
  { value: "beginner_absolute", label: "Débutant absolu" },
  { value: "understands_but_blocked", label: "Je comprends mais je bloque à l'oral" },
  { value: "speaks_with_errors", label: "Je parle, avec des erreurs" },
  { value: "unknown_level", label: "Je ne connais pas mon niveau" },
];

/** « Quel est ton objectif principal avec l'anglais ? »
 * TASK 107 : libellés compactés UNE ligne — de vraies options de
 * dropdown (valeur technique inchangée). */
export const OBJECTIFS: OptionProfil[] = [
  { value: "job_interview", label: "Emploi ou entretien" },
  { value: "career_business", label: "Progresser au travail" },
  { value: "travel_abroad", label: "Voyager ou vivre à l'étranger" },
  { value: "clients_colleagues", label: "Communiquer avec des anglophones" },
  { value: "exam_training", label: "Examen ou formation" },
  { value: "daily_confidence", label: "Confiance au quotidien" },
  { value: "other", label: "Autre" },
];

/** Libellé complet d'une valeur de situation ("" si inconnue). */
export function labelSituation(value: string): string {
  return SITUATIONS.find((o) => o.value === value)?.label ?? "";
}

/** Libellé complet d'une valeur d'objectif ("" si inconnue). */
export function labelObjectif(value: string): string {
  return OBJECTIFS.find((o) => o.value === value)?.label ?? "";
}

/** Une valeur de situation est-elle valide (fait partie de la liste) ? */
export function situationValide(value: string): boolean {
  return SITUATIONS.some((o) => o.value === value);
}

/** Une valeur d'objectif est-elle valide (fait partie de la liste) ? */
export function objectifValide(value: string): boolean {
  return OBJECTIFS.some((o) => o.value === value);
}

/**
 * Paramètres UTM d'attribution publicitaire (Task 57 — instruction
 * propriétaire) : utm_source / utm_medium / utm_campaign /
 * utm_content / utm_term, capturés par le script inline du layout à
 * l'arrivée sur N'IMPORTE QUELLE page du site (persistés dans
 * localStorage « mse_utm ») — le formulaire les relève à la
 * soumission pour identifier la campagne et la créative à l'origine
 * de chaque inscription.
 */
export type UtmParams = Partial<
  Record<
    "source" | "medium" | "campaign" | "content" | "term",
    string
  >
>;

const UTM_KEYS = ["source", "medium", "campaign", "content", "term"] as const;
export const UTM_STORAGE_KEY = "mse_utm";

/** Lit les UTM : priorité à l'URL courante, sinon copie persistée. */
export function lireUtm(): UtmParams {
  try {
    const fromUrl: UtmParams = {};
    const sp = new URLSearchParams(window.location.search);
    for (const k of UTM_KEYS) {
      const v = sp.get(`utm_${k}`);
      if (v) fromUrl[k] = v.slice(0, 150);
    }
    if (Object.keys(fromUrl).length > 0) return fromUrl;
    const raw = window.localStorage.getItem(UTM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as UtmParams;
      const clean: UtmParams = {};
      for (const k of UTM_KEYS) {
        const v = parsed[k];
        if (typeof v === "string" && v) clean[k] = v.slice(0, 150);
      }
      return clean;
    }
  } catch {
    /* localStorage indisponible ou JSON invalide — ignoré */
  }
  return {};
}
