import type { Notion, Tirage } from "./series";
import type { Question } from "./types";

/** Les questions que l'élève apporte lui-même, par exemple celles d'un vrai entretien. Elles viennent d'un fichier
 *  choisi sur son appareil et restent dans son navigateur : le site n'en contient ni n'en envoie aucune. */
export const FORMAT_QUESTIONS = "academy.questions/v1";

export interface QuestionPerso {
  /** Clé stable du suivi : la même question rechargée garde sa fraîcheur. */
  id: string;
  question: string;
  reponse: string;
  theme?: string;
}

/** Au-delà, le fichier n'est pas une liste de révision, et le stockage du navigateur est petit. */
export const QUESTIONS_MAX = 300;
const LONGUEUR_MAX = 4000;

const texte = (v: unknown): string => (typeof v === "string" ? v.trim().slice(0, LONGUEUR_MAX) : "");

/** Lit un fichier de questions. `null` si ce n'en est pas un ; une entrée sans question ou sans réponse est laissée de côté. */
export function lireQuestions(contenu: string): QuestionPerso[] | null {
  let brut: unknown;
  try { brut = JSON.parse(contenu.replace(/^\uFEFF/, "")); } catch { return null; }
  if (typeof brut !== "object" || brut === null) return null;
  const { format, questions } = brut as Record<string, unknown>;
  if (format !== FORMAT_QUESTIONS || !Array.isArray(questions)) return null;
  const lues = questions.flatMap((q: unknown): QuestionPerso[] => {
    const o = (typeof q === "object" && q !== null ? q : {}) as Record<string, unknown>;
    const id = texte(o.id), question = texte(o.question), reponse = texte(o.reponse), theme = texte(o.theme);
    return id && question && reponse ? [{ id, question, reponse, ...(theme ? { theme } : {}) }] : [];
  });
  return reunirQuestions([], lues);
}

/** Ajoute des questions à celles déjà là. À identifiant égal, la nouvelle version remplace l'ancienne. */
export const reunirQuestions = (ici: QuestionPerso[], recues: QuestionPerso[]): QuestionPerso[] =>
  [...new Map([...ici, ...recues].map((q) => [q.id, q])).values()].slice(-QUESTIONS_MAX);

const typeDe = (q: QuestionPerso) => `perso.${q.id}`;
const titreDe = (q: QuestionPerso) => (q.question.length > 80 ? `${q.question.slice(0, 79)}…` : q.question);

export const questionPerso = (q: QuestionPerso): Question => ({
  serie: "perso", type: typeDe(q), titre: titreDe(q), enonce: q.question, explication: "", cible: 120,
  reponse: { genre: "libre", texte: q.reponse },
});

export const tiragesPerso = (l: QuestionPerso[]): Tirage[] => l.map((q) => () => questionPerso(q));

/** Les mêmes, pour la fraîcheur : une notion par question. */
export const notionsPerso = (l: QuestionPerso[]): Notion[] => l.map((q) => ({ type: typeDe(q), titre: titreDe(q), domaine: "perso" }));

/** Leurs libellés dans l'historique. */
export const titresPerso = (l: QuestionPerso[]): Record<string, string> => Object.fromEntries(l.map((q) => [typeDe(q), titreDe(q)]));

/** Une séance : celles jamais posées d'abord, puis les moins fraîches. */
export const seancePerso = (l: QuestionPerso[], poids: (type: string) => number, nombre: number): Question[] =>
  l.map(questionPerso).sort((a, b) => poids(b.type) - poids(a.type)).slice(0, nombre);
