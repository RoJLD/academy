import { useId, useState } from "react";
import type { Exercise } from "../../content/markdown";
import { useLang } from "../../store/langStore";
import { PythonRunner, QUIET } from "./PythonRunner";

const TEXT = {
  title: { fr: "À toi de coder", en: "Your turn to code" },
  reset: { fr: "Remettre le code de départ", en: "Reset the code" },
  show: { fr: "Voir une solution", en: "Show a solution" },
  hide: { fr: "Cacher la solution", en: "Hide the solution" },
} as const;

/** Exercice de code d'une leçon : une zone de texte, Python dans la page, des tests qui répondent. */
export function PythonExercise({ starter, tests, solution }: Exercise) {
  const lang = useLang((s) => s.lang);
  const [code, setCode] = useState(starter);
  const [shown, setShown] = useState(false);
  const id = useId();
  return (
    <section className="my-6 rounded-lg border border-slate-200 bg-white p-4" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className="mb-3 font-semibold text-slate-900">{TEXT.title[lang]}</h3>
      <PythonRunner id={id} code={code} setCode={setCode} tests={tests}>
        <button type="button" onClick={() => setCode(starter)} className={QUIET}>{TEXT.reset[lang]}</button>
        <button type="button" onClick={() => setShown((s) => !s)} aria-expanded={shown} className={QUIET}>{TEXT[shown ? "hide" : "show"][lang]}</button>
      </PythonRunner>
      {shown && <pre className="mt-3 overflow-x-auto rounded bg-slate-900 p-3 text-sm text-slate-100"><code>{solution}</code></pre>}
    </section>
  );
}
