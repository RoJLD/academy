import { describe, expect, it } from "vitest";
import { CATALOGUE, COURSES } from "../content/load";
import { callMonnaie, valeurAvecRelances } from "./difficiles";
import { EXPERTISES, grade, gradeMetier, joursReussis, METIERS, PALIERS, preparer, QUESTIONS, type Metier } from "./grades";
import { graine } from "./hasard";
import { corriger } from "./seance";
import { titres } from "./series";
import type { Epreuve, ExpertiseId, Palier, Question } from "./types";

const epreuve = (jour: number, palier: Palier, justes = 16, expertise: ExpertiseId = "calcul"): Epreuve =>
  ({ at: new Date(2027, 0, jour, 12).toISOString(), expertise, palier, justes, total: 20 });

const nombre = (q: Question) => {
  if (q.reponse.genre !== "nombre") throw new Error("nombre attendu");
  return q.reponse;
};

/** Toutes les questions de plusieurs épreuves, par type. */
function parType(tours = 40): Map<string, Question[]> {
  const h = graine(11), m = new Map<string, Question[]>();
  for (let t = 0; t < tours; t++) for (const e of EXPERTISES) for (const p of PALIERS) {
    for (const q of preparer(e, p, h).questions) m.set(q.type, [...(m.get(q.type) ?? []), q]);
  }
  return m;
}
const TOUTES = parType();
const nombres = (q: Question) => (q.enonce.replace(/(\d) (?=\d{3})/g, "$1").replace(/(\d),(\d)/g, "$1.$2").replace(/−/g, "-").match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

/** Probabilité d'arrivée en n, et nombre moyen de pas, d'une marche partie de k : par itération, sans formule. */
function marche(k: number, n: number, p: number): { haut: number; pas: number } {
  let etat: number[] = Array.from({ length: n + 1 }, (_, i) => (i === k ? 1 : 0)), pas = 0;
  for (let t = 0; t < 5000; t++) {
    pas += etat.slice(1, n).reduce((a, b) => a + b, 0);
    const s = etat.map((x, i) => (i === 0 || i === n ? x : 0));
    for (let i = 1; i < n; i++) { s[i + 1] += etat[i] * p; s[i - 1] += etat[i] * (1 - p); }
    etat = s;
  }
  return { haut: etat[n], pas };
}

describe("les épreuves", () => {
  it("vingt questions, chaque type aussi souvent que les autres, au moins trois types", () => {
    for (const e of EXPERTISES) for (const p of PALIERS) {
      const { questions, duree } = preparer(e, p, graine(2));
      expect(questions).toHaveLength(QUESTIONS);
      const compte = Object.values(questions.reduce<Record<string, number>>((c, q) => ({ ...c, [q.type]: (c[q.type] ?? 0) + 1 }), {}));
      expect(compte.length, `${e} ${p}`).toBeGreaterThanOrEqual(3);
      expect(Math.max(...compte) - Math.min(...compte), `${e} ${p}`).toBeLessThanOrEqual(1);
      expect(duree).toBe(questions.reduce((s, q) => s + q.cible, 0) * 2000);
    }
  });

  it("chaque question a un libellé, une leçon qui existe, et accepte sa propre réponse", () => {
    const noms = titres(CATALOGUE.competences, COURSES);
    for (const [type, qs] of TOUTES) {
      expect(noms[type], type).toBe(qs[0].titre);
      if (qs[0].lecon) {
        const [c, l] = qs[0].lecon.split("/");
        expect(COURSES.find((p) => p.manifest.id === c)?.manifest.lessons.some((x) => x.id === l), qs[0].lecon).toBe(true);
      }
      for (const q of qs) {
        for (const t of nombre(q).texte.split("≈").filter((x) => x.trim())) expect(corriger(q, t), `${q.enonce} ${t}`).toBe("juste");
        expect(corriger(q, String(nombre(q).valeur + 1.5 + 2 * nombre(q).ecart)), q.enonce).toBe("faux");
        expect(q.enonce + q.explication).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
  });

  it("une réponse en % se tape avec ou sans le signe", () => {
    const q = TOUTES.get("calcul.volatilite")![0], x = nombre(q).valeur.toFixed(1);
    expect([corriger(q, x), corriger(q, `${x} %`)]).toEqual(["juste", "juste"]);
  });
});

describe("les questions difficiles valent un calcul fait autrement", () => {
  const verifier = (type: string, attendu: (...n: number[]) => number, chiffres = 9) => it(type, () => {
    for (const q of TOUTES.get(type)!) expect(nombre(q).valeur, q.enonce).toBeCloseTo(attendu(...nombres(q)), chiffres);
  });
  verifier("calcul.produit-long", (a, b) => a * b);
  verifier("calcul.hausse-baisse", (m, a, b) => m * (1 + a / 100) * (1 - b / 100));
  verifier("calcul.avant-baisse", (p, apres) => apres / (1 - p / 100));
  verifier("calcul.grande-racine", (x) => Math.sqrt(x));
  verifier("calcul.volatilite", (v, j) => v * Math.sqrt(j / 252));
  verifier("calcul.exponentielle", (x) => Math.exp(x));
  verifier("calcul.logarithme", (x) => Math.log(x));
  verifier("calcul.doublement", (r) => Math.log(2) / Math.log(1 + r / 100));
  verifier("calcul.call-monnaie", (s, v, m) => {
    // Le prix par intégration de la loi normale, sans la série.
    const d = (v / 100) * Math.sqrt(m / 12), pas = 1e-3;
    let e = 0;
    for (let z = -10; z < 10; z += pas) e += Math.max(s * Math.exp(d * z - (d * d) / 2) - s, 0) * Math.exp((-z * z) / 2) * pas;
    return e / Math.sqrt(2 * Math.PI);
  }, 3);

  verifier("proba.deux-de-suite", (_, k) => { const p = 1 / k; return (1 + p) / (p * p); });
  verifier("proba.collection", (m) => Array.from({ length: m }, (_, i) => m / (m - i)).reduce((a, b) => a + b, 0));
  verifier("proba.depistage", (p, s, f) => (p * s) / (p * s + (100 - p) * f));
  verifier("proba.maximum", (f) => {
    let s = 0;
    for (let a = 1; a <= f; a++) for (let b = 1; b <= f; b++) s += Math.max(a, b);
    return s / (f * f);
  });
  verifier("proba.correlation", (a, b, r) => a * a + b * b + 2 * r * a * b);
  it("proba.rang", () => {
    for (const q of TOUTES.get("proba.rang")!) {
      const m = nombres(q)[0], v = nombre(q).valeur;
      if (q.enonce.includes("plus grand")) expect(v).toBeCloseTo(m / (m + 1), 12);
      else if (q.enonce.includes("du plus petit")) expect(v).toBeCloseTo(1 / (m + 1), 12);
      else expect(v).toBeCloseTo(Number(/(\d)ᵉ/.exec(q.enonce)![1]) / (m + 1), 12);
    }
  });
  it("proba.ruine-biaisee et proba.duree, contre la marche elle-même", () => {
    for (const q of TOUTES.get("proba.ruine-biaisee")!.slice(0, 40)) {
      const k = nombres(q)[0], n = Number(/ou en (\d+)/.exec(q.enonce)![1]);
      expect(nombre(q).valeur, q.enonce).toBeCloseTo(marche(k, n, q.enonce.includes("2/3") ? 2 / 3 : 1 / 3).haut, 9);
    }
    for (const q of TOUTES.get("proba.duree")!.slice(0, 40)) {
      const k = nombres(q)[0], n = Number(/ou en (\d+)/.exec(q.enonce)![1]);
      expect(nombre(q).valeur, q.enonce).toBeCloseTo(marche(k, n, 0.5).pas, 6);
    }
  });
  it("proba.relance : un dé à six faces vaut 3,5, puis 4,25, puis 14/3", () => {
    expect([0, 1, 2].map((r) => { const [a, b] = valeurAvecRelances(6, r); return a / b; })).toEqual([3.5, 4.25, 14 / 3]);
  });
  it("un call à la monnaie vaut environ 0,4 × S × σ × √T", () => expect(callMonnaie(0.2)).toBeCloseTo(7.966, 3));
});

describe("le grade", () => {
  it("demande deux réussites, deux jours différents", () => {
    expect(grade([], "calcul")).toBe(0);
    expect(grade([epreuve(4, 1), epreuve(4, 1)], "calcul")).toBe(0);
    expect(grade([epreuve(4, 1), epreuve(5, 1, 15)], "calcul")).toBe(0);
    expect(grade([epreuve(4, 1), epreuve(5, 1)], "calcul")).toBe(1);
    expect(grade([epreuve(4, 1), epreuve(5, 1)], "probabilites")).toBe(0);
  });

  it("ne baisse jamais : ni un échec, ni une épreuve plus facile ne le changent", () => {
    const acquis = [epreuve(4, 3), epreuve(5, 3)];
    expect(grade(acquis, "calcul")).toBe(3);
    expect(grade([...acquis, epreuve(20, 3, 0), epreuve(21, 1, 2)], "calcul")).toBe(3);
  });

  it("un palier plus haut compte aussi pour ceux du dessous", () => {
    const e = [epreuve(4, 2), epreuve(5, 4)];
    expect(grade(e, "calcul")).toBe(2);
    expect(joursReussis(e, "calcul", 4)).toBe(1);
  });

  it("celui d'un métier suit la compétence la plus faible, et attend que toutes aient une épreuve", () => {
    const t = { fr: "x", en: "x" };
    const metier: Metier = { id: "m", titre: t, indispensables: [{ titre: t, expertise: "calcul" }, { titre: t, expertise: "probabilites" }] };
    const e = [epreuve(4, 3), epreuve(5, 3), epreuve(4, 1, 16, "probabilites"), epreuve(6, 1, 18, "probabilites")];
    expect(gradeMetier(e, metier)).toBe(1);
    expect(gradeMetier(e.slice(0, 2), metier)).toBe(0);
    expect(gradeMetier(e, { ...metier, indispensables: [...metier.indispensables, { titre: t }] })).toBeNull();
    // Le quant développeur a une épreuve pour chaque compétence indispensable : son grade peut se gagner.
    expect(gradeMetier(e, METIERS[0])).toBe(0);
    const tout = METIERS[0].indispensables.flatMap((i) => [epreuve(4, 2, 16, i.expertise!), epreuve(5, 2, 16, i.expertise!)]);
    expect(gradeMetier(tout, METIERS[0])).toBe(2);
  });
});
