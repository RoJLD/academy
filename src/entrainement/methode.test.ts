import { describe, expect, it } from "vitest";
import { CATALOGUE, COURSES } from "../content/load";
import { graine } from "./hasard";
import { conseil, LONGUEUR, programme } from "./methode";
import { notions, parType, questionsDeCours } from "./series";
import type { Issue, Methode, Question, Reponse } from "./types";

const T = "calcul.carre";
const jour = (n: number) => new Date(2027, 0, 1 + n, 12).getTime();
const rep = (n: number, issue: Issue = "juste", type = T): Reponse =>
  ({ at: new Date(jour(n)).toISOString(), serie: "calcul", type, issue, ms: 1, cible: 1 });

describe("la méthode conseillée", () => {
  const cas: [string, Reponse[], number, Methode, string][] = [
    ["rien de mesuré", [], 0, "exemple", "jamais-reussie"],
    ["jamais réussie", [rep(0, "faux")], 0, "exemple", "jamais-reussie"],
    ["réussie une fois", [rep(0)], 0, "questions", "fragile"],
    ["réussie dix fois le même jour", Array.from({ length: 10 }, () => rep(0)), 0, "questions", "fragile"],
    ["réussie deux jours éloignés", [rep(0), rep(2)], 2, "melange", "solide"],
    ["solide, puis effacée", [rep(0), rep(2)], 40, "questions", "fragile"],
    ["solide, puis ratée une fois", [rep(0), rep(2), rep(7), rep(20, "faux")], 20, "questions", "fragile"],
    ["ratée deux fois de suite", [rep(0), rep(2), rep(7), rep(20, "faux"), rep(20, "passee")], 20, "exemple", "ratee-deux-fois"],
    ["ratée deux fois, puis réussie", [rep(0), rep(20, "faux"), rep(20, "faux"), rep(21)], 21, "questions", "fragile"],
  ];
  it.each(cas)("%s", (_, reponses, a, methode, raison) => {
    // Les réponses aux autres notions ne comptent pas.
    expect(conseil([...reponses, rep(a, "faux", "calcul.produit")], T, jour(a))).toEqual({ methode, raison });
  });
});

describe("le programme d'une séance", () => {
  const toutes = notions(COURSES, CATALOGUE.competences).filter((n) => !n.epreuve);
  const tirages = parType(questionsDeCours(COURSES, CATALOGUE.competences, true));
  const notion = (type: string) => toutes.find((n) => n.type === type)!;
  const cle = (q: Question) => q.enonce + (q.code ?? "");

  it("chaque notion se travaille avec chaque méthode, sans question répétée ni exemple redemandé", () => {
    for (const n of toutes) for (const m of ["exemple", "questions", "melange"] as const) for (const reponses of [[], [rep(0)]]) {
      const p = programme(graine(3), m, n, toutes, tirages, reponses), ou = `${n.type}, ${m}`;
      const vues = [...(p.exemple ? [p.exemple] : []), ...p.questions];
      expect(p.questions.length, ou).toBeGreaterThan(0);
      expect(p.questions.length, ou).toBeLessThanOrEqual(LONGUEUR[m]);
      expect(new Set(vues.map(cle)).size, ou).toBe(vues.length);
      expect(Boolean(p.exemple), ou).toBe(m === "exemple");
      if (m !== "melange") expect(vues.every((q) => q.type === n.type), ou).toBe(true);
      else expect(p.questions[0].type, ou).toBe(n.type);
    }
  });

  it("« un exemple d'abord » ouvre chaque méthode, sans redemander l'exemple", () => {
    for (const n of toutes) for (const m of ["exemple", "questions", "melange"] as const) {
      const p = programme(graine(5), m, n, toutes, tirages, [rep(0)], true), ou = `${n.type}, ${m}`;
      expect(p.exemple?.type, ou).toBe(n.type);
      expect(p.questions.length, ou).toBeGreaterThan(0);
      expect(p.questions.map(cle), ou).not.toContain(cle(p.exemple!));
    }
  });

  it("le mélange alterne avec les notions déjà réussies du domaine, sinon d'ailleurs", () => {
    const types = (reponses: Reponse[]) => programme(graine(1), "melange", notion(T), toutes, tirages, reponses).questions.map((q) => q.type);
    expect(types([rep(0), rep(0, "juste", "calcul.produit"), rep(0, "juste", "python.liste"), rep(0, "faux", "calcul.division")]))
      .toEqual([T, "calcul.produit", T, "calcul.produit", T, "calcul.produit"]);
    expect(types([rep(0), rep(0, "juste", "python.liste")])).toEqual([T, "python.liste", T, "python.liste", T, "python.liste"]);
    const neuf = types([]);
    expect(neuf).toHaveLength(6);
    expect(neuf.filter((t) => t !== T).every((t) => t.startsWith("calcul."))).toBe(true);
  });
});
