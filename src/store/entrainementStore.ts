import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { ajouter } from "../entrainement/seance";
import { stockage } from "./stockage";
import type { Epreuve, Reponse } from "../entrainement/types";

interface EntrainementState {
  reponses: Reponse[];
  epreuves: Epreuve[];
  noter: (r: Reponse) => void;
  noterEpreuve: (e: Epreuve) => void;
  effacer: () => void;
}

/** Chaque réponse de l'entraîneur et chaque épreuve, dans ce navigateur seulement. */
export const useEntrainement = create<EntrainementState>()(
  persist(
    (set) => ({
      reponses: [],
      epreuves: [],
      noter: (r) => set((s) => ({ reponses: ajouter(s.reponses, r) })),
      noterEpreuve: (e) => set((s) => ({ epreuves: [...s.epreuves, e] })),
      effacer: () => set({ reponses: [], epreuves: [] }),
    }),
    { name: "academia-entrainement", storage: createJSONStorage(() => stockage), version: 1 },
  ),
);
