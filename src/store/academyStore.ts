import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { QuizResult } from "../components/academy/scoreQuiz";
import * as P from "./progress";
import { stockage } from "./stockage";

interface AcademyState {
  progress: P.Progress;
  /** La dernière leçon ouverte, pour la reprendre depuis l'accueil. */
  derniere: { cours: string; lecon: string } | null;
  ouvrir: (courseId: string, lessonId: string) => void;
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
      derniere: null,
      ouvrir: (cours, lecon) => set({ derniere: { cours, lecon } }),
      markCompleted: (c, l) => set((s) => ({ progress: P.markCompleted(s.progress, c, l) })),
      unmarkCompleted: (c, l) => set((s) => ({ progress: P.unmarkCompleted(s.progress, c, l) })),
      toggleBookmark: (c, l) => set((s) => ({ progress: P.toggleBookmark(s.progress, c, l) })),
      recordQuizResult: (c, l, r) =>
        set((s) => ({ progress: P.recordQuiz(s.progress, c, l, r, new Date().toISOString()) })),
      markCardSeen: (c, l, i) => set((s) => ({ progress: P.markCardSeen(s.progress, c, l, i) })),
    }),
    { name: "academia-progress", storage: createJSONStorage(() => stockage), version: 1 },
  ),
);
