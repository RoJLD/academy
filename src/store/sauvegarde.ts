import { GARDEES } from "../entrainement/seance";
import type { Epreuve, Reponse } from "../entrainement/types";
import { of, type CourseProgress, type Progress, type StoredQuizResult } from "./progress";

export const FORMAT = "academy.sauvegarde/v1";
/** Le fichier de la page d'entraînement : les réponses et les épreuves, sans les leçons. */
const FORMAT_REPONSES = "academy.reponses/v1";

/** Tout ce que le navigateur retient d'un élève, sauf la langue et le thème. */
export interface Donnees { progression: Progress; reponses: Reponse[]; epreuves: Epreuve[] }

type Objet = Record<string, unknown>;
const estObjet = (v: unknown): v is Objet => typeof v === "object" && v !== null && !Array.isArray(v);
const objet = (v: unknown): Objet => (estObjet(v) ? v : {});
const liste = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const textes = (v: unknown) => liste(v).filter((x): x is string => typeof x === "string");
const nombre = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const compte = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0;
const date = (v: unknown): v is string => typeof v === "string" && !Number.isNaN(Date.parse(v));

const estReponse = (v: unknown): v is Reponse => estObjet(v) && date(v.at) && typeof v.serie === "string" && typeof v.type === "string"
  && ["juste", "faux", "passee"].includes(v.issue as string) && nombre(v.ms) && nombre(v.cible);
const estEpreuve = (v: unknown): v is Epreuve => estObjet(v) && date(v.at) && typeof v.expertise === "string"
  && [1, 2, 3, 4].includes(v.palier as number) && compte(v.justes) && compte(v.total);
const estQuiz = (v: unknown): v is StoredQuizResult => estObjet(v) && compte(v.bestCorrect) && compte(v.total) && date(v.at)
  && estObjet(v.byLevel) && Array.isArray(v.missedConcepts);

function lireCours(v: unknown): CourseProgress {
  const c = objet(v);
  return {
    completed: textes(c.completed),
    bookmarked: textes(c.bookmarked),
    quizResults: Object.fromEntries(Object.entries(objet(c.quizResults)).filter((e): e is [string, StoredQuizResult] => estQuiz(e[1]))),
    cardsSeen: Object.fromEntries(Object.entries(objet(c.cardsSeen)).map(([l, vues]) => [l, liste(vues).filter(compte)])),
  };
}

export const ecrire = (d: Donnees, at: string): string => JSON.stringify({ format: FORMAT, at, ...d }, null, 1);

/** Lit un fichier choisi par l'élève. `null` si ce n'en est pas un d'Academy ; une entrée abîmée est laissée de côté. */
export function lire(texte: string): Donnees | null {
  let brut: unknown;
  try { brut = JSON.parse(texte); } catch { return null; }
  if (!estObjet(brut) || (brut.format !== FORMAT && brut.format !== FORMAT_REPONSES)) return null;
  return {
    progression: Object.fromEntries(Object.entries(objet(brut.progression)).map(([id, c]) => [id, lireCours(c)])),
    reponses: liste(brut.reponses).filter(estReponse),
    epreuves: liste(brut.epreuves).filter(estEpreuve),
  };
}

const union = <T,>(a: T[], b: T[]): T[] => [...new Set([...a, ...b])];

/** Les deux listes réunies dans l'ordre des dates, sans doublon. */
function reunir<T extends { at: string }>(a: T[], b: T[], cle: (x: T) => string): T[] {
  return [...new Map([...b, ...a].map((x) => [`${x.at} ${cle(x)}`, x])).values()].sort((x, y) => Date.parse(x.at) - Date.parse(y.at));
}

/** Ajoute une sauvegarde à ce qui est déjà là. Rien ne se perd : le meilleur quiz gagne, le reste se réunit. */
export function fusionner(ici: Donnees, recu: Donnees): Donnees {
  const progression = { ...ici.progression };
  for (const [id, r] of Object.entries(recu.progression)) {
    const c = of(ici.progression, id);
    const quizResults = { ...c.quizResults };
    for (const [l, q] of Object.entries(r.quizResults)) if (!quizResults[l] || q.bestCorrect > quizResults[l].bestCorrect) quizResults[l] = q;
    const cardsSeen = { ...c.cardsSeen };
    for (const [l, vues] of Object.entries(r.cardsSeen)) cardsSeen[l] = union(cardsSeen[l] ?? [], vues);
    progression[id] = { completed: union(c.completed, r.completed), bookmarked: union(c.bookmarked, r.bookmarked), quizResults, cardsSeen };
  }
  return {
    progression,
    reponses: reunir(ici.reponses, recu.reponses, (r) => r.type).slice(-GARDEES),
    epreuves: reunir(ici.epreuves, recu.epreuves, (e) => e.expertise),
  };
}
