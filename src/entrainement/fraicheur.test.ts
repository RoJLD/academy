import { describe, expect, it } from "vitest";
import { CATALOGUE, COURSES } from "../content/load";
import { aRafraichir, domaines, etat, fraicheur, memoires, poids, RATEE, type Memoire } from "./fraicheur";
import { graine, pese } from "./hasard";
import { notions, questionsDeCours, surprise, titres } from "./series";
import type { Issue, Reponse } from "./types";

const JOUR = 86_400_000;
const jour = (n: number, heure = 12) => new Date(2027, 0, 1 + n, heure).getTime();
const rep = (n: number, issue: Issue = "juste", type = "calcul.carre", heure = 12): Reponse =>
  ({ at: new Date(jour(n, heure)).toISOString(), serie: "calcul", type, issue, ms: 1, cible: 1 });
const memoire = (...r: Reponse[]): Memoire => memoires(r).get("calcul.carre")!;
/** En pour cent, `n` jours après la dernière réponse. */
const dans = (m: Memoire, n: number) => Math.round(100 * fraicheur(m, m.at + n * JOUR));

describe("la mémoire d'une notion", () => {
  it("suit le tableau présenté à Robin : solidité, fraîcheur à 30 jours, jours avant 70 %", () => {
    const cas: [number[], number, number, number][] = [
      [[0], 2, 37, 8], [[0, 2], 5, 60, 19], [[0, 2, 7], 12.5, 79, 48], [[0, 2, 7, 20], 31.25, 90, 121],
    ];
    for (const [jours, solidite, a30, sous70] of cas) {
      const m = memoire(...jours.map((j) => rep(j)));
      expect(m.solidite).toBeCloseTo(solidite, 9);
      expect(dans(m, 30)).toBe(a30);
      expect(dans(m, 0)).toBe(100);
      expect(fraicheur(m, m.at + (sous70 - 1) * JOUR)).toBeGreaterThan(0.7);
      expect(fraicheur(m, m.at + sous70 * JOUR)).toBeLessThan(0.705);
    }
  });

  it("dix répétitions le même jour ne consolident rien", () => {
    expect(memoire(...Array.from({ length: 10 }, (_, i) => rep(0, "juste", "calcul.carre", 8 + i))).solidite).toBe(2);
  });

  it("revenir trop tôt consolide moins", () => {
    expect(memoire(rep(0), rep(2), rep(3)).solidite).toBeCloseTo(5 * (1 + 1.5 / 5), 9);
  });

  it("une erreur divise la solidité par trois, une seule fois, et la notion reste à rafraîchir jusqu'au succès", () => {
    const su = [rep(0), rep(2), rep(7)];
    const rate = memoire(...su, rep(20, "faux"));
    expect(rate.solidite).toBeCloseTo(12.5 / 3, 9);
    expect(fraicheur(rate, rate.at)).toBe(RATEE);
    expect(etat(RATEE)).toBe("rafraichir");
    expect(memoire(...su, rep(20, "faux"), rep(20, "passee"), rep(21, "faux")).solidite).toBeCloseTo(12.5 / 3, 9);
    const repris = memoire(...su, rep(20, "faux"), rep(21));
    expect([repris.sue, dans(repris, 0)]).toEqual([true, 100]);
    // Réappris, il tient plus longtemps qu'une notion neuve.
    expect(repris.solidite).toBeGreaterThan(memoire(rep(21)).solidite);
  });

  it("commencer par une erreur, puis réussir, revient à une notion neuve", () => {
    expect(memoire(rep(0, "faux"), rep(1)).solidite).toBe(2);
  });

  it("une horloge qui recule ne donne pas plus de 100 %", () => {
    const m = memoire(rep(5));
    expect(fraicheur(m, jour(1))).toBe(1);
  });
});

describe("les domaines", () => {
  const toutes = notions(COURSES, CATALOGUE.competences);

  it("chaque notion apparaît une fois, avec son libellé, et chaque cours à quiz a son domaine", () => {
    const noms = titres(CATALOGUE.competences, COURSES);
    expect(new Set(toutes.map((n) => n.type)).size).toBe(toutes.length);
    for (const n of toutes) expect(noms[n.type], n.type).toBe(n.titre);
    const ids = new Set(toutes.map((n) => n.domaine));
    for (const c of COURSES.filter((p) => Object.values(p.quizzes).some((q) => q.questions.length))) {
      const id = c.manifest.id === "calcul-mental" ? "calcul" : c.manifest.id;
      expect(ids.has(id), id).toBe(true);
    }
  });

  it("sans réponse, tout est à mesurer", () => {
    const d = domaines(toutes, new Map(), jour(0));
    expect(d.every((x) => x.fraicheur === null && x.mesurees === 0 && x.total > 0)).toBe(true);
    expect(aRafraichir(toutes, new Map(), jour(0))).toEqual([]);
  });

  it("fait la moyenne des notions mesurées et met le moins frais d'abord", () => {
    const m = memoires([rep(0, "juste", "calcul.carre"), rep(0, "faux", "calcul.produit"), rep(0, "juste", "python.liste")]);
    const d = domaines(toutes, m, jour(0));
    expect(d.slice(0, 2).map((x) => [x.id, x.fraicheur, x.mesurees])).toEqual([["calcul", (1 + RATEE) / 2, 2], ["python", 1, 1]]);
    expect(aRafraichir(toutes, m, jour(0)).map((n) => n.type)).toEqual(["calcul.produit"]);
  });

  it("une question d'épreuve n'entre dans le compte qu'une fois rencontrée", () => {
    const total = (m: Map<string, Memoire>) => domaines(toutes, m, jour(0)).find((d) => d.id === "calcul")!.total;
    expect(total(memoires([rep(0, "juste", "calcul.volatilite")]))).toBe(total(new Map()) + 1);
  });
});

describe("le tirage des surprises", () => {
  it("un tirage pesé suit les poids", () => {
    const h = graine(4), n = 20_000;
    const a = Array.from({ length: n }, () => pese(h, [1, 3], (x) => x)).filter((x) => x === 3).length;
    expect(a / n).toBeCloseTo(0.75, 1);
  });

  it("ce qui s'efface vient plus souvent, sans rien exclure", () => {
    const cours = questionsDeCours(COURSES, CATALOGUE.competences, true);
    const types = notions(COURSES, CATALOGUE.competences).map((n) => n.type);
    // Tout est frais, sauf les carrés, ratés.
    const m = memoires(types.map((t) => rep(0, t === "calcul.carre" ? "faux" : "juste", t)));
    const compte = { carre: 0, calcul: 0, autres: 0 };
    for (let g = 0; g < 400; g++) {
      const suivante = surprise(graine(g), cours, poids(m, jour(0)));
      for (let i = 0; i < 5; i++) {
        const t = suivante().type;
        if (t === "calcul.carre") compte.carre++; else if (t.startsWith("calcul.")) compte.calcul++; else compte.autres++;
      }
    }
    expect(compte.carre).toBeGreaterThan(compte.calcul / 6 * 4);
    expect(compte.calcul).toBeGreaterThan(0);
    expect(compte.autres).toBeGreaterThan(compte.carre);
  });
});
