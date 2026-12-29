import { entier, parmi, type Hasard } from "./hasard";
import { ecrire, fraction } from "./nombres";
import type { Question } from "./types";

/** `num/den` est exact ; `approche` : une fraction lourde, demandée à 0,01 près. */
type Corps = Pick<Question, "enonce" | "explication"> & { num: number; den: number; approche?: boolean };
export interface ModeleProba { type: string; titre: string; competence: string; cible: number; lecon: string; tirer: (h: Hasard) => Corps }

const LOIS = "qf.proba.lois-esperance", COND = "qf.proba.conditionnelle", ETATS = "qf.proba.etats-markov";

export function combinaisons(n: number, k: number): number {
  let c = 1;
  for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i;
  return Math.round(c);
}

export const MODELES: ModeleProba[] = [
  { type: "proba.des", titre: "Somme de deux dés", competence: COND, cible: 30, lecon: "compter-et-conditionner", tirer: (h) => {
    const s = entier(h, 3, 11), cas = 6 - Math.abs(s - 7);
    return { enonce: `On lance deux dés équilibrés. Probabilité que la somme fasse ${s} ?`, num: cas, den: 36,
             explication: `${cas} couples sur 36 donnent ${s}.` };
  } },
  { type: "proba.au-moins-un", titre: "Au moins un succès", competence: COND, cible: 60, lecon: "compter-et-conditionner", tirer: (h) => {
    const k = entier(h, 2, 4);
    return { enonce: `On lance un dé ${k} fois. Probabilité d'obtenir au moins un six, à 0,01 près ?`, num: 6 ** k - 5 ** k, den: 6 ** k,
             approche: true, explication: `Passer par le contraire : 1 − (5/6)^${k}.` };
  } },
  { type: "proba.binomiale", titre: "Loi binomiale", competence: LOIS, cible: 45, lecon: "compter-et-conditionner", tirer: (h) => {
    const m = entier(h, 3, 6), k = entier(h, 1, m - 1), c = combinaisons(m, k);
    return { enonce: `On lance ${m} pièces équilibrées. Probabilité d'obtenir exactement ${k} pile ?`, num: c, den: 2 ** m,
             explication: `${c} façons de placer les pile, sur 2^${m} = ${2 ** m} issues.` };
  } },
  { type: "proba.sans-remise", titre: "Tirages sans remise", competence: COND, cible: 45, lecon: "compter-et-conditionner", tirer: (h) => {
    const r = entier(h, 2, 6), b = entier(h, 2, 6), t = r + b;
    return { enonce: `Une urne contient ${r} boules rouges et ${b} bleues. On en tire deux sans remise. Probabilité que les deux soient rouges ?`,
             num: r * (r - 1), den: t * (t - 1), explication: `${r}/${t} × ${r - 1}/${t - 1}.` };
  } },
  { type: "proba.bayes", titre: "Formule de Bayes", competence: COND, cible: 90, lecon: "bayes", tirer: (h) => {
    const t = parmi(h, [4, 5, 10]), a = entier(h, 1, t - 1);
    let b = entier(h, 1, t - 1);
    while (b === a) b = entier(h, 1, t - 1);
    return { enonce: `L'urne A contient ${a} boules rouges sur ${t}, l'urne B en contient ${b} sur ${t}. On choisit une urne au hasard et on tire une boule : elle est rouge. Probabilité que ce soit l'urne A ?`,
             num: a, den: a + b, explication: `Urnes équiprobables et de même taille : A pèse ${a}/(${a} + ${b}).` };
  } },
  { type: "proba.esperance", titre: "Espérance d'un jeu", competence: LOIS, cible: 45, lecon: "esperance", tirer: (h) => {
    const k = entier(h, 2, 5), faces = [2, 3, 4, 5, 6].filter((f) => f >= k), s = faces.reduce((x, y) => x + y, 0);
    return { enonce: `On lance un dé : on gagne sa valeur en euros si elle est au moins ${k}, rien sinon. Gain moyen ?`, num: s, den: 6,
             explication: `(${faces.join(" + ")})/6 = ${s}/6.` };
  } },
  { type: "proba.variance", titre: "Variance d'une combinaison", competence: LOIS, cible: 45, lecon: "esperance", tirer: (h) => {
    const a = entier(h, 2, 5), b = entier(h, 2, 4), x = entier(h, 1, 5), y = entier(h, 1, 5);
    return { enonce: `X et Y sont indépendantes, Var(X) = ${x} et Var(Y) = ${y}. Var(${a}X − ${b}Y) = ?`, num: a * a * x + b * b * y, den: 1,
             explication: `Les coefficients se mettent au carré et le signe disparaît : ${a * a} × ${x} + ${b * b} × ${y}.` };
  } },
  { type: "proba.attente", titre: "Temps d'attente", competence: ETATS, cible: 30, lecon: "raisonner-par-etats", tirer: (h) => {
    const k = entier(h, 1, 5);
    return { enonce: `On lance un dé jusqu'à obtenir ${k === 1 ? "un six" : `l'une de ${k} faces choisies d'avance`}. Nombre moyen de lancers ?`,
             num: 6, den: k, explication: `Un succès de probabilité ${fraction(k, 6)} s'attend ${fraction(6, k)} lancers en moyenne.` };
  } },
  { type: "proba.ruine", titre: "Marche entre deux bornes", competence: ETATS, cible: 45, lecon: "raisonner-par-etats", tirer: (h) => {
    const n = entier(h, 4, 12), k = entier(h, 1, n - 1);
    return { enonce: `Une marche symétrique part de ${k}, à pas de 1, et s'arrête en 0 ou en ${n}. Probabilité de finir en ${n} ?`, num: k, den: n,
             explication: `L'espérance ne bouge pas : ${k} = ${n} × p.` };
  } },
];

export const tirerProbabilite = (h: Hasard): Question => questionProba(parmi(h, MODELES), h);

export function questionProba(m: ModeleProba, h: Hasard): Question {
  const { enonce, explication, num, den, approche } = m.tirer(h);
  const valeur = num / den, entiere = Number.isInteger(valeur);
  const texte = entiere ? ecrire(valeur) : `${fraction(num, den)} ≈ ${ecrire(valeur, 3)}`;
  return { serie: "probabilites", type: m.type, titre: m.titre, competence: m.competence, cible: m.cible, lecon: `probabilites/${m.lecon}`,
           enonce, explication,
           // Une fraction se tape telle quelle ; en décimal, un arrondi au centième suffit.
           reponse: { genre: "nombre", valeur, ecart: entiere ? 0 : approche ? 0.0101 : 0.00501, texte } };
}
