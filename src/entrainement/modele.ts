import type { Hasard } from "./hasard";
import { ecrire } from "./nombres";
import type { Palier, Question, SerieId } from "./types";

/** Ce qu'un modèle tire : un énoncé, sa réponse chiffrée et l'écart admis. */
export interface Tiree {
  enonce: string;
  code?: string;
  valeur: number;
  ecart?: number;
  texte?: string;
  pourcent?: true;
  explication: string;
}

/** Un modèle de question d'une expertise de métier ; `lecon` est donnée en entier, « cours/leçon ». */
export interface Modele { type: string; titre: string; cible: number; lecon?: string; tirer: (h: Hasard) => Tiree }

/** Les paliers 1 et 2 servent aussi à l'entraînement courant ; les 3 et 4 ne sortent que dans les épreuves. */
export type Paliers = Record<Palier, Modele[]>;

export function questionDe(m: Modele, serie: SerieId, competence: string, h: Hasard): Question {
  const { enonce, code, explication, valeur, ecart = 0, texte = ecrire(valeur), pourcent } = m.tirer(h);
  return { serie, type: m.type, titre: m.titre, competence, enonce, code, explication, cible: m.cible, lecon: m.lecon,
           reponse: { genre: "nombre", valeur, ecart, texte, pourcent } };
}

/** Une réponse approchée : l'écart annoncé dans l'énoncé, avec un cheveu de plus pour les arrondis. */
export const environ = (valeur: number, ecart: number, decimales: number, unite = ""): Pick<Tiree, "valeur" | "ecart" | "texte"> =>
  ({ valeur, ecart: ecart * 1.01, texte: `≈ ${ecrire(valeur, decimales)}${unite}` });

/** La même, demandée en %. */
export const environPourcent = (valeur: number, ecart: number, decimales: number): Pick<Tiree, "valeur" | "ecart" | "texte" | "pourcent"> =>
  ({ ...environ(valeur, ecart, decimales, " %"), pourcent: true });
