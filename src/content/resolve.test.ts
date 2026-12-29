import { describe, expect, it } from "vitest";
import { resolveQuiz } from "./resolve";
import type { QuizFile } from "./types";

const quiz: QuizFile = {
  flashcards: [{ level: "Recall", front: { fr: "Recto", en: "Front" }, back: { fr: "Verso" } }],
  questions: [{ level: "Apply", prompt: { fr: "Q ?", en: "Q?" }, options: [{ fr: "a", en: "A" }, "b"], correct: 1,
                concept: { en: "c" }, explanation: { fr: "e", en: "E" } }],
};

describe("resolveQuiz", () => {
  it("résout chaque texte dans la langue demandée, avec repli", () => {
    const r = resolveQuiz(quiz, "en");
    expect(r.flashcards[0]).toEqual({ level: "Recall", front: "Front", back: "Verso" });
    expect(r.questions[0]).toEqual({ level: "Apply", prompt: "Q?", options: ["A", "b"], correct: 1, concept: "c", explanation: "E" });
  });
});
