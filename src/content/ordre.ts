import type { CourseManifest, LessonEntry } from "./types";

/** Les leçons d'un cours dans l'ordre où on les suit : par catégorie, puis par rang. */
export const enOrdre = (m: CourseManifest): LessonEntry[] =>
  m.categories.flatMap((cat) => m.lessons.filter((l) => l.category === cat.id).sort((a, b) => a.order - b.order));

/** La leçon où reprendre : la dernière ouverte ou, si elle est terminée, la première qui reste après elle, puis
 *  avant. `null` si le cours est fini ou si la leçon n'existe plus. */
export function aReprendre(m: CourseManifest, derniere: string, terminees: string[]): LessonEntry | null {
  const publiees = enOrdre(m).filter((l) => l.status === "published");
  const i = publiees.findIndex((l) => l.id === derniere);
  if (i < 0) return null;
  return [...publiees.slice(i), ...publiees.slice(0, i)].find((l) => !terminees.includes(l.id)) ?? null;
}
