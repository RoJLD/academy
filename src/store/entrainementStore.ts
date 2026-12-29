import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { ajouter } from "../entrainement/seance";
import type { Reponse } from "../entrainement/types";

interface EntrainementState {
  reponses: Reponse[];
  noter: (r: Reponse) => void;
  effacer: () => void;
}

/** Chaque réponse de l'entraîneur, dans ce navigateur seulement. */
export const useEntrainement = create<EntrainementState>()(
  persist(
    (set) => ({
      reponses: [],
      noter: (r) => set((s) => ({ reponses: ajouter(s.reponses, r) })),
      effacer: () => set({ reponses: [] }),
    }),
    { name: "academia-entrainement", storage: createJSONStorage(() => localStorage), version: 1 },
  ),
);
