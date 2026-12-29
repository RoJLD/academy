// Les questions des paliers « confirmé » et « senior » : plus longues que celles de l'entraînement courant.
import type { ModeleCalcul } from "./calcul";
import { entier, parmi } from "./hasard";
import { ecrire as n, fraction } from "./nombres";
import type { ModeleProba } from "./probabilites";

const ETATS = "qf.proba.etats-markov", LOIS = "qf.proba.lois-esperance", COND = "qf.proba.conditionnelle";

export const CALCUL_CONFIRME: ModeleCalcul[] = [
  { type: "calcul.produit-long", titre: "Produits à trois chiffres", cible: 45, lecon: "produits-et-carres", tirer: (h) => {
    const a = entier(h, 112, 989), b = entier(h, 12, 98), d = Math.round(b / 10) * 10, e = b - d;
    return { enonce: `${a} × ${b} = ?`, valeur: a * b,
             explication: e === 0 ? `${a} × ${d / 10}, puis un zéro : ${n(a * b)}.`
               : `${a} × ${d} ${e > 0 ? "+" : "−"} ${a} × ${Math.abs(e)} = ${n(a * d)} ${e > 0 ? "+" : "−"} ${n(a * Math.abs(e))} = ${n(a * b)}.` };
  } },
  { type: "calcul.hausse-baisse", titre: "Hausses et baisses enchaînées", cible: 30, lecon: "fractions-et-pourcentages", tirer: (h) => {
    const a = entier(h, 1, 10) * 5, b = entier(h, 1, 10) * 5, haut = 10 * (100 + a), fin = (haut * (100 - b)) / 100;
    return { enonce: `1 000 € montent de ${a} %, puis baissent de ${b} %. Combien reste-t-il ?`, valeur: fin,
             explication: `${n(haut)} € après la hausse, moins ${b} % de ${n(haut)} : ${n(fin)} €. Les deux pourcentages ne se soustraient pas.` };
  } },
  { type: "calcul.avant-baisse", titre: "Retrouver un prix de départ", cible: 30, lecon: "fractions-et-pourcentages", tirer: (h) => {
    const p = parmi(h, [10, 20, 25, 30, 40, 60, 75]), avant = entier(h, 3, 45) * 20, apres = (avant * (100 - p)) / 100;
    return { enonce: `Après une baisse de ${p} %, un prix vaut ${n(apres)} €. Quel était-il avant ?`, valeur: avant,
             explication: `On divise par ${n(1 - p / 100)} : ${n(avant)} €.` };
  } },
  { type: "calcul.grande-racine", titre: "Grandes racines", cible: 30, lecon: "approximations", tirer: (h) => {
    let x = entier(h, 1010, 9890);
    while (Number.isInteger(Math.sqrt(x))) x = entier(h, 1010, 9890);
    const r = Math.round(Math.sqrt(x)), e = x - r * r;
    return { enonce: `√${x}, à 0,2 près ?`, valeur: Math.sqrt(x), ecart: 0.201, texte: `≈ ${n(Math.sqrt(x), 2)}`,
             explication: `${r}² = ${n(r * r)}, puis on corrige de ${n(e)}/(2 × ${r}) : environ ${n(r + e / (2 * r), 2)}.` };
  } },
];

/** Prix d'un call à la monnaie, taux nul, pour 100 de sous-jacent : 100 × (2N(d/2) − 1), avec d = σ√T. */
export function callMonnaie(d: number): number {
  const z = d / (2 * Math.SQRT2);
  return (200 / Math.sqrt(Math.PI)) * (z - z ** 3 / 3 + z ** 5 / 10 - z ** 7 / 42);
}

export const CALCUL_SENIOR: ModeleCalcul[] = [
  { type: "calcul.volatilite", titre: "Volatilité sur une autre durée", cible: 40, lecon: "approximations", tirer: (h) => {
    const v = entier(h, 8, 60), j = parmi(h, [1, 5, 10, 21, 63]), x = v * Math.sqrt(j / 252);
    return { enonce: `La volatilité annuelle est de ${v} %. Quelle est-elle sur ${j} jour${j > 1 ? "s" : ""} de bourse, en %, à 0,2 près ? (252 jours par an)`,
             valeur: x, ecart: 0.201, pourcent: true, texte: `≈ ${n(x, 2)} %`,
             explication: `Elle suit la racine du temps : ${v} × √(${j}/252) ≈ ${n(x, 2)} %. √252 vaut environ 16.` };
  } },
  { type: "calcul.exponentielle", titre: "Exponentielles", cible: 30, lecon: "approximations", tirer: (h) => {
    const x = entier(h, 3, 40) / 100;
    return { enonce: `e^${n(x)}, à 0,01 près ?`, valeur: Math.exp(x), ecart: 0.0101, texte: `≈ ${n(Math.exp(x), 3)}`,
             explication: `1 + x + x²/2 donne ${n(1 + x + (x * x) / 2, 3)} ; la valeur est ${n(Math.exp(x), 3)}.` };
  } },
  { type: "calcul.logarithme", titre: "Logarithmes", cible: 30, lecon: "approximations", tirer: (h) => {
    const x = entier(h, 3, 40) / 100;
    return { enonce: `ln(${n(1 + x)}), à 0,01 près ?`, valeur: Math.log(1 + x), ecart: 0.0101, texte: `≈ ${n(Math.log(1 + x), 3)}`,
             explication: `x − x²/2 + x³/3 donne ${n(x - (x * x) / 2 + x ** 3 / 3, 3)} ; la valeur est ${n(Math.log(1 + x), 3)}.` };
  } },
  { type: "calcul.doublement", titre: "Temps de doublement", cible: 25, lecon: "approximations", tirer: (h) => {
    const r = entier(h, 2, 12), x = Math.log(2) / Math.log(1 + r / 100);
    return { enonce: `À ${r} % par an, intérêts composés, en combien d'années un capital double-t-il, à 0,5 an près ?`, valeur: x, ecart: 0.501,
             texte: `≈ ${n(x, 1)}`, explication: `ln 2 / ln(${n(1 + r / 100)}) ≈ ${n(x, 1)}. De tête, 70/${r} ≈ ${n(70 / r, 1)}.` };
  } },
  { type: "calcul.call-monnaie", titre: "Call à la monnaie, de tête", cible: 45, lecon: "approximations", tirer: (h) => {
    const v = entier(h, 10, 40), m = parmi(h, [1, 3, 6, 12]), d = (v / 100) * Math.sqrt(m / 12), x = callMonnaie(d);
    return { enonce: `Call à la monnaie : sous-jacent 100, volatilité ${v} %, échéance ${m} mois, taux nul. Prix à 0,3 près ?`, valeur: x, ecart: 0.301,
             texte: `≈ ${n(x, 2)}`, explication: `0,4 × S × σ × √T = 0,4 × 100 × ${n(v / 100)} × √(${m}/12) ≈ ${n(40 * d, 2)}.` };
  } },
];

export const PROBA_CONFIRME: ModeleProba[] = [
  { type: "proba.deux-de-suite", titre: "Deux succès de suite", competence: ETATS, cible: 120, lecon: "raisonner-par-etats", tirer: (h) => {
    const k = entier(h, 2, 6);
    return { enonce: `Chaque essai réussit avec une probabilité 1/${k}. Nombre moyen d'essais pour obtenir deux succès de suite ?`, num: k * k + k, den: 1,
             explication: `Par états, E = (1 + p)/p² avec p = 1/${k}, soit ${k}² + ${k}.` };
  } },
  { type: "proba.collection", titre: "Collection complète", competence: LOIS, cible: 90, lecon: "esperance", tirer: (h) => {
    const m = entier(h, 3, 6);
    let num = 0, den = 1;
    for (let i = 1; i <= m; i++) { num = num * i + den; den *= i; }
    return { enonce: `Un paquet contient l'une de ${m} images, au hasard. Nombre moyen de paquets pour avoir les ${m}, à 0,01 près ?`, num: m * num, den, approche: true,
             explication: `${m} × (${Array.from({ length: m }, (_, i) => (i ? `1/${i + 1}` : "1")).join(" + ")}).` };
  } },
  { type: "proba.depistage", titre: "Test de dépistage", competence: COND, cible: 90, lecon: "bayes", tirer: (h) => {
    const p = parmi(h, [1, 2, 5, 10]), s = parmi(h, [80, 90, 95, 99]), f = parmi(h, [1, 2, 5, 10]);
    return { enonce: `${p} % des gens sont malades. Le test détecte ${s} % des malades et se trompe sur ${f} % des autres. Il est positif : probabilité d'être malade, à 0,01 près ?`,
             num: p * s, den: p * s + (100 - p) * f, approche: true, explication: `${p} × ${s} / (${p} × ${s} + ${100 - p} × ${f}).` };
  } },
  { type: "proba.maximum", titre: "Maximum de deux dés", competence: LOIS, cible: 120, lecon: "esperance", tirer: (h) => {
    const f = parmi(h, [3, 4, 5, 6, 8, 10]);
    return { enonce: `On lance deux dés à ${f} faces, numérotées de 1 à ${f}. Espérance du plus grand des deux, à 0,01 près ?`, num: (f + 1) * (4 * f - 1), den: 6 * f, approche: true,
             explication: `Le maximum vaut k avec une probabilité (2k − 1)/${f * f} ; on somme k × (2k − 1)/${f * f}.` };
  } },
  { type: "proba.correlation", titre: "Variance avec corrélation", competence: LOIS, cible: 60, lecon: "esperance", tirer: (h) => {
    const a = entier(h, 1, 6), b = entier(h, 1, 6), r = parmi(h, [-5, -2, 2, 5, 8]);
    return { enonce: `X a un écart-type de ${a}, Y de ${b}, et leur corrélation vaut ${ecrireDixieme(r)}. Var(X + Y) = ?`, num: 5 * (a * a + b * b) + r * a * b, den: 5,
             explication: `${a}² + ${b}² + 2 × ${ecrireDixieme(r)} × ${a} × ${b}.` };
  } },
];

function ecrireDixieme(r: number): string {
  return n(r / 10);
}

/** Valeur, en fraction, d'un dé à `f` faces qu'on peut relancer `relances` fois en gardant le dernier lancer. */
export function valeurAvecRelances(f: number, relances: number): [number, number] {
  let num = f + 1, den = 2;
  for (let i = 0; i < relances; i++) {
    let somme = 0;
    for (let x = 1; x <= f; x++) somme += Math.max(x * den, num);
    [num, den] = [somme, f * den];
  }
  return [num, den];
}

export const PROBA_SENIOR: ModeleProba[] = [
  { type: "proba.relance", titre: "Relancer ou garder", competence: LOIS, cible: 120, lecon: "esperance", tirer: (h) => {
    const f = parmi(h, [4, 6, 8, 10]), k = entier(h, 1, 2), [num, den] = valeurAvecRelances(f, k), [a, b] = valeurAvecRelances(f, k - 1);
    return { enonce: `Un dé à ${f} faces te paie sa valeur. Tu peux le relancer ${k === 1 ? "une fois" : "deux fois"} au plus, et seul le dernier lancer compte. Que vaut le jeu, en jouant au mieux, à 0,01 près ?`,
             num, den, approche: true, explication: `Au premier lancer, on garde une valeur supérieure à ce que vaut la suite, ${n(a / b, 3)}. On moyenne le meilleur des deux sur les ${f} faces.` };
  } },
  { type: "proba.ruine-biaisee", titre: "Marche biaisée entre deux bornes", competence: ETATS, cible: 120, lecon: "raisonner-par-etats", tirer: (h) => {
    const m = entier(h, 3, 6), k = entier(h, 1, m - 1), pour = h() < 0.5;
    return { enonce: `Une marche part de ${k}, monte de 1 avec une probabilité ${pour ? "2/3" : "1/3"}, sinon descend de 1. Elle s'arrête en 0 ou en ${m}. Probabilité de finir en ${m}, à 0,01 près ?`,
             num: pour ? 2 ** m - 2 ** (m - k) : 2 ** k - 1, den: 2 ** m - 1, approche: true,
             explication: `Avec r = q/p = ${pour ? "1/2" : "2"} : (1 − r^${k})/(1 − r^${m}).` };
  } },
  { type: "proba.duree", titre: "Durée d'une marche", competence: ETATS, cible: 60, lecon: "raisonner-par-etats", tirer: (h) => {
    const m = entier(h, 5, 14), k = entier(h, 1, m - 1);
    return { enonce: `Une marche symétrique part de ${k}, à pas de 1, et s'arrête en 0 ou en ${m}. Nombre moyen de pas ?`, num: k * (m - k), den: 1,
             explication: `${k} × (${m} − ${k}) : X² − t est une martingale.` };
  } },
  { type: "proba.rang", titre: "Statistiques d'ordre", competence: LOIS, cible: 60, lecon: "esperance", tirer: (h) => {
    const m = entier(h, 3, 9), k = entier(h, 1, m);
    return { enonce: `On tire ${m} nombres uniformes entre 0 et 1, indépendants. Espérance du ${k === 1 ? "plus petit" : k === m ? "plus grand" : `${k}ᵉ plus petit`} ?`, num: k, den: m + 1,
             explication: `Les ${m} points coupent le segment en ${m + 1} morceaux de même longueur moyenne : ${fraction(k, m + 1)}.` };
  } },
];
