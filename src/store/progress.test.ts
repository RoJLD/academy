import { describe, expect, it } from "vitest";
import type { QuizResult } from "../components/academy/scoreQuiz";
import { EMPTY, markCardSeen, markCompleted, of, recordQuiz, toggleBookmark, unmarkCompleted } from "./progress";

const res = (correct: number): QuizResult => ({
  total: 3, correct,
  byLevel: { Recall: { correct, total: 3 }, Apply: { correct: 0, total: 0 }, Analyze: { correct: 0, total: 0 } },
  missedConcepts: correct < 3 ? ["c"] : [],
});

describe("progression par cours", () => {
  it("un cours sans progression rend EMPTY", () => {
    expect(of({}, "hmm")).toBe(EMPTY);
  });
  it("la même leçon terminée dans un cours ne l'est pas dans l'autre", () => {
    const p = markCompleted({}, "hmm", "intro");
    expect(of(p, "hmm").completed).toEqual(["intro"]);
    expect(of(p, "quant").completed).toEqual([]);
  });
  it("marquer deux fois ne duplique pas ; démarquer retire", () => {
    let p = markCompleted(markCompleted({}, "hmm", "a"), "hmm", "a");
    expect(of(p, "hmm").completed).toEqual(["a"]);
    p = unmarkCompleted(p, "hmm", "a");
    expect(of(p, "hmm").completed).toEqual([]);
  });
  it("favori bascule", () => {
    const p = toggleBookmark({}, "hmm", "a");
    expect(of(p, "hmm").bookmarked).toEqual(["a"]);
    expect(of(toggleBookmark(p, "hmm", "a"), "hmm").bookmarked).toEqual([]);
  });
  it("le quiz garde la meilleure tentative, avec ses niveaux et ses lacunes", () => {
    let p = recordQuiz({}, "quant", "bs", res(2), "2026-10-13T00:00:00Z");
    p = recordQuiz(p, "quant", "bs", res(1), "2026-10-13T01:00:00Z");
    expect(of(p, "quant").quizResults.bs).toMatchObject({ bestCorrect: 2, missedConcepts: ["c"] });
    p = recordQuiz(p, "quant", "bs", res(3), "2026-10-13T02:00:00Z");
    expect(of(p, "quant").quizResults.bs).toMatchObject({ bestCorrect: 3, missedConcepts: [], at: "2026-10-13T02:00:00Z" });
    expect(of(p, "hmm").quizResults).toEqual({});
  });
  it("une carte vue est comptée une fois, par leçon et par cours", () => {
    let p = markCardSeen({}, "quant", "bs", 0);
    p = markCardSeen(p, "quant", "bs", 0);
    p = markCardSeen(p, "quant", "bs", 2);
    expect(of(p, "quant").cardsSeen.bs).toEqual([0, 2]);
    expect(of(p, "hmm").cardsSeen).toEqual({});
  });
  it("un no-op rend le même objet (pas de copie)", () => {
    const p = markCompleted({}, "hmm", "a");
    expect(markCompleted(p, "hmm", "a")).toBe(p);
    expect(unmarkCompleted(p, "hmm", "zz")).toBe(p);
    const seen = markCardSeen({}, "quant", "bs", 0);
    expect(markCardSeen(seen, "quant", "bs", 0)).toBe(seen);
    const q = recordQuiz({}, "quant", "bs", res(2), "2026-10-13T00:00:00Z");
    expect(recordQuiz(q, "quant", "bs", res(2), "2026-10-13T05:00:00Z")).toBe(q);
  });
  it("unmarkCompleted sur un cours sans entrée ne crée pas de clé de cours", () => {
    const p: Record<string, never> = {};
    const out = unmarkCompleted(p, "hmm", "a");
    expect(out).toBe(p);
    expect(Object.keys(out)).toEqual([]);
  });
  it("à égalité de score, la première tentative est conservée", () => {
    const first = recordQuiz({}, "quant", "bs", res(2), "2026-10-13T00:00:00Z");
    const tie = recordQuiz(first, "quant", "bs", res(2), "2026-10-13T09:00:00Z");
    expect(tie).toBe(first);
    expect(of(tie, "quant").quizResults.bs.at).toBe("2026-10-13T00:00:00Z");
  });
  it("le quiz stocke les scores par niveau (byLevel)", () => {
    const r = res(2);
    const p = recordQuiz({}, "quant", "bs", r, "2026-10-13T00:00:00Z");
    expect(of(p, "quant").quizResults.bs.byLevel).toEqual(r.byLevel);
  });
  it("les opérations ne modifient ni l'entrée ni EMPTY", () => {
    let base = markCompleted({}, "hmm", "a");
    base = toggleBookmark(base, "hmm", "a");
    base = recordQuiz(base, "quant", "bs", res(2), "2026-10-13T00:00:00Z");
    base = markCardSeen(base, "quant", "bs", 1);
    const snapshot = structuredClone(base);
    markCompleted(base, "hmm", "b");
    unmarkCompleted(base, "hmm", "a");
    toggleBookmark(base, "hmm", "a");
    recordQuiz(base, "quant", "bs", res(3), "2026-10-13T02:00:00Z");
    markCardSeen(base, "quant", "bs", 0);
    expect(base).toEqual(snapshot);
    expect(EMPTY).toEqual({ completed: [], bookmarked: [], quizResults: {}, cardsSeen: {} });
  });
});
