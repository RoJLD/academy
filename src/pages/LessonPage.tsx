import { useEffect, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { LessonAssessment } from "../components/academy/LessonAssessment";
import { MarkdownLesson } from "../components/academy/MarkdownLesson";
import { NotebookLink } from "../components/academy/NotebookLink";
import { TryInStudioLink } from "../components/TryInStudioLink";
import { getCourse } from "../content/load";
import { COMPONENT_LESSONS } from "../content/registry";
import { resolveQuiz } from "../content/resolve";
import { pick, tx } from "../content/text";
import { useAcademyStore } from "../store/academyStore";
import { useLang } from "../store/langStore";
import { of } from "../store/progress";
import { UI } from "../ui";

export default function LessonPage() {
  const { courseId = "", lessonId = "" } = useParams<{ courseId: string; lessonId: string }>();
  const course = getCourse(courseId);
  const lang = useLang((s) => s.lang);
  const cp = useAcademyStore((s) => of(s.progress, courseId));
  const markCompleted = useAcademyStore((s) => s.markCompleted);
  const unmarkCompleted = useAcademyStore((s) => s.unmarkCompleted);
  const lesson = course?.manifest.lessons.find((l) => l.id === lessonId);

  // Le routeur garde la position de défilement : une nouvelle leçon s'ouvre en haut.
  useEffect(() => { window.scrollTo(0, 0); }, [courseId, lessonId]);

  if (!course || !lesson) {
    return (
      <div className="max-w-2xl">
        <h2 className="text-2xl font-semibold text-slate-900 mb-2">{UI.notFound[lang]}</h2>
        <Link to={course ? `/${course.manifest.id}` : "/"} className="tap inline-flex items-center text-brand-700 hover:underline">
          {course ? UI.backToCourse[lang] : UI.allCourses[lang]}
        </Link>
      </div>
    );
  }

  const m = course.manifest;
  const base = m.lang;
  const title = tx(lesson.title, lang, base);
  const back = <Link to={`/${m.id}`} className="tap inline-flex items-center text-brand-700 hover:underline text-sm">{UI.backToCourse[lang]}</Link>;

  if (lesson.status === "planned") {
    return (
      <div className="max-w-2xl">
        {back}
        <h2 className="text-2xl font-semibold text-slate-900 mb-2 mt-2">{title}</h2>
        <p className="text-slate-600">{UI.planned[lang]} {tx(lesson.summary, lang, base)}</p>
      </div>
    );
  }

  let body: ReactNode = null;
  let fallback = false;
  if (lesson.kind === "component") {
    const Body = lesson.component ? COMPONENT_LESSONS[lesson.component] : undefined;
    body = Body ? <Body /> : null;
    fallback = base !== undefined && base !== lang;
  } else {
    const picked = pick(course.lessonBodies[lesson.id] ?? {}, lang);
    body = <MarkdownLesson source={picked.text} />;
    fallback = picked.fallback;
  }

  const ordered = m.categories.flatMap((cat) =>
    m.lessons.filter((l) => l.category === cat.id && l.status === "published").sort((a, b) => a.order - b.order));
  const idx = ordered.findIndex((l) => l.id === lesson.id);
  const prev = idx > 0 ? ordered[idx - 1] : null;
  const next = idx >= 0 && idx < ordered.length - 1 ? ordered[idx + 1] : null;
  const isDone = cp.completed.includes(lesson.id);
  const quizFile = course.quizzes[lesson.id];

  return (
    <div className="max-w-3xl">
      {back}
      <div className="mt-2 mb-6">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">{title}</h1>
        <p className="text-slate-500 text-sm">
          {UI.estimated[lang]}{lesson.minutes} min · {UI.difficulty[lang]}{lesson.difficulty}
        </p>
        {fallback && <p className="text-xs text-slate-500 italic mt-1">{UI.otherLang[lang]}</p>}
      </div>

      <TryInStudioLink yaml={lesson.presetTopologyYaml} />

      <div className="text-slate-800 leading-relaxed">{body}</div>

      {lesson.notebookLink && <NotebookLink notebook={lesson.notebookLink} />}

      {/* La clé remonte le bloc à chaque leçon et à chaque langue : onglet, réponses et score repartent à zéro. */}
      {quizFile && (
        <LessonAssessment key={`${m.id}/${lesson.id}/${lang}`} courseId={m.id} lessonId={lesson.id}
                          quiz={resolveQuiz(quizFile, lang, base)} />
      )}

      <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
        <button
          type="button"
          onClick={() => (isDone ? unmarkCompleted(m.id, lesson.id) : markCompleted(m.id, lesson.id))}
          className={"px-4 py-2 rounded text-sm font-medium " +
            (isDone ? "bg-green-100 text-green-800 hover:bg-green-200" : "bg-brand-600 text-white hover:bg-brand-700")}
        >
          {isDone ? UI.done[lang] : UI.markDone[lang]}
        </button>
        <div className="flex flex-col items-start gap-3 text-sm md:flex-row md:items-center">
          {prev && <Link to={`/${m.id}/${prev.id}`} className="tap inline-flex items-center text-brand-700 hover:underline">← {tx(prev.title, lang, base)}</Link>}
          {next && <Link to={`/${m.id}/${next.id}`} className="tap inline-flex items-center text-brand-700 hover:underline">{tx(next.title, lang, base)} →</Link>}
        </div>
      </div>
    </div>
  );
}
