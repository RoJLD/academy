import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { Exercise } from "../../content/markdown";
import type { CodeError, RunResult } from "../../python/harness";
import type { Reply, Request } from "../../python/python.worker";
import { useLang } from "../../store/langStore";

/** Au-delà, on arrête : une boucle sans fin ne doit pas garder le processeur. */
const LIMIT_MS = 20_000;

const TEXT = {
  title: { fr: "À toi de coder", en: "Your turn to code" },
  editor: { fr: "Ton code Python", en: "Your Python code" },
  keys: { fr: "Tab indente. Échap puis Tab sort de la zone.", en: "Tab indents. Escape then Tab leaves the box." },
  run: { fr: "Exécuter", en: "Run" },
  stop: { fr: "Arrêter", en: "Stop" },
  reset: { fr: "Remettre le code de départ", en: "Reset the code" },
  show: { fr: "Voir une solution", en: "Show a solution" },
  hide: { fr: "Cacher la solution", en: "Hide the solution" },
  size: {
    fr: "Python se charge au premier lancement (environ 6 Mo) et tourne dans ton navigateur : ton code n'est envoyé nulle part.",
    en: "Python loads on the first run (about 6 MB) and runs in your browser: your code is sent nowhere.",
  },
  loading: { fr: "Chargement de Python…", en: "Loading Python…" },
  running: { fr: "Exécution…", en: "Running…" },
  stopped: { fr: "Arrêté.", en: "Stopped." },
  tooLong: { fr: "Arrêté après 20 secondes : y a-t-il une boucle sans fin ?", en: "Stopped after 20 seconds: is there an endless loop?" },
  failed: { fr: "Python n'a pas pu se charger. Vérifie ta connexion, puis réessaie.", en: "Python could not load. Check your connection, then try again." },
  passed: { fr: "tests réussis", en: "tests passed" },
  ok: { fr: "Réussi", en: "Passed" },
  ko: { fr: "Raté", en: "Failed" },
  line: { fr: "ligne", en: "line" },
  output: { fr: "Affiché par ton code", en: "Printed by your code" },
} as const;

type State = { step: "idle" | "loading" | "running" | "stopped" | "tooLong" | "failed" } | { step: "done"; result: RunResult };

/** Exercice de code d'une leçon : une zone de texte, Python dans la page, des tests qui répondent. */
export function PythonExercise({ starter, tests, solution }: Exercise) {
  const lang = useLang((s) => s.lang);
  const [code, setCode] = useState(starter);
  const [state, setState] = useState<State>({ step: "idle" });
  const [shown, setShown] = useState(false);
  const worker = useRef<Worker | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const leaving = useRef(false);
  const id = useId();

  const kill = () => {
    window.clearTimeout(timer.current);
    worker.current?.terminate();
    worker.current = null;
  };
  useEffect(() => kill, []);

  const run = () => {
    const w = (worker.current ??= new Worker(new URL("../../python/python.worker.ts", import.meta.url), { type: "module" }));
    setState({ step: "loading" });
    const fail = () => { kill(); setState({ step: "failed" }); };
    w.onerror = fail;
    w.onmessage = ({ data }: MessageEvent<Reply>) => {
      if (data.type === "ready") {
        setState({ step: "running" });
        timer.current = window.setTimeout(() => { kill(); setState({ step: "tooLong" }); }, LIMIT_MS);
      } else if (data.type === "result") {
        window.clearTimeout(timer.current);
        setState({ step: "done", result: data.result });
      } else {
        fail();
      }
    };
    const base = new URL(`${import.meta.env.BASE_URL}pyodide-${__PYODIDE_VERSION__}/`, window.location.href).href;
    w.postMessage({ base, code, tests } satisfies Request);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Escape") { leaving.current = true; return; }
    if (e.key === "Tab" && !e.shiftKey && !leaving.current) {
      e.preventDefault();
      const el = e.currentTarget;
      el.setRangeText("    ", el.selectionStart, el.selectionEnd, "end");
      setCode(el.value);
    } else if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      const el = e.currentTarget;
      const before = el.value.slice(el.value.lastIndexOf("\n", el.selectionStart - 1) + 1, el.selectionStart);
      const indent = (/^ */.exec(before)?.[0] ?? "") + (/:\s*$/.test(before) ? "    " : "");
      e.preventDefault();
      el.setRangeText(`\n${indent}`, el.selectionStart, el.selectionEnd, "end");
      setCode(el.value);
    }
    leaving.current = false;
  };

  const busy = state.step === "loading" || state.step === "running";
  const button = "min-h-[44px] rounded px-4 text-sm font-medium";
  const quiet = `${button} bg-slate-100 text-slate-700 hover:bg-slate-200`;

  return (
    <section className="my-6 rounded-lg border border-slate-200 bg-white p-4" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className="mb-3 font-semibold text-slate-900">{TEXT.title[lang]}</h3>
      {/* 16 px : en dessous, un iPhone agrandit la page dès qu'on touche la zone. */}
      <textarea aria-label={TEXT.editor[lang]} aria-describedby={`${id}-keys`} value={code} onChange={(e) => setCode(e.target.value)}
                onKeyDown={onKeyDown} rows={Math.max(8, code.split("\n").length + 1)} wrap="off" spellCheck={false} autoCapitalize="off"
                autoCorrect="off" autoComplete="off"
                className="block w-full resize-y overflow-x-auto rounded bg-slate-900 p-3 font-mono text-base leading-6 text-slate-100 sm:text-sm" />
      <p id={`${id}-keys`} className="!mb-3 mt-1 text-xs text-slate-600">{TEXT.keys[lang]}</p>

      <div className="flex flex-wrap gap-2">
        {busy
          ? <button type="button" onClick={() => { kill(); setState({ step: "stopped" }); }} className={quiet}>{TEXT.stop[lang]}</button>
          : <button type="button" onClick={run} className={`${button} bg-brand-600 text-white hover:bg-brand-700`}>{TEXT.run[lang]}</button>}
        <button type="button" onClick={() => setCode(starter)} className={quiet}>{TEXT.reset[lang]}</button>
        <button type="button" onClick={() => setShown((s) => !s)} aria-expanded={shown} className={quiet}>{TEXT[shown ? "hide" : "show"][lang]}</button>
      </div>

      <div className="mt-3" aria-live="polite">
        {state.step === "done"
          ? <Results result={state.result} />
          : state.step !== "idle" && <p className="!mb-0 text-sm text-slate-700">{TEXT[state.step][lang]}</p>}
      </div>
      <p className="!mb-0 mt-3 text-xs text-slate-600">{TEXT.size[lang]}</p>

      {shown && <pre className="mt-3 overflow-x-auto rounded bg-slate-900 p-3 text-sm text-slate-100"><code>{solution}</code></pre>}
    </section>
  );
}

function ErrorText({ error }: { error: CodeError }) {
  const lang = useLang((s) => s.lang);
  return (
    <>
      <span className="font-semibold">{error.type}</span>
      {error.line !== null && ` (${TEXT.line[lang]} ${error.line})`}{lang === "fr" ? " : " : ": "}{error.message}
    </>
  );
}

function Results({ result }: { result: RunResult }) {
  const lang = useLang((s) => s.lang);
  const passed = result.tests.filter((t) => t.ok).length;
  return (
    <>
      {result.error ? (
        <p className="!mb-2 text-sm text-red-700 dark:text-red-300"><ErrorText error={result.error} /></p>
      ) : (
        <>
          <p className="!mb-2 text-sm font-semibold text-slate-900">{passed} / {result.tests.length} {TEXT.passed[lang]}</p>
          <ul className="!mb-2 !list-none !pl-0 text-sm">
            {result.tests.map((t) => (
              <li key={t.name} className="mb-1">
                <span className={"font-semibold " + (t.ok ? "text-green-700 dark:text-green-300" : "text-red-700 dark:text-red-300")}>
                  {t.ok ? `✓ ${TEXT.ok[lang]}` : `✗ ${TEXT.ko[lang]}`}
                </span>{" "}
                <span className="text-slate-700">{t.name}</span>
                {(t.message || t.error) && (
                  <span className="block pl-5 text-slate-600">{t.error ? <ErrorText error={t.error} /> : t.message}</span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {result.out && (
        <>
          <p className="!mb-1 text-xs text-slate-600">{TEXT.output[lang]}</p>
          <pre className="max-h-60 overflow-auto rounded bg-slate-900 p-3 text-sm text-slate-100">{result.out}</pre>
        </>
      )}
    </>
  );
}
