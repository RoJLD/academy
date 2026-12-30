import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { stockage } from "./stockage";

/** Ce qui aide la personne à apprendre. Les noms sont ceux que Vitalité donne aux mêmes besoins. */
export const BESOINS = ["sans-chrono", "exemple-d-abord", "texte-aere"] as const;
export type Besoin = (typeof BESOINS)[number];

interface BesoinsState { coches: Besoin[]; basculer: (b: Besoin) => void }

/** Les besoins cochés, dans ce navigateur seulement. La sauvegarde de la progression ne les emporte pas : ils peuvent en
 *  dire long sur quelqu'un, et le fichier se partage. index.html relit cette clé avant le premier rendu. */
export const useBesoins = create<BesoinsState>()(
  persist(
    (set) => ({
      coches: [],
      basculer: (b) => set((s) => ({ coches: s.coches.includes(b) ? s.coches.filter((x) => x !== b) : [...s.coches, b] })),
    }),
    { name: "academia-besoins", storage: createJSONStorage(() => stockage), version: 1 },
  ),
);

export const useBesoin = (b: Besoin): boolean => useBesoins((s) => s.coches.includes(b));
