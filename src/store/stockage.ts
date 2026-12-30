import type { StateStorage } from "zustand/middleware";

/** Le stockage du navigateur, qui peut être refusé (cookies bloqués) ou plein : le site marche alors sans rien
 *  retenir. Une erreur ici, pendant un rendu, viderait la page. */
export const stockage: StateStorage = {
  getItem: (cle) => { try { return localStorage.getItem(cle); } catch { return null; } },
  setItem: (cle, valeur) => { try { localStorage.setItem(cle, valeur); } catch { /* rien n'est retenu */ } },
  removeItem: (cle) => { try { localStorage.removeItem(cle); } catch { /* rien à retirer */ } },
};
