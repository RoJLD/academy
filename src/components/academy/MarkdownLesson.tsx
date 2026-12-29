import type { ComponentType } from "react";
import ReactMarkdown from "react-markdown";
import { splitWidgets } from "../../content/markdown";
import { WIDGETS } from "../../content/registry";
import { LessonVideo } from "./LessonVideo";
import { PythonExercise } from "./PythonExercise";

// Mise en forme par sélecteurs descendants (variantes arbitraires de Tailwind) : pas de surcharge
// des composants de react-markdown, qui transmettraient leur prop `node` au DOM.
const PROSE =
  "lesson-content text-slate-800 leading-relaxed [&_p]:mb-4 [&_a]:text-brand-700 [&_a]:underline " +
  "[&_h2]:text-xl [&_h2]:font-semibold [&_h2]:mt-8 [&_h2]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 " +
  "[&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4 [&_code]:font-mono [&_code]:text-sm " +
  "[&_pre]:mb-4 [&_pre]:overflow-x-auto [&_pre]:rounded [&_pre]:border [&_pre]:border-slate-700 [&_pre]:bg-slate-900 [&_pre]:p-3 [&_pre]:text-slate-100";

/** Corps d'une leçon markdown. Sans HTML brut (pas de rehype-raw) ; react-markdown neutralise les
 *  liens javascript:. Les widgets du registre s'insèrent à leur ligne `::widget[Nom]`, les exercices
 *  de code à leurs trois blocs ```python exercice, tests et solution, les vidéos à leur bloc ```video nom. */
export function MarkdownLesson({ source, widgets = WIDGETS }: { source: string; widgets?: Record<string, ComponentType> }) {
  return (
    <div className={PROSE}>
      {splitWidgets(source).map((s, i) => {
        if (s.kind === "widget") {
          const Widget = widgets[s.name];
          return Widget ? <Widget key={i} /> : null;
        }
        if (s.kind === "exercise") {
          return <PythonExercise key={s.starter} starter={s.starter} tests={s.tests} solution={s.solution} />;
        }
        if (s.kind === "video") return <LessonVideo key={s.name} name={s.name} title={s.title} transcript={s.transcript} />;
        return <ReactMarkdown key={i}>{s.text}</ReactMarkdown>;
      })}
    </div>
  );
}
