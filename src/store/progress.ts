import type { CogLevel } from "../components/academy/lessonQuiz";
import type { QuizResult } from "../components/academy/scoreQuiz";

export interface StoredQuizResult {
  bestCorrect: number;
  total: number;
  byLevel: Record<CogLevel, { correct: number; total: number }>;
  missedConcepts: string[];
  /** Date ISO de la meilleure tentative. */
  at: string;
}

export interface CourseProgress {
  completed: string[];
  bookmarked: string[];
  quizResults: Record<string, StoredQuizResult>;
  /** lessonId -> indices des flashcards dont la réponse a été révélée. */
  cardsSeen: Record<string, number[]>;
}

/** Progression rangée par identifiant de cours. */
export type Progress = Record<string, CourseProgress>;

export const EMPTY: CourseProgress = Object.freeze({
  completed: [], bookmarked: [], quizResults: {}, cardsSeen: {},
}) as CourseProgress;

export function of(p: Progress, courseId: string): CourseProgress {
  return p[courseId] ?? EMPTY;
}

function put(p: Progress, courseId: string, next: CourseProgress): Progress {
  return { ...p, [courseId]: next };
}

export function markCompleted(p: Progress, courseId: string, lessonId: string): Progress {
  const cp = of(p, courseId);
  return cp.completed.includes(lessonId) ? p : put(p, courseId, { ...cp, completed: [...cp.completed, lessonId] });
}

export function unmarkCompleted(p: Progress, courseId: string, lessonId: string): Progress {
  const cp = of(p, courseId);
  if (!cp.completed.includes(lessonId)) return p;
  return put(p, courseId, { ...cp, completed: cp.completed.filter((x) => x !== lessonId) });
}

export function toggleBookmark(p: Progress, courseId: string, lessonId: string): Progress {
  const cp = of(p, courseId);
  const bookmarked = cp.bookmarked.includes(lessonId)
    ? cp.bookmarked.filter((x) => x !== lessonId)
    : [...cp.bookmarked, lessonId];
  return put(p, courseId, { ...cp, bookmarked });
}

export function recordQuiz(p: Progress, courseId: string, lessonId: string, r: QuizResult, at: string): Progress {
  const cp = of(p, courseId);
  const prev = cp.quizResults[lessonId];
  if (prev && prev.bestCorrect >= r.correct) return p;
  const stored: StoredQuizResult = {
    bestCorrect: r.correct, total: r.total, byLevel: r.byLevel, missedConcepts: r.missedConcepts, at,
  };
  return put(p, courseId, { ...cp, quizResults: { ...cp.quizResults, [lessonId]: stored } });
}

export function markCardSeen(p: Progress, courseId: string, lessonId: string, index: number): Progress {
  const cp = of(p, courseId);
  const seen = cp.cardsSeen[lessonId] ?? [];
  if (seen.includes(index)) return p;
  return put(p, courseId, { ...cp, cardsSeen: { ...cp.cardsSeen, [lessonId]: [...seen, index] } });
}
