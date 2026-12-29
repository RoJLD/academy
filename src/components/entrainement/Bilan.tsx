import { Link } from "react-router-dom";
import { CATALOGUE, COURSES } from "../../content/load";
import type { Lang } from "../../content/types";
import { ecrire } from "../../entrainement/nombres";
import { bilan, oublis, type Ligne } from "../../entrainement/seance";
import { titres } from "../../entrainement/series";
import { useEntrainement } from "../../store/entrainementStore";
import { Code, type Faite } from "./Seance";
import { bouton, discret, TEXTE } from "./textes";

const NOMS_DES_TYPES = titres(CATALOGUE.competences, COURSES);
const jour = (at: string, lang: Lang) => new Date(at).toLocaleDateString(lang, { day: "numeric", month: "long" });

function Tableau({ lignes, lang }: { lignes: Ligne[]; lang: Lang }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left [overflow-wrap:normal]">
        <caption className="text-left text-slate-600 mb-2">{TEXTE.parType[lang]}</caption>
        <thead>
          <tr className="border-b border-slate-200">
            <th className="py-1.5 pr-3">{TEXTE.type[lang]}</th>
            <th className="py-1.5 pr-3">{TEXTE.justes[lang]}</th>
            <th className="py-1.5 pr-3">{TEXTE.lentes[lang]}</th>
            <th className="py-1.5">{TEXTE.temps[lang]}</th>
          </tr>
        </thead>
        <tbody>
          {lignes.map((l) => (
            <tr key={l.type} className="border-b border-slate-200">
              <td className="py-1.5 pr-3">{NOMS_DES_TYPES[l.type] ?? l.type}</td>
              <td className="py-1.5 pr-3 tabular-nums">{l.justes}/{l.total}</td>
              <td className="py-1.5 pr-3 tabular-nums">{l.lentes}</td>
              <td className="py-1.5 tabular-nums">{ecrire(l.mediane / 1000, 0)} s</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Fin de séance : le score, les types fragiles, et la correction de chaque question ratée ou passée. */
export function Correction({ faites, lang, encore }: { faites: Faite[]; lang: Lang; encore: () => void }) {
  const aRevoir = faites.filter((f) => f.issue !== "juste");
  return (
    <div>
      <h3 className="text-lg font-semibold mt-4 mb-2">{TEXTE.resultat[lang]}</h3>
      {faites.length === 0 ? <p>{TEXTE.aucune[lang]}</p> : (
        <>
          <p className="text-xl mb-4">{faites.length - aRevoir.length} / {faites.length} {TEXTE.justes[lang]}</p>
          <Tableau lignes={bilan(faites.map((f) => f.reponse))} lang={lang} />
          <h3 className="text-lg font-semibold mt-6 mb-2">{TEXTE.aRevoir[lang]}</h3>
          {aRevoir.length === 0 && <p>{TEXTE.toutJuste[lang]}</p>}
          <ul className="space-y-3">
            {aRevoir.map(({ question: q, donnee, issue }, i) => (
              <li key={i} className="border border-slate-200 rounded-md p-4 bg-white">
                <p className="font-medium mb-2">{q.enonce}</p>
                {q.code && <Code texte={q.code} />}
                <p>{TEXTE.taReponse[lang]}{issue === "passee" ? TEXTE.passee[lang] : donnee}</p>
                <p>{TEXTE.bonne[lang]}<strong>{q.reponse.genre === "choix" ? q.reponse.options[q.reponse.correct] : q.reponse.texte}</strong></p>
                <p className="text-sm text-slate-600 mt-1">{q.explication}</p>
                {q.lecon && <Link to={`/${q.lecon}`} className="text-sm text-brand-700 dark:text-indigo-300 underline">{TEXTE.lecon[lang]}</Link>}
              </li>
            ))}
          </ul>
        </>
      )}
      <button type="button" className={`${bouton} mt-6`} onClick={encore}>{TEXTE.encore[lang]}</button>
    </div>
  );
}

/** Toutes les séances de ce navigateur, à emporter ou à effacer. */
export function Historique({ lang }: { lang: Lang }) {
  const reponses = useEntrainement((s) => s.reponses);
  const epreuves = useEntrainement((s) => s.epreuves);
  const effacer = useEntrainement((s) => s.effacer);
  if (!reponses.length) return null;
  const oublies = oublis(reponses);
  const exporter = () => {
    const texte = JSON.stringify({ format: "academy.reponses/v1", reponses, epreuves }, null, 1);
    const url = URL.createObjectURL(new Blob([texte], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "academy-reponses.json";
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <section className="mt-10 pt-6 border-t border-slate-200">
      <h3 className="text-lg font-semibold mb-2">{TEXTE.historique[lang]}</h3>
      {oublies.length > 0 && (
        <>
          <h4 className="font-semibold mb-1">{TEXTE.oublis[lang]}</h4>
          <ul className="text-sm mb-4 list-disc pl-5">
            {oublies.map((o) => (
              <li key={o.type}>
                {NOMS_DES_TYPES[o.type] ?? o.type}{lang === "fr" ? " : " : ": "}
                {TEXTE.juste[lang]} {jour(o.juste, lang)}, {TEXTE.rate[lang]} {jour(o.rate, lang)}
              </li>
            ))}
          </ul>
        </>
      )}
      <Tableau lignes={bilan(reponses)} lang={lang} />
      <p className="text-sm text-slate-600 my-3">{TEXTE.prive[lang]}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={discret} onClick={exporter}>{TEXTE.exporter[lang]}</button>
        <button type="button" className={discret} onClick={() => { if (window.confirm(TEXTE.confirmer[lang])) effacer(); }}>
          {TEXTE.effacer[lang]}
        </button>
      </div>
    </section>
  );
}
