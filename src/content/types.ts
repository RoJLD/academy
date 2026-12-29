// Format des paquets de cours de l'Academy.

export type Lang = "fr" | "en";
/** Un texte : une chaîne (dans la langue de base du cours) ou {fr, en} (au moins une des deux). */
export type Txt = string | { fr?: string; en?: string };
export type CogLevel = "Recall" | "Apply" | "Analyze";
export type Difficulty = "Beginner" | "Intermediate" | "Advanced" | "Expert";
export type Visibility = "public" | "private";
export type Level = "fondamental" | "intermediaire" | "avance" | "expert";

export interface Prerequisites { blocking: string[]; recommended: string[] }
export interface CourseCompetences { targets: string[]; assesses: string[] }

export type LabPlatform = "pc" | "serveur-ssh" | "ssh-edge" | "telephone" | "physique"
  | "labo-jetable" | "worktree" | "papier";
export type LabFlag = "lecture" | "mute" | "destructif" | "irreversible" | "message" | "squelette" | "a-verifier";

export interface Lab {
  title: Txt;
  platform: LabPlatform;
  flags: LabFlag[];
  /** Nom d'un human-test de docs/governance/human-tests/ (sans `.md`). Jamais dans un cours public. */
  ref?: string;
}

export interface CourseCategory {
  id: string;
  title: Txt;
}

/** Même forme que NotebookRef (components/academy/NotebookLink.tsx). */
export interface NotebookLinkData {
  filename: string;
  title: string;
  description: string;
}

export interface LessonEntry {
  id: string;
  category: string;
  order: number;
  minutes: number;
  difficulty: Difficulty;
  status: "published" | "planned";
  title: Txt;
  summary: Txt;
  /** `markdown` (défaut) : corps dans lessons/<id>.<lang>.md ; `component` : leçon TSX du registre. */
  kind?: "markdown" | "component";
  /** Clé du registre COMPONENT_LESSONS, pour kind = component. */
  component?: string;
  presetTopologyYaml?: string;
  notebookLink?: NotebookLinkData;
  labs?: Lab[];
  /** Date de mesure de l'état cité (AAAA-MM-JJ). */
  measured_at?: string;
}

export interface CourseManifest {
  id: string;
  format: 1 | 2;
  /** Langue des textes donnés en chaîne simple. */
  lang?: Lang;
  /** Format 2 : obligatoire, et doit valoir la racine qui porte le cours. */
  visibility?: Visibility;
  level?: Level;
  collection?: string;
  prerequisites?: Prerequisites;
  competences?: CourseCompetences;
  tags?: string[];
  /** Chemins d'inspiration ; refusés dans un cours public (ils nomment l'intérieur du dépôt). */
  sources?: string[];
  title: Txt;
  description: Txt;
  categories: CourseCategory[];
  lessons: LessonEntry[];
}

export interface FlashcardData {
  level: CogLevel;
  front: Txt;
  back: Txt;
}

export interface QuestionData {
  level: CogLevel;
  prompt: Txt;
  options: Txt[];
  correct: number;
  concept: Txt;
  explanation: Txt;
  /** Compétence du référentiel évaluée par cette question (format 2). */
  competence?: string;
}

export interface QuizFile {
  flashcards: FlashcardData[];
  questions: QuestionData[];
}

/** Question type d'entretien. Jamais de réponse personnelle. */
export interface InterviewQuestion {
  id: string;
  type: "rh" | "technique" | "cas";
  theme: Txt;
  prompt: Txt;
  evaluates: Txt[];
  structure: Txt;
  pitfalls: Txt[];
  /** Seulement pour type = technique. */
  model_answer?: Txt;
  level: CogLevel;
}

export interface CoursePack {
  /** Nom du dossier sous content/ ; doit valoir manifest.id. */
  dir: string;
  /** Racine qui porte le cours : `content/` -> public, `content-private/` -> private. */
  visibility: Visibility;
  manifest: CourseManifest;
  /** lessonId -> langue -> markdown. */
  lessonBodies: Record<string, Partial<Record<Lang, string>>>;
  /** lessonId -> quiz. */
  quizzes: Record<string, QuizFile>;
  interview?: InterviewQuestion[];
}
