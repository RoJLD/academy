import { Link } from "react-router-dom";
import { Sauvegarde } from "../components/accueil/Sauvegarde";
import { TEXTE } from "../components/entrainement/textes";
import { groupByCollection } from "../content/group";
import { CATALOGUE, COURSES, getCourse } from "../content/load";
import { aReprendre } from "../content/ordre";
import { tx } from "../content/text";
import { useTitre } from "../hooks/useTitre";
import { useAcademyStore } from "../store/academyStore";
import { useBesoin } from "../store/besoinsStore";
import { useLang } from "../store/langStore";
import { of } from "../store/progress";
import { UI } from "../ui";

export default function CoursesPage() {
  const lang = useLang((s) => s.lang);
  const sansChrono = useBesoin("sans-chrono");
  const progress = useAcademyStore((s) => s.progress);
  const derniere = useAcademyStore((s) => s.derniere);
  const cours = derniere ? getCourse(derniere.cours)?.manifest : undefined;
  const lecon = cours && aReprendre(cours, derniere!.lecon, of(progress, cours.id).completed);
  useTitre();
  return (
    <div className="max-w-4xl">
      <h2 className="text-2xl font-semibold text-slate-900 mb-1">Academy</h2>
      <p className="text-slate-600 mb-6">{UI.coursesIntro[lang]}</p>
      {cours && lecon && (
        <Link to={`/${cours.id}/${lecon.id}`} className="block p-4 mb-4 border rounded-md border-brand-400 bg-white hover:shadow-sm">
          <h3 className="font-semibold text-base mb-1">{UI.resume[lang]}</h3>
          <p className="text-sm text-slate-600">{tx(lecon.title, lang, cours.lang)} · {tx(cours.title, lang, cours.lang)}</p>
        </Link>
      )}
      <Link to="/entrainement" className="block p-4 mb-8 border rounded-md border-slate-200 bg-white hover:border-brand-400 hover:shadow-sm">
        <h3 className="font-semibold text-base mb-1">{(sansChrono ? TEXTE.titreSansChrono : TEXTE.titre)[lang]}</h3>
        <p className="text-sm text-slate-600">{(sansChrono ? TEXTE.introSansChrono : TEXTE.intro)[lang]}</p>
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
      <Sauvegarde lang={lang} />
      <Link to="/essai" className="tap mt-6 inline-flex items-center text-brand-700 underline">{UI.feedback[lang]}</Link>
    </div>
  );
}
