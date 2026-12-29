import type { ContentSources } from "./load";
import type { CourseManifest, InterviewQuestion, QuizFile } from "./types";

/** Racine PUBLIQUE seulement. Le build public importe ce module : rien du privé n'entre dans son
 *  graphe de modules, et c'est la première des trois gardes anti-fuite. */
export const SOURCES: ContentSources = {
  manifests: import.meta.glob("../../content/*/course.json", { eager: true, import: "default" }) as Record<string, CourseManifest>,
  bodies: import.meta.glob("../../content/*/lessons/*.md", { eager: true, query: "?raw", import: "default" }) as Record<string, string>,
  quizzes: import.meta.glob("../../content/*/quiz/*.json", { eager: true, import: "default" }) as Record<string, QuizFile>,
  interviews: import.meta.glob("../../content/*/interview.json", { eager: true, import: "default" }) as Record<string, InterviewQuestion[]>,
  catalogue: {
    ...import.meta.glob("../../content/_collections.json", { eager: true, import: "default" }),
    ...import.meta.glob("../../content/_competences.json", { eager: true, import: "default" }),
    ...import.meta.glob("../../content/_parcours/*.json", { eager: true, import: "default" }),
  },
  canary: null,
};
