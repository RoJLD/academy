/** Règle unique du partage, lue par l'app (build privé) et par `scripts/cours.mjs`.
 *
 *  L'original d'un cours vit dans `content-private/`. Le partager en écrit une copie dans `content/`,
 *  et l'inscrit dans `content-private/_partages.json`. Changer la façon de partager, c'est changer ce
 *  fichier et la destination du script, pas les cours.
 */
export interface Partage { le: string; empreinte: string }
export type Partages = Record<string, Partage>;

/** Le `course.json` tel qu'il sort : public, sans `sources` (elles nomment des dossiers privés). */
export function versionPartagee<T extends object>(manifeste: T): T {
  const copie = { ...manifeste, visibility: "public" } as T & { sources?: unknown };
  delete copie.sources;
  return copie;
}
