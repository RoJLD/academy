import type { ContentSources } from "./load";
import type { Partages } from "./partage";
import type { CourseManifest, InterviewQuestion, QuizFile } from "./types";

const canari = Object.values(
  import.meta.glob("../../content-private/_canari.json", { eager: true, import: "default" }) as Record<string, { jeton: string }>,
)[0];

const partages = Object.values(
  import.meta.glob("../../content-private/_partages.json", { eager: true, import: "default" }) as Record<string, Partages>,
)[0];

/** Les DEUX racines, plus le canari. Résolu seulement par `vite build --mode private` et par les tests. */
export const SOURCES: ContentSources = {
  manifests: import.meta.glob(["../../content/*/course.json", "../../content-private/*/course.json"], { eager: true, import: "default" }) as Record<string, CourseManifest>,
  bodies: import.meta.glob(["../../content/*/lessons/*.md", "../../content-private/*/lessons/*.md"], { eager: true, query: "?raw", import: "default" }) as Record<string, string>,
  quizzes: import.meta.glob(["../../content/*/quiz/*.json", "../../content-private/*/quiz/*.json"], { eager: true, import: "default" }) as Record<string, QuizFile>,
  interviews: import.meta.glob(["../../content/*/interview.json", "../../content-private/*/interview.json"], { eager: true, import: "default" }) as Record<string, InterviewQuestion[]>,
  catalogue: {
    ...import.meta.glob("../../content/_collections.json", { eager: true, import: "default" }),
    ...import.meta.glob("../../content/_competences.json", { eager: true, import: "default" }),
    ...import.meta.glob("../../content/_parcours/*.json", { eager: true, import: "default" }),
    ...import.meta.glob("../../content-private/_collections.json", { eager: true, import: "default" }),
    ...import.meta.glob("../../content-private/_competences.json", { eager: true, import: "default" }),
    ...import.meta.glob("../../content-private/_parcours/*.json", { eager: true, import: "default" }),
  },
  canary: canari?.jeton ?? null,
  partages: partages ?? {},
};
