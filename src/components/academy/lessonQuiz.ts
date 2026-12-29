// Formes affichées par QuizRunner, StudyDeck et Flashcard : textes déjà résolus dans une langue.
// Les données des quiz vivent dans content/<cours>/quiz/*.json (resolveQuiz).

export type CogLevel = "Recall" | "Apply" | "Analyze";

export interface Flashcard {
  front: string;
  back: string;
  level: CogLevel;
}

export interface QuizQuestion {
  prompt: string;
  options: string[];
  correct: number; // index into options
  level: CogLevel;
  explanation: string;
  concept: string;
}

export interface LessonQuiz {
  flashcards: Flashcard[];
  questions: QuizQuestion[];
}
