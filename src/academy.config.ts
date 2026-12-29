// Valeurs d'identité de l'Academy commune. Le contenu des cours vit dans
// content/<cours>/ (paquets validés au build), pas ici.

export interface AcademyConfig {
  /** Title shown in the sidebar. */
  title: string;
  /**
   * Base URL of a full HMM Studio deployment. When set, lessons that ship a
   * topology preset show an "Open in HMM Studio" link pointing at
   * `${studioUrl}/topology`. Empty string => link hidden (le studio n'est pas déployé publiquement).
   */
  studioUrl: string;
}

export const DEFAULT_CONFIG: AcademyConfig = {
  title: "Academy",
  studioUrl: "",
};
