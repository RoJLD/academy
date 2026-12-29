import { useState } from "react";
import { useAcademyStore } from "../../store/academyStore";
import { useLang } from "../../store/langStore";
import { of } from "../../store/progress";
import { UI } from "../../ui";
import type { LessonQuiz } from "./lessonQuiz";
import { QuizRunner } from "./QuizRunner";
import { StudyDeck } from "./StudyDeck";

function tabCls(active: boolean): string {
  return (
    "px-3 py-1.5 rounded text-sm font-medium " +
    (active ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200")
  );
}

/** Fin de leçon : deck de flashcards (cartes vues comptées) et quiz noté (textes déjà résolus). */
export function LessonAssessment({ courseId, lessonId, quiz }: { courseId: string; lessonId: string; quiz: LessonQuiz }) {
  const [tab, setTab] = useState<"deck" | "quiz">(quiz.flashcards.length > 0 ? "deck" : "quiz");
  const lang = useLang((s) => s.lang);
  const seen = useAcademyStore((s) => (of(s.progress, courseId).cardsSeen[lessonId] ?? []).length);
  const markCardSeen = useAcademyStore((s) => s.markCardSeen);
  return (
    <div className="mt-10 pt-6 border-t border-slate-200">
      <h2 className="text-xl font-semibold text-slate-900 mb-1">{UI.checkTitle[lang]}</h2>
      <p className="text-sm text-slate-500 mb-4">{UI.checkIntro[lang]}</p>
      <div className="flex gap-2 mb-4">
        {quiz.flashcards.length > 0 && (
          <button type="button" onClick={() => setTab("deck")} className={tabCls(tab === "deck")}>
            {UI.deck[lang]} · {seen}/{quiz.flashcards.length} {UI.seen[lang]}
          </button>
        )}
        <button type="button" onClick={() => setTab("quiz")} className={tabCls(tab === "quiz")}>
          {UI.quiz[lang]} ({quiz.questions.length})
        </button>
      </div>
      {tab === "deck" ? (
        <StudyDeck cards={quiz.flashcards} onSeen={(i) => markCardSeen(courseId, lessonId, i)} />
      ) : (
        <QuizRunner courseId={courseId} lessonId={lessonId} questions={quiz.questions} />
      )}
    </div>
  );
}
