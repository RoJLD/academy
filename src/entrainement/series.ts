import { tx } from "../content/text";
import type { CoursePack, Txt } from "../content/types";
import python from "./banque/python.json";
import sql from "./banque/sql.json";
import { MODELES as CALCUL, questionCalcul, tirerCalcul } from "./calcul";
import { CALCUL_CONFIRME, CALCUL_SENIOR, PROBA_CONFIRME, PROBA_SENIOR } from "./difficiles";
import { melanger, parmi, pese, type Hasard } from "./hasard";
import { courants, difficiles, METIER_IDS, questionMetier, tousLesModeles } from "./metier";
import { MODELES as PROBABILITES, questionProba, tirerProbabilite } from "./probabilites";
import type { Question, SerieId } from "./types";

export type Tirage = (h: Hasard) => Question;
type Competences = { id: string; title: Txt }[];
interface Fiche { type: string; titre: string; code: string; options: string[]; correct: number; explication: string }

export const SERIES: SerieId[] = ["calcul", "probabilites", "cours", "python", "sql", ...METIER_IDS];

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

/** Les questions des quiz : celles des cours de maths d'entretien ou, avec `tous`, de chaque cours. */
export function questionsDeCours(packs: CoursePack[], competences: Competences, tous = false): Tirage[] {
  return packs.filter((p) => tous || COURS.includes(p.manifest.id)).flatMap(({ manifest: m, quizzes }) =>
    m.lessons.filter((l) => l.status === "published").flatMap((l) =>
      (quizzes[l.id]?.questions ?? []).map((q): Tirage => (h) => ({
        serie: "cours", type: typeDeCours(m.id, q.competence),
        titre: tx(competences.find((c) => c.id === q.competence)?.title ?? m.title, "fr"),
        competence: q.competence, enonce: tx(q.prompt, "fr"), explication: tx(q.explanation, "fr"), cible: 45,
        lecon: `${m.id}/${l.id}`, reponse: choix(h, q.options.map((o) => tx(o, "fr")), q.correct),
      }))));
}

/** Le libellé de chaque type, pour relire un historique. */
export function titres(competences: Competences, packs: CoursePack[]): Record<string, string> {
  return Object.fromEntries([
    ...packs.map(({ manifest: m }) => [typeDeCours(m.id), tx(m.title, "fr")]),
    ...[...CALCUL, ...CALCUL_CONFIRME, ...CALCUL_SENIOR, ...PROBABILITES, ...PROBA_CONFIRME, ...PROBA_SENIOR, ...tousLesModeles(), ...python, ...sql.questions].map((x) => [x.type, x.titre]),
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
    cpp: () => questionMetier("cpp", parmi(h, courants("cpp")), h),
    taux: () => questionMetier("taux", parmi(h, courants("taux")), h),
    valorisation: () => questionMetier("valorisation", parmi(h, courants("valorisation")), h),
    risque: () => questionMetier("risque", parmi(h, courants("risque")), h),
    // Jamais proposées contre la montre : leur réponse se juge soi-même.
    perso: () => { throw new Error("les questions de l'élève ont leur propre séance"); },
  };
  return () => sources[parmi(h, series)]();
}

/** Nombre de questions d'une séance surprise. */
export const SURPRISES = 5;

export interface Source { type: string; tirer: Tirage }

/** Tout ce que l'entraîneur peut tirer hors des épreuves, par domaine. */
function sources(cours: Tirage[]): Map<string, Source[]> {
  const parDomaine = new Map<string, Source[]>([
    ["calcul", CALCUL.map((m) => ({ type: m.type, tirer: (x) => questionCalcul(m, x) }))],
    ["probabilites", PROBABILITES.map((m) => ({ type: m.type, tirer: (x) => questionProba(m, x) }))],
    ...METIER_IDS.map((id): [string, Source[]] => [id, courants(id).map((m) => ({ type: m.type, tirer: (x) => questionMetier(id, m, x) }))]),
  ]);
  for (const tirer of [...PYTHON, ...SQL, ...cours]) {
    const { serie, type } = tirer(() => 0), id = serie === "cours" ? type : serie;
    parDomaine.set(id, [...(parDomaine.get(id) ?? []), { type, tirer }]);
  }
  return parDomaine;
}

/** Les tirages de chaque type de question. */
export function parType(cours: Tirage[]): Map<string, Tirage[]> {
  const m = new Map<string, Tirage[]>();
  for (const { type, tirer } of [...sources(cours).values()].flat()) m.set(type, [...(m.get(type) ?? []), tirer]);
  return m;
}

/** Des questions au hasard dans tous les domaines, `cours` portant celles de chaque cours et celles de l'élève. Un domaine ne revient qu'une
 *  fois tous les autres passés, qu'il ait 4 questions ou 50. `poids` fait venir plus tôt les types qui en ont le plus. */
export function surprise(h: Hasard, cours: Tirage[], poids: (type: string) => number = () => 1): () => Question {
  const parDomaine = sources(cours);
  const moyenne = (l: Source[]) => l.reduce((s, x) => s + poids(x.type), 0) / l.length;
  let reste: Source[][] = [];
  return () => {
    if (!reste.length) reste = [...parDomaine.values()];
    const domaine = pese(h, reste, moyenne);
    reste = reste.filter((d) => d !== domaine);
    return pese(h, domaine, (x) => poids(x.type)).tirer(h);
  };
}

/** Une notion suivie : un type de question, son domaine, et la leçon à revoir s'il y en a une. */
export interface Notion {
  type: string;
  titre: string;
  /** « calcul », « python »…, ou l'identifiant du cours. */
  domaine: string;
  lecon?: string;
  /** Posée seulement dans les épreuves des grades. */
  epreuve?: true;
}

/** Les cours qui parlent du même sujet qu'une série de questions tirées au hasard. */
const MEME_SUJET: Record<string, string> = { "calcul-mental": "calcul" };

/** Toutes les notions que l'entraîneur sait mesurer, chacune une fois. */
export function notions(packs: CoursePack[], competences: Competences): Notion[] {
  const tirees = (domaine: string, cours: string, l: { type: string; titre: string; lecon: string }[], epreuve?: true): Notion[] =>
    l.map((m) => ({ type: m.type, titre: m.titre, domaine, lecon: `${cours}/${m.lecon}`, ...(epreuve ? { epreuve } : {}) }));
  const posees = [...PYTHON, ...SQL, ...questionsDeCours(packs, competences, true)].map((t): Notion => {
    const { type, titre, serie, lecon } = t(() => 0), cours = lecon?.split("/")[0] ?? "";
    return { type, titre, domaine: serie === "cours" ? MEME_SUJET[cours] ?? cours : serie, lecon };
  });
  const toutes = [
    ...tirees("calcul", "calcul-mental", CALCUL), ...tirees("calcul", "calcul-mental", [...CALCUL_CONFIRME, ...CALCUL_SENIOR], true),
    ...tirees("probabilites", "probabilites", PROBABILITES), ...tirees("probabilites", "probabilites", [...PROBA_CONFIRME, ...PROBA_SENIOR], true),
    ...METIER_IDS.flatMap((id) => [
      ...courants(id).map((m): Notion => ({ type: m.type, titre: m.titre, domaine: id, lecon: m.lecon })),
      ...difficiles(id).map((m): Notion => ({ type: m.type, titre: m.titre, domaine: id, lecon: m.lecon, epreuve: true })),
    ]),
    ...posees,
  ];
  return [...new Map([...toutes].reverse().map((n) => [n.type, n])).values()].reverse();
}
