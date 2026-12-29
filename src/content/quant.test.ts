import { describe, expect, it } from "vitest";
import { getCourse } from "./load";

describe("cours Quant migré depuis le site", () => {
  const c = getCourse("quant")!;
  it("quatre leçons markdown dans l'ordre du site", () => {
    expect(c.manifest.lessons.map((l) => l.id)).toEqual(["bs-pricing", "monte-carlo", "hedging", "defi-onchain"]);
    expect(c.manifest.lessons.every((l) => l.kind === "markdown")).toBe(true);
  });
  it("chaque leçon a un corps FR et EN avec un lien absolu vers robin-denis.com", () => {
    for (const l of c.manifest.lessons) {
      for (const lang of ["fr", "en"] as const) {
        expect(c.lessonBodies[l.id][lang]).toMatch(/\]\(https:\/\/robin-denis\.com\//);
      }
    }
  });
  it("chaque quiz garde ses 3 flashcards et 3 questions bilingues", () => {
    for (const l of c.manifest.lessons) {
      const q = c.quizzes[l.id];
      expect(q.flashcards).toHaveLength(3);
      expect(q.questions).toHaveLength(3);
      expect(q.questions[0].prompt).toHaveProperty("fr");
      expect(q.questions[0].prompt).toHaveProperty("en");
    }
  });
});
