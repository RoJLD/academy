// L'entraîneur de tests chronométrés : des questions courtes, une réponse, un temps.

/** Les expertises du quant développeur, dont les questions sont tirées sans fin (metier.ts). */
export type MetierId = "cpp" | "taux" | "valorisation" | "risque";
export type SerieId = "calcul" | "probabilites" | "cours" | "python" | "sql" | "perso" | MetierId;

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
  reponse: Nombre | Choix | Libre;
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
  /** La réponse est demandée en % : « 1,3 » et « 1,3 % » disent la même chose. */
  pourcent?: true;
}

export interface Choix {
  genre: "choix";
  options: string[];
  correct: number;
}

/** Une question ouverte : on répond à voix haute, on lit la réponse, puis on dit soi-même si on la savait. */
export interface Libre { genre: "libre"; texte: string }

/** 1 apprenti, 2 junior, 3 confirmé, 4 senior. */
export type Palier = 1 | 2 | 3 | 4;
export type ExpertiseId = "calcul" | "probabilites" | MetierId;

/** Une épreuve passée, réussie ou non. Gardée à part des réponses : un grade acquis ne s'efface pas avec les anciennes. */
export interface Epreuve { at: string; expertise: ExpertiseId; palier: Palier; justes: number; total: number }

export type Issue ="juste" | "faux" | "passee";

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
  /** Séance sur une notion : la méthode suivie. */
  methode?: Methode;
}

/** Un exemple corrigé puis des questions, des questions seules, ou des questions mêlées à d'autres notions. */
export type Methode = "exemple" | "questions" | "melange";
