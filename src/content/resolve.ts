import type { LessonQuiz } from "../components/academy/lessonQuiz";
import { tx } from "./text";
import type { Lang, QuizFile } from "./types";

/** Quiz d'un paquet vers la forme affichée par QuizRunner et StudyDeck (textes résolus). */
export function resolveQuiz(q: QuizFile, lang: Lang, base?: Lang): LessonQuiz {
  return {
    flashcards: q.flashcards.map((f) => ({ level: f.level, front: tx(f.front, lang, base), back: tx(f.back, lang, base) })),
    questions: q.questions.map((x) => ({
      level: x.level,
      prompt: tx(x.prompt, lang, base),
      options: x.options.map((o) => tx(o, lang, base)),
      correct: x.correct,
      concept: tx(x.concept, lang, base),
      explanation: tx(x.explanation, lang, base),
    })),
  };
}
