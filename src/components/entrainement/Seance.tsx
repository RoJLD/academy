import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Lang } from "../../content/types";
import { corriger } from "../../entrainement/seance";
import type { Issue, Question, Reponse } from "../../entrainement/types";
import { useEntrainement } from "../../store/entrainementStore";
import { bouton, discret, TEXTE } from "./textes";

/** Une question et ce qu'on y a répondu. */
export interface Faite { question: Question; donnee: string; issue: Issue; reponse: Reponse }

const horloge = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export const Code = ({ texte }: { texte: string }) => (
  <pre className="text-sm bg-slate-100 text-slate-800 rounded p-3 mb-3 overflow-x-auto"><code>{texte}</code></pre>
);

/** Le test : une question à la fois jusqu'à l'heure `fin`. Rien n'est corrigé avant la fin.
 *  Avec `total`, la séance s'arrête après ce nombre de questions. Une `fin` infinie ne montre pas de temps. */
export function Seance({ fin, suivante, lang, finir, total, surprise }: {
  fin: number; suivante: () => Question; lang: Lang; finir: (f: Faite[]) => void; total?: number; surprise?: true;
}) {
  const [question, setQuestion] = useState(suivante);
  const [saisie, setSaisie] = useState("");
  const [illisible, setIllisible] = useState(false);
  const [reste, setReste] = useState(fin - Date.now());
  const debut = useRef(Date.now());
  const faites = useRef<Faite[]>([]);
  const champ = useRef<HTMLInputElement>(null);
  const noter = useEntrainement((s) => s.noter);

  // La question en cours quand le temps s'arrête n'est pas comptée.
  useEffect(() => {
    const t = window.setInterval(() => {
      setReste(fin - Date.now());
      if (Date.now() >= fin) finir(faites.current);
    }, 200);
    return () => window.clearInterval(t);
  }, [fin, finir]);
  useEffect(() => { champ.current?.focus(); }, [question]);

  const repondre = (donnee: string, issue: Issue) => {
    const maintenant = Date.now();
    if (maintenant >= fin) return finir(faites.current);
    const { serie, type, competence, cible } = question;
    const reponse: Reponse = {
      at: new Date(maintenant).toISOString(), serie, type, competence, issue, ms: maintenant - debut.current, cible: cible * 1000,
      ...(surprise ? { surprise } : {}),
    };
    noter(reponse);
    faites.current = [...faites.current, { question, donnee, issue, reponse }];
    if (faites.current.length === total) return finir(faites.current);
    debut.current = maintenant;
    setSaisie("");
    setIllisible(false);
    setQuestion(suivante());
  };
  const envoyer = (e: FormEvent) => {
    e.preventDefault();
    const issue = corriger(question, saisie);
    if (issue === null) setIllisible(true);
    else repondre(saisie.trim(), issue);
  };

  const r = question.reponse;
  return (
    <div>
      <div className="flex justify-between text-sm text-slate-600 my-4">
        <span>{TEXTE.question[lang]} {faites.current.length + 1}{total && ` / ${total}`}</span>
        {Number.isFinite(fin) && <span role="timer" aria-label={TEXTE.reste[lang]} className="font-semibold tabular-nums">{horloge(reste)}</span>}
      </div>
      <div className="border border-slate-200 rounded-md p-4 bg-white">
        <p className="text-lg mb-3" aria-live="polite">{question.enonce}</p>
        {question.code && <Code texte={question.code} />}
        {r.genre === "nombre" ? (
          <form onSubmit={envoyer} className="flex flex-wrap items-center gap-2">
            <input ref={champ} value={saisie} onChange={(e) => { setSaisie(e.target.value); setIllisible(false); }}
                   aria-label={TEXTE.reponse[lang]} aria-invalid={illisible} autoComplete="off"
                   inputMode={question.serie === "calcul" ? "decimal" : "text"}
                   className="border border-slate-400 rounded px-3 py-2 w-40 min-h-11 bg-white text-base" />
            <button type="submit" className={bouton} disabled={!saisie.trim()}>{TEXTE.valider[lang]}</button>
            {question.serie === "probabilites" && <span className="text-sm text-slate-600 basis-full">{TEXTE.aide[lang]}</span>}
            {illisible && <span role="alert" className="text-sm text-slate-800 basis-full">{TEXTE.illisible[lang]}</span>}
          </form>
        ) : (
          <div className="space-y-2">
            {r.options.map((o, i) => (
              <button key={`${faites.current.length}-${i}`} type="button" onClick={() => repondre(o, corriger(question, i)!)}
                      className="w-full text-left px-3 py-2 rounded border border-slate-200 bg-white hover:border-brand-400">
                {o}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex justify-between mt-4">
        <button type="button" className={discret} onClick={() => repondre("", "passee")}>{TEXTE.passer[lang]}</button>
        <button type="button" className={discret} onClick={() => finir(faites.current)}>{TEXTE.arreter[lang]}</button>
      </div>
    </div>
  );
}
