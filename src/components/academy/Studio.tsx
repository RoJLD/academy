import { useId, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useTitre } from "../../hooks/useTitre";
import { useLang } from "../../store/langStore";
import { PythonRunner, QUIET } from "./PythonRunner";

const TEXT = {
  back: { fr: "← Retour à la leçon", en: "← Back to the lesson" },
  code: { fr: "Le même calcul en Python", en: "The same computation in Python" },
  linked: { fr: "Le code suit les réglages de la démo.", en: "The code follows the demo's settings." },
  edited: { fr: "Tu as changé le code : il ne suit plus les réglages.", en: "You changed the code: it no longer follows the settings." },
  follow: { fr: "Reprendre les réglages de la démo", en: "Use the demo's settings again" },
} as const;

/** Un studio : une scène en grand (`children`), et à côté le même calcul en Python, qui suit ses réglages. */
export function Studio({ title, lesson, code, children }: { title: string; lesson: string; code: string; children: ReactNode }) {
  const lang = useLang((s) => s.lang);
  useTitre(title);
  const [edited, setEdited] = useState<string | null>(null);
  const id = useId();
  return (
    <div className="max-w-7xl">
      <Link to={lesson} className="tap inline-flex items-center text-sm text-brand-700 hover:underline">{TEXT.back[lang]}</Link>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">{title}</h1>
      <div className="grid items-start gap-x-6 xl:grid-cols-2">
        <div className="min-w-0">{children}</div>
        <section className="my-6 min-w-0 rounded-lg border border-slate-200 bg-white p-4" aria-labelledby={`${id}-title`}>
          <h2 id={`${id}-title`} className="font-semibold text-slate-900">{TEXT.code[lang]}</h2>
          <p className="mb-3 text-sm text-slate-600">{TEXT[edited === null ? "linked" : "edited"][lang]}</p>
          <PythonRunner id={id} code={edited ?? code} setCode={setEdited}>
            {edited !== null && <button type="button" onClick={() => setEdited(null)} className={QUIET}>{TEXT.follow[lang]}</button>}
          </PythonRunner>
        </section>
      </div>
    </div>
  );
}
