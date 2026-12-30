import { describe, expect, it } from "vitest";
import type { Epreuve, Reponse } from "../entrainement/types";
import type { Progress } from "./progress";
import { ecrire, fusionner, lire, type Donnees } from "./sauvegarde";

const quiz = (bestCorrect: number) => ({ bestCorrect, total: 3, byLevel: {} as never, missedConcepts: [], at: "2026-12-01T10:00:00.000Z" });
const progres = (completed: string[], best: number, vues: number[]): Progress =>
  ({ quant: { completed, bookmarked: [], quizResults: { bs: quiz(best) }, cardsSeen: { bs: vues } } });
const r = (at: string, type = "calcul.carre"): Reponse => ({ at, serie: "calcul", type, issue: "juste", ms: 1000, cible: 2000 });
const e: Epreuve = { at: "2026-12-02T10:00:00.000Z", expertise: "calcul", palier: 2, justes: 17, total: 20 };
const pc: Donnees = { progression: progres(["a"], 1, [0]), reponses: [r("2026-12-01T10:00:00.000Z"), r("2026-12-05T10:00:00.000Z")], epreuves: [e] };
const tel: Donnees = { progression: progres(["b"], 3, [0, 2]), reponses: [r("2026-12-03T10:00:00.000Z"), r("2026-12-01T10:00:00.000Z")], epreuves: [e] };

describe("sauvegarde", () => {
  it("un fichier relu rend les mêmes données", () => {
    expect(lire(ecrire(pc, "2026-12-30T10:00:00.000Z"))).toEqual(pc);
  });

  it("réunit deux appareils sans rien perdre ni compter deux fois", () => {
    const f = fusionner(pc, tel);
    expect(f.progression.quant.completed).toEqual(["a", "b"]);
    expect(f.progression.quant.quizResults.bs.bestCorrect).toBe(3);
    expect(f.progression.quant.cardsSeen.bs).toEqual([0, 2]);
    expect(f.reponses.map((x) => x.at.slice(8, 10))).toEqual(["01", "03", "05"]);
    expect(f.epreuves).toHaveLength(1);
    expect(fusionner(f, tel)).toEqual(f);
    expect(fusionner(tel, pc).progression.quant.quizResults.bs.bestCorrect).toBe(3);
  });

  it("accepte le fichier de l'entraînement, qui n'a pas les leçons", () => {
    const d = lire(JSON.stringify({ format: "academy.reponses/v1", reponses: pc.reponses, epreuves: [e] }))!;
    expect(fusionner(tel, d).progression).toEqual(tel.progression);
    expect(d.reponses).toHaveLength(2);
  });

  it("refuse un autre fichier et laisse de côté une entrée abîmée", () => {
    for (const t of ["", "pas du json", "null", "[]", "{}", '{"format":"autre"}']) expect(lire(t)).toBeNull();
    const d = lire(JSON.stringify({
      format: "academy.sauvegarde/v1", progression: { quant: { completed: ["a", 3], quizResults: { bs: { bestCorrect: "3" } } }, cpp: null },
      reponses: [r("pas une date"), null, r("2026-12-01T10:00:00.000Z")], epreuves: [{ ...e, palier: 9 }],
    }))!;
    expect(d.progression.quant).toEqual({ completed: ["a"], bookmarked: [], quizResults: {}, cardsSeen: {} });
    expect(d.reponses).toHaveLength(1);
    expect(d.epreuves).toEqual([]);
  });
});
