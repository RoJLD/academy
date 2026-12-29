import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Lang } from "../content/types";

interface LangState {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

/** Langue de l'interface et du contenu affiché ; français par défaut, comme le site. */
export const useLang = create<LangState>()(
  persist((set) => ({ lang: "fr", setLang: (lang) => set({ lang }) }),
          { name: "academia-lang", storage: createJSONStorage(() => localStorage), version: 1 }),
);
