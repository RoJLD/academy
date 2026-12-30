import { Link, useParams } from "react-router-dom";
import { LessonCard } from "../components/academy/LessonCard";
import { getCourse } from "../content/load";
import { enOrdre } from "../content/ordre";
import { tx } from "../content/text";
import { useTitre } from "../hooks/useTitre";
import { useAcademyStore } from "../store/academyStore";
import { useLang } from "../store/langStore";
import { of } from "../store/progress";
import { UI } from "../ui";

export default function CoursePage() {
  const { courseId = "" } = useParams<{ courseId: string }>();
  const course = getCourse(courseId);
  const lang = useLang((s) => s.lang);
  const cp = useAcademyStore((s) => of(s.progress, courseId));
  useTitre(course ? tx(course.manifest.title, lang, course.manifest.lang) : UI.notFound[lang]);

  if (!course) {
    return (
      <div className="max-w-2xl">
        <h2 className="text-2xl font-semibold text-slate-900 mb-2">{UI.notFound[lang]}</h2>
        <Link to="/" className="tap inline-flex items-center text-brand-700 hover:underline">{UI.allCourses[lang]}</Link>
      </div>
    );
  }

  const m = course.manifest;
  const published = m.lessons.filter((l) => l.status === "published");
  // Numéro d'étape global (1..N), dans l'ordre catégorie puis ordre interne.
  const stepById = new Map(enOrdre(m).map((l, i) => [l.id, i + 1] as const));
  const doneCount = published.filter((l) => cp.completed.includes(l.id)).length;

  return (
    <div className="max-w-4xl">
      <h2 className="text-2xl font-semibold text-slate-900 mb-1">{tx(m.title, lang, m.lang)}</h2>
      <p className="text-slate-600 mb-6">{tx(m.description, lang, m.lang)}</p>
      <div className="text-sm text-slate-700 mb-4">
        {UI.completed[lang]}<strong>{doneCount}</strong> / {published.length}
      </div>
      {m.categories.map((cat) => {
        const lessons = m.lessons.filter((l) => l.category === cat.id).sort((a, b) => a.order - b.order);
        if (!lessons.length) return null;
        return (
          <section key={cat.id} className="mb-8">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-3">
              {tx(cat.title, lang, m.lang)}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {lessons.map((l) => {
                const quiz = cp.quizResults[l.id];
                return (
                  <LessonCard
                    key={l.id}
                    to={`/${m.id}/${l.id}`}
                    lesson={{ id: l.id, title: tx(l.title, lang, m.lang), summary: tx(l.summary, lang, m.lang),
                              minutes: l.minutes, difficulty: l.difficulty, status: l.status }}
                    step={stepById.get(l.id)}
                    completed={cp.completed.includes(l.id)}
                    bookmarked={cp.bookmarked.includes(l.id)}
                    quizScore={quiz ? { bestCorrect: quiz.bestCorrect, total: quiz.total } : undefined}
                  />
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
