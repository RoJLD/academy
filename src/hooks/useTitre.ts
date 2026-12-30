import { useEffect } from "react";
import { getTitle } from "../runtimeConfig";

/** Le titre de l'onglet, « Bayes sans se tromper · Academy ». Sans argument, le nom du site seul. */
export function useTitre(titre?: string): void {
  useEffect(() => { document.title = titre ? `${titre} · ${getTitle()}` : getTitle(); }, [titre]);
}
