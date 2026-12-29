import { describe, expect, it } from "vitest";
import { getCourse } from "./load";

describe("cours HMM migré", () => {
  const c = getCourse("hmm")!;
  it("16 leçons publiées, toutes des composants hmm/<id>", () => {
    expect(c.manifest.lessons).toHaveLength(16);
    for (const l of c.manifest.lessons) {
      expect(l.status).toBe("published");
      expect(l.kind).toBe("component");
      expect(l.component).toBe(`hmm/${l.id}`);
    }
  });
  it("un quiz par leçon, au total 49 flashcards et 51 questions", () => {
    expect(Object.keys(c.quizzes).sort()).toEqual(c.manifest.lessons.map((l) => l.id).sort());
    const all = Object.values(c.quizzes);
    expect(all.reduce((n, q) => n + q.flashcards.length, 0)).toBe(49);
    expect(all.reduce((n, q) => n + q.questions.length, 0)).toBe(51);
  });
  it("langue de base anglaise, titre bilingue", () => {
    expect(c.manifest.lang).toBe("en");
    expect(c.manifest.title).toEqual({ fr: "Modèles de Markov cachés", en: "Hidden Markov Models" });
  });
});
