import { Link } from "react-router-dom";
import { TEXTE } from "../components/entrainement/textes";
import { groupByCollection } from "../content/group";
import { CATALOGUE, COURSES } from "../content/load";
import { tx } from "../content/text";
import { useAcademyStore } from "../store/academyStore";
import { useLang } from "../store/langStore";
import { of } from "../store/progress";
import { UI } from "../ui";

export default function CoursesPage() {
  const lang = useLang((s) => s.lang);
  const progress = useAcademyStore((s) => s.progress);
  return (
    <div className="max-w-4xl">
      <h2 className="text-2xl font-semibold text-slate-900 mb-1">Academy</h2>
      <p className="text-slate-600 mb-6">{UI.coursesIntro[lang]}</p>
      <Link to="/entrainement" className="block p-4 mb-8 border rounded-md border-slate-200 bg-white hover:border-brand-400 hover:shadow-sm">
        <h3 className="font-semibold text-base mb-1">{TEXTE.titre[lang]}</h3>
        <p className="text-sm text-slate-600">{TEXTE.intro[lang]}</p>
      </Link>
      {groupByCollection(COURSES, CATALOGUE.collections).map(({ collection, courses }) => (
        <section key={collection?.id ?? "autres"} className="mb-8" aria-label={collection ? tx(collection.title, lang) : UI.otherCourses[lang]}>
          <h3 className="text-lg font-semibold text-slate-900">{collection ? tx(collection.title, lang) : UI.otherCourses[lang]}</h3>
          {collection && <p className="text-sm text-slate-600 mb-3">{tx(collection.description, lang)}</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courses.map(({ manifest: m, visibility }) => {
              const published = m.lessons.filter((l) => l.status === "published");
              const done = published.filter((l) => of(progress, m.id).completed.includes(l.id)).length;
              return (
                <Link key={m.id} to={`/${m.id}`}
                      className="block p-4 border rounded-md border-slate-200 bg-white hover:border-brand-400 hover:shadow-sm">
                  <h4 className="font-semibold text-base mb-1">{tx(m.title, lang, m.lang)}</h4>
                  <p className="text-sm text-slate-600 mb-2">{tx(m.description, lang, m.lang)}</p>
                  <p className="text-xs text-slate-500">
                    {visibility === "private" && <strong>{UI.privateCourse[lang]} · </strong>}
                    {published.length} {UI.lessons[lang]} · {UI.completed[lang]}{done}/{published.length}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
