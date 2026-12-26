import type { Collection } from "./catalogue";
import type { CoursePack } from "./types";

export interface CourseGroup { collection: Collection | null; courses: CoursePack[] }

/** Cours rangés par collection, dans l'ordre du catalogue. Une collection vide n'apparaît pas ; un cours
 *  sans collection (format 1) va dans un dernier groupe, jamais perdu. */
export function groupByCollection(courses: CoursePack[], collections: Collection[]): CourseGroup[] {
  const connues = new Set(collections.map((c) => c.id));
  const groupes: CourseGroup[] = collections.map((collection) => ({
    collection, courses: courses.filter((c) => c.manifest.collection === collection.id),
  }));
  groupes.push({ collection: null, courses: courses.filter((c) => !connues.has(c.manifest.collection ?? "")) });
  return groupes.filter((g) => g.courses.length > 0);
}
