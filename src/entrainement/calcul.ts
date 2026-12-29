import { entier, parmi, type Hasard } from "./hasard";
import { ecrire as n, fraction } from "./nombres";
import type { Question } from "./types";

type Corps = Pick<Question, "enonce" | "explication"> & { valeur: number; ecart?: number; texte?: string; pourcent?: true };
export interface ModeleCalcul { type: string; titre: string; cible: number; lecon: string; tirer: (h: Hasard) => Corps }

/** Les temps visés sont un réglage de départ, à revoir avec l'usage. */
export const MODELES: ModeleCalcul[] = [
  { type: "calcul.addition", titre: "Additions et soustractions", cible: 8, lecon: "approximations", tirer: (h) => {
    const a = entier(h, 120, 980), b = entier(h, 120, 980);
    if (h() < 0.5) return { enonce: `${a} + ${b} = ?`, valeur: a + b, explication: `Centaines, puis dizaines, puis unités : ${n(a + b)}.` };
    const [x, y] = a >= b ? [a, b] : [b, a];
    const proche = Math.round(y / 100) * 100, e = proche - y;
    return { enonce: `${x} − ${y} = ?`, valeur: x - y,
             explication: e === 0 ? `${n(x - y)}.`
               : `Retirer ${proche}, puis ${e > 0 ? "ajouter" : "retirer"} ${Math.abs(e)} : ${n(x - proche)} ${e > 0 ? "+" : "−"} ${Math.abs(e)} = ${n(x - y)}.` };
  } },
  { type: "calcul.produit", titre: "Produits à deux chiffres", cible: 20, lecon: "produits-et-carres", tirer: (h) => {
    const a = entier(h, 12, 99), b = entier(h, 12, 99), d = Math.floor(b / 10) * 10;
    return { enonce: `${a} × ${b} = ?`, valeur: a * b,
             explication: b === d ? `${a} × ${d / 10} = ${n((a * d) / 10)}, puis un zéro : ${n(a * b)}.`
               : `${a} × ${d} + ${a} × ${b - d} = ${n(a * d)} + ${n(a * (b - d))} = ${n(a * b)}.` };
  } },
  { type: "calcul.carre", titre: "Carrés", cible: 12, lecon: "produits-et-carres", tirer: (h) => {
    const a = entier(h, 13, 99), e = Math.abs(a - Math.round(a / 10) * 10);
    return { enonce: `${a}² = ?`, valeur: a * a,
             explication: e === 0 ? `${a / 10}² suivi de deux zéros : ${n(a * a)}.`
               : `(${a} − ${e}) × (${a} + ${e}) + ${e}² = ${a - e} × ${a + e} + ${e * e} = ${n(a * a)}.` };
  } },
  { type: "calcul.pourcentage", titre: "Pourcentages", cible: 12, lecon: "fractions-et-pourcentages", tirer: (h) => {
    const p = parmi(h, [5, 12, 15, 18, 25, 30, 35, 45, 60, 75]), base = entier(h, 4, 48) * 20;
    return { enonce: `${p} % de ${n(base)} = ?`, valeur: (p * base) / 100,
             explication: `1 % vaut ${n(base / 100)}, donc ${p} % valent ${n((p * base) / 100)}.` };
  } },
  { type: "calcul.fraction", titre: "Fractions en décimales", cible: 10, lecon: "fractions-et-pourcentages", tirer: (h) => {
    const d = parmi(h, [6, 7, 8, 9, 11, 12, 16]);
    let k = entier(h, 1, d - 1);
    while (fraction(k, d) !== `${k}/${d}`) k = entier(h, 1, d - 1);
    return { enonce: `${k}/${d} en nombre décimal, à 0,01 près ?`, valeur: k / d, ecart: 0.0101, texte: `≈ ${n(k / d, 3)}`,
             explication: k === 1 ? `1/${d} ≈ ${n(1 / d)}.` : `1/${d} ≈ ${n(1 / d)}, et ${k} fois cela : ${n(k / d, 3)}.` };
  } },
  { type: "calcul.division", titre: "Divisions", cible: 15, lecon: "approximations", tirer: (h) => {
    const q = entier(h, 12, 98), d = entier(h, 3, 19);
    return { enonce: `${n(q * d)} / ${d} = ?`, valeur: q, explication: `${d} × ${q} = ${n(q * d)}.` };
  } },
  { type: "calcul.racine", titre: "Racines approchées", cible: 15, lecon: "approximations", tirer: (h) => {
    let x = entier(h, 20, 390);
    while (Number.isInteger(Math.sqrt(x))) x = entier(h, 20, 390);
    const r = Math.round(Math.sqrt(x)), e = x - r * r;
    return { enonce: `√${x}, à 0,1 près ?`, valeur: Math.sqrt(x), ecart: 0.101, texte: `≈ ${n(Math.sqrt(x), 2)}`,
             explication: `${r}² = ${r * r}, puis on corrige de ${n(e)}/(2 × ${r}) : environ ${n(r + e / (2 * r), 2)}.` };
  } },
];

export function questionCalcul(m: ModeleCalcul, h: Hasard): Question {
  const { enonce, explication, valeur, ecart = 0, texte = n(valeur), pourcent } = m.tirer(h);
  return { serie: "calcul", type: m.type, titre: m.titre, competence: "qf.calc.mental", enonce, explication, cible: m.cible,
           lecon: `calcul-mental/${m.lecon}`, reponse: { genre: "nombre", valeur, ecart, texte, pourcent } };
}

export const tirerCalcul = (h: Hasard): Question => questionCalcul(parmi(h, MODELES), h);
