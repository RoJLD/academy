import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { reunirQuestions, type QuestionPerso } from "../entrainement/perso";
import { stockage } from "./stockage";

interface PersoState {
  questions: QuestionPerso[];
  ajouter: (q: QuestionPerso[]) => void;
  retirer: () => void;
}

/** Les questions apportées par l'élève, dans ce navigateur seulement. La sauvegarde de la progression ne les emporte pas. */
export const usePerso = create<PersoState>()(
  persist(
    (set) => ({
      questions: [],
      ajouter: (q) => set((s) => ({ questions: reunirQuestions(s.questions, q) })),
      retirer: () => set({ questions: [] }),
    }),
    { name: "academia-mes-questions", storage: createJSONStorage(() => stockage), version: 1 },
  ),
);
