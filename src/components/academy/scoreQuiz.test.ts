import { describe, expect, it } from "vitest";
import type { QuizQuestion } from "./lessonQuiz";
import { scoreQuiz } from "./scoreQuiz";

const q = (level: QuizQuestion["level"], correct: number, concept: string): QuizQuestion => ({
  level, prompt: "p", options: ["a", "b", "c"], correct, concept, explanation: "e",
});

describe("scoreQuiz", () => {
  it("compte les bonnes réponses par niveau et liste les concepts manqués une fois", () => {
    const questions = [q("Recall", 0, "c1"), q("Apply", 1, "c2"), q("Analyze", 2, "c2")];
    const r = scoreQuiz(questions, [0, 0, null]);
    expect(r.correct).toBe(1);
    expect(r.total).toBe(3);
    expect(r.byLevel.Recall).toEqual({ correct: 1, total: 1 });
    expect(r.byLevel.Apply).toEqual({ correct: 0, total: 1 });
    expect(r.missedConcepts).toEqual(["c2"]);
  });
});
