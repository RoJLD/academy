import { tx } from "../content/text";
import type { CoursePack, Txt } from "../content/types";
import python from "./banque/python.json";
import sql from "./banque/sql.json";
import { MODELES as CALCUL, tirerCalcul } from "./calcul";
import { melanger, parmi, type Hasard } from "./hasard";
import { MODELES as PROBABILITES, tirerProbabilite } from "./probabilites";
import type { Question, SerieId } from "./types";

export type Tirage = (h: Hasard) => Question;
type Competences = { id: string; title: Txt }[];
interface Fiche { type: string; titre: string; code: string; options: string[]; correct: number; explication: string }

export const SERIES: SerieId[] = ["calcul", "probabilites", "cours", "python", "sql"];

/** Les cours dont les quiz nourrissent la série « cours » : ce qu'un test de maths d'entretien demande. */
export const COURS = ["probabilites", "statistiques", "algebre-lineaire", "processus-stochastiques"];

/** Mélange les options : on ne doit pas retenir une place. */
function choix(h: Hasard, options: string[], correct: number): Question["reponse"] {
  const ordre = melanger(h, options.map((_, i) => i));
  return { genre: "choix", options: ordre.map((i) => options[i]), correct: ordre.indexOf(correct) };
}

const poser = (serie: SerieId, competence: string, enonce: string, cible: number, avant = "") => (f: Fiche): Tirage => (h) => ({
  serie, competence, type: f.type, titre: f.titre, enonce, code: avant + f.code, cible,
  reponse: choix(h, f.options, f.correct), explication: f.explication,
});

const PYTHON = python.map(poser("python", "qf.prog.python-langage", "Que montre ce programme ?", 40));
const SQL = sql.questions.map(poser("sql", "qf.prog.sql", "Que renvoie cette requête ?", 45, `${sql.tables}\n\n`));

const typeDeCours = (cours: string, competence?: string) => `cours.${competence ?? cours}`;

export function questionsDeCours(packs: CoursePack[], competences: Competences): Tirage[] {
  return packs.filter((p) => COURS.includes(p.manifest.id)).flatMap(({ manifest: m, quizzes }) =>
    m.lessons.filter((l) => l.status === "published").flatMap((l) =>
      (quizzes[l.id]?.questions ?? []).map((q): Tirage => (h) => ({
        serie: "cours", type: typeDeCours(m.id, q.competence),
        titre: tx(competences.find((c) => c.id === q.competence)?.title ?? m.title, "fr"),
        competence: q.competence, enonce: tx(q.prompt, "fr"), explication: tx(q.explanation, "fr"), cible: 45,
        lecon: `${m.id}/${l.id}`, reponse: choix(h, q.options.map((o) => tx(o, "fr")), q.correct),
      }))));
}

/** Le libellé de chaque type, pour relire un historique. */
export function titres(competences: Competences): Record<string, string> {
  return Object.fromEntries([
    ...[...CALCUL, ...PROBABILITES, ...python, ...sql.questions].map((x) => [x.type, x.titre]),
    ...competences.map((c) => [typeDeCours("", c.id), tx(c.title, "fr")]),
  ]);
}

/** Une banque finie est battue comme un jeu de cartes, puis rebattue : pas de répétition avant d'avoir tout vu. */
function paquet(h: Hasard, banque: Tirage[]): () => Question {
  let reste: Tirage[] = [];
  return () => {
    if (!reste.length) reste = melanger(h, banque);
    return reste.pop()!(h);
  };
}

/** Une suite de questions sans fin, tirées au hasard entre les séries choisies. */
export function suite(series: SerieId[], h: Hasard, cours: Tirage[]): () => Question {
  const sources: Record<SerieId, () => Question> = {
    calcul: () => tirerCalcul(h),
    probabilites: () => tirerProbabilite(h),
    cours: paquet(h, cours),
    python: paquet(h, PYTHON),
    sql: paquet(h, SQL),
  };
  return () => sources[parmi(h, series)]();
}
