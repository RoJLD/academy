import { MODELES as CALCUL, questionCalcul, type ModeleCalcul } from "./calcul";
import { CALCUL_CONFIRME, CALCUL_SENIOR, PROBA_CONFIRME, PROBA_SENIOR } from "./difficiles";
import { melanger, type Hasard } from "./hasard";
import { METIER, questionMetier } from "./metier";
import { MODELES as PROBA, questionProba, type ModeleProba } from "./probabilites";
import type { Epreuve, ExpertiseId, MetierId, Palier, Question } from "./types";

export const PALIERS: Palier[] = [1, 2, 3, 4];

/** Une épreuve : 20 questions, 16 justes, deux fois le temps visé. Un grade : deux réussites, deux jours différents. */
export const QUESTIONS = 20, SEUIL = 16, JOURS = 2, AISANCE = 2;

const garder = <T extends { type: string }>(modeles: T[], ...types: string[]) => modeles.filter((m) => types.includes(m.type));
const calcul = (l: ModeleCalcul[]) => l.map((m) => ({ cible: m.cible, tirer: (h: Hasard) => questionCalcul(m, h) }));
const proba = (l: ModeleProba[]) => l.map((m) => ({ cible: m.cible, tirer: (h: Hasard) => questionProba(m, h) }));

const metier = (id: MetierId) => {
  const p = (n: Palier) => METIER[id].paliers[n].map((m) => ({ cible: m.cible, tirer: (h: Hasard) => questionMetier(id, m, h) }));
  return { 1: p(1), 2: p(2), 3: p(3), 4: p(4) };
};

/** Les questions de chaque palier, sans fin : un domaine dont on finirait par retenir les réponses n'a pas d'épreuve. */
const EPREUVES: Record<ExpertiseId, Record<Palier, { cible: number; tirer: (h: Hasard) => Question }[]>> = {
  calcul: {
    1: calcul(garder(CALCUL, "calcul.addition", "calcul.division", "calcul.pourcentage", "calcul.fraction")),
    2: calcul(garder(CALCUL, "calcul.produit", "calcul.carre", "calcul.racine")),
    3: calcul(CALCUL_CONFIRME),
    4: calcul(CALCUL_SENIOR),
  },
  probabilites: {
    1: proba(garder(PROBA, "proba.des", "proba.binomiale", "proba.sans-remise", "proba.variance")),
    2: proba(garder(PROBA, "proba.au-moins-un", "proba.esperance", "proba.bayes", "proba.attente", "proba.ruine")),
    3: proba(PROBA_CONFIRME),
    4: proba(PROBA_SENIOR),
  },
  cpp: metier("cpp"),
  taux: metier("taux"),
  valorisation: metier("valorisation"),
  risque: metier("risque"),
};

export const EXPERTISES = Object.keys(EPREUVES) as ExpertiseId[];

/** Les vingt questions d'une épreuve, chaque type revenant aussi souvent que les autres, et le temps donné en ms. */
export function preparer(expertise: ExpertiseId, palier: Palier, h: Hasard): { questions: Question[]; duree: number } {
  const modeles = EPREUVES[expertise][palier];
  const ordre = melanger(h, Array.from({ length: QUESTIONS }, (_, i) => modeles[i % modeles.length]));
  return { questions: ordre.map((m) => m.tirer(h)), duree: ordre.reduce((s, m) => s + m.cible, 0) * AISANCE * 1000 };
}

/** Le temps donné pour une épreuve, en minutes, à annoncer avant de commencer. */
export function minutes(expertise: ExpertiseId, palier: Palier): number {
  const modeles = EPREUVES[expertise][palier];
  return Math.round((modeles.reduce((s, m) => s + m.cible, 0) / modeles.length) * QUESTIONS * AISANCE / 60);
}

/** Le jour, à l'heure de l'appareil : une épreuve à 23 h et une à 1 h comptent pour deux jours. */
const jour = (at: string) => { const d = new Date(at); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };

/** Nombre de jours où ce palier, ou un plus haut, a été réussi. */
export const joursReussis = (epreuves: Epreuve[], expertise: ExpertiseId, palier: Palier): number =>
  new Set(epreuves.filter((e) => e.expertise === expertise && e.palier >= palier && e.justes >= SEUIL).map((e) => jour(e.at))).size;

/** Le grade acquis, 0 s'il n'y en a pas. Il ne dépend que des réussites : ni le temps ni un échec ne le font baisser. */
export const grade = (epreuves: Epreuve[], expertise: ExpertiseId): Palier | 0 =>
  [...PALIERS].reverse().find((p) => joursReussis(epreuves, expertise, p) >= JOURS) ?? 0;

/** Un métier et ses compétences indispensables ; `expertise` manque tant qu'aucune épreuve ne la mesure. */
export interface Metier { id: string; titre: { fr: string; en: string }; indispensables: { titre: { fr: string; en: string }; expertise?: ExpertiseId }[] }

export const METIERS: Metier[] = [{
  id: "quant-dev",
  titre: { fr: "Quant développeur, pricing et risque", en: "Quant developer, pricing and risk" },
  indispensables: [
    { titre: { fr: "Probabilités", en: "Probability" }, expertise: "probabilites" },
    { titre: { fr: "C++", en: "C++" }, expertise: "cpp" },
    { titre: { fr: "Produits de taux", en: "Rates products" }, expertise: "taux" },
    { titre: { fr: "Modèles de valorisation", en: "Pricing models" }, expertise: "valorisation" },
    { titre: { fr: "Mesure du risque", en: "Risk measurement" }, expertise: "risque" },
  ],
}];

/** Le grade d'un métier est celui de sa compétence indispensable la plus faible ; `null` tant que l'une n'a pas d'épreuve. */
export function gradeMetier(epreuves: Epreuve[], metier: Metier): Palier | 0 | null {
  const grades = metier.indispensables.map((i) => (i.expertise ? grade(epreuves, i.expertise) : null));
  return grades.includes(null) ? null : (Math.min(...(grades as number[])) as Palier | 0);
}
