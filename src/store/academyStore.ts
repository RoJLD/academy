import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { QuizResult } from "../components/academy/scoreQuiz";
import * as P from "./progress";

interface AcademyState {
  progress: P.Progress;
  markCompleted: (courseId: string, lessonId: string) => void;
  unmarkCompleted: (courseId: string, lessonId: string) => void;
  toggleBookmark: (courseId: string, lessonId: string) => void;
  recordQuizResult: (courseId: string, lessonId: string, result: QuizResult) => void;
  markCardSeen: (courseId: string, lessonId: string, index: number) => void;
}

/** Progression de l'Academy, rangée par cours, dans ce navigateur seulement. */
export const useAcademyStore = create<AcademyState>()(
  persist(
    (set) => ({
      progress: {},
      markCompleted: (c, l) => set((s) => ({ progress: P.markCompleted(s.progress, c, l) })),
      unmarkCompleted: (c, l) => set((s) => ({ progress: P.unmarkCompleted(s.progress, c, l) })),
      toggleBookmark: (c, l) => set((s) => ({ progress: P.toggleBookmark(s.progress, c, l) })),
      recordQuizResult: (c, l, r) =>
        set((s) => ({ progress: P.recordQuiz(s.progress, c, l, r, new Date().toISOString()) })),
      markCardSeen: (c, l, i) => set((s) => ({ progress: P.markCardSeen(s.progress, c, l, i) })),
    }),
    { name: "academia-progress", storage: createJSONStorage(() => localStorage), version: 1 },
  ),
);
