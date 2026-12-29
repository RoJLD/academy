// L'entraîneur de tests chronométrés : des questions courtes, une réponse, un temps.

export type SerieId = "calcul" | "probabilites" | "cours" | "python" | "sql";

/** Une question prête à poser. Les textes sont en français ; l'interface existe dans les deux langues. */
export interface Question {
  serie: SerieId;
  /** Le genre de question, clé stable du suivi : « calcul.produit », « cours.qf.stats.inference »… */
  type: string;
  /** Libellé du type, pour les bilans. */
  titre: string;
  /** Compétence du référentiel (content/_competences.json), quand il y en a une. */
  competence?: string;
  enonce: string;
  code?: string;
  reponse: Nombre | Choix;
  explication: string;
  /** Temps visé, en secondes. */
  cible: number;
  /** Leçon à revoir : « cours/leçon ». */
  lecon?: string;
}

export interface Nombre {
  genre: "nombre";
  valeur: number;
  /** Écart admis, en valeur absolue (0 : exact, aux arrondis de la machine près). */
  ecart: number;
  /** La réponse écrite comme on la donnerait : « 1/6 », « 2 496 ». */
  texte: string;
}

export interface Choix {
  genre: "choix";
  options: string[];
  correct: number;
}

export type Issue = "juste" | "faux" | "passee";

/** Une réponse donnée, telle qu'elle est gardée dans le navigateur. Le format est public : voir le README. */
export interface Reponse {
  /** Date ISO. */
  at: string;
  serie: SerieId;
  type: string;
  competence?: string;
  issue: Issue;
  /** Temps passé et temps visé, en millisecondes. */
  ms: number;
  cible: number;
  /** Question tirée au hasard dans tous les domaines, sans l'avoir choisie : elle dit ce qui reste. */
  surprise?: true;
}
