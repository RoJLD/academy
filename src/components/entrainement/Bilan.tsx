import { CATALOGUE, COURSES } from "../../content/load";
import type { Lang } from "../../content/types";
import { ecrire } from "../../entrainement/nombres";
import { bilan, oublis, type Ligne } from "../../entrainement/seance";
import { titresPerso } from "../../entrainement/perso";
import { titres } from "../../entrainement/series";
import type { Reponse } from "../../entrainement/types";
import { useBesoin } from "../../store/besoinsStore";
import { useEntrainement } from "../../store/entrainementStore";
import { usePerso } from "../../store/persoStore";
import { telecharger } from "../../telecharger";
import { Code, Solution, type Faite } from "./Seance";
import { bouton, discret, TEXTE } from "./textes";

const NOMS_DES_TYPES = titres(CATALOGUE.competences, COURSES);

/** Les libellés des types, avec ceux des questions apportées par l'élève. */
function useNoms(): Record<string, string> {
  const perso = usePerso((s) => s.questions);
  return { ...NOMS_DES_TYPES, ...titresPerso(perso) };
}

const jour = (at: string, lang: Lang) => new Date(at).toLocaleDateString(lang, { day: "numeric", month: "long" });

/** Sans chronomètre, le temps n'est ni montré, ni compté dans l'ordre des types fragiles. */
function Tableau({ reponses, lang }: { reponses: Reponse[]; lang: Lang }) {
  const sansChrono = useBesoin("sans-chrono");
  const noms = useNoms();
  const lignes: Ligne[] = bilan(sansChrono ? reponses.map((r) => ({ ...r, ms: 0 })) : reponses);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left [overflow-wrap:normal]">
        <caption className="text-left text-slate-600 mb-2">{TEXTE.parType[lang]}</caption>
        <thead>
          <tr className="border-b border-slate-200">
            <th className="py-1.5 pr-3">{TEXTE.type[lang]}</th>
            <th className="py-1.5 pr-3">{TEXTE.justes[lang]}</th>
            {!sansChrono && <><th className="py-1.5 pr-3">{TEXTE.lentes[lang]}</th><th className="py-1.5">{TEXTE.temps[lang]}</th></>}
          </tr>
        </thead>
        <tbody>
          {lignes.map((l) => (
            <tr key={l.type} className="border-b border-slate-200">
              <td className="py-1.5 pr-3">{noms[l.type] ?? l.type}</td>
              <td className="py-1.5 pr-3 tabular-nums">{l.justes}/{l.total}</td>
              {!sansChrono && <><td className="py-1.5 pr-3 tabular-nums">{l.lentes}</td><td className="py-1.5 tabular-nums">{ecrire(l.mediane / 1000, 0)} s</td></>}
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
          <Tableau reponses={faites.map((f) => f.reponse)} lang={lang} />
          <h3 className="text-lg font-semibold mt-6 mb-2">{TEXTE.aRevoir[lang]}</h3>
          {aRevoir.length === 0 && <p>{TEXTE.toutJuste[lang]}</p>}
          <ul className="space-y-3">
            {aRevoir.map(({ question: q, donnee, issue }, i) => (
              <li key={i} className="border border-slate-200 rounded-md p-4 bg-white">
                <p className="font-medium mb-2">{q.enonce}</p>
                {q.code && <Code texte={q.code} />}
                <p>{TEXTE.taReponse[lang]}{issue === "passee" ? TEXTE.passee[lang] : donnee}</p>
                <Solution question={q} lang={lang} />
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
  const noms = useNoms();
  const effacer = useEntrainement((s) => s.effacer);
  if (!reponses.length) return null;
  const oublies = oublis(reponses);
  const exporter = () => telecharger("academy-reponses.json", JSON.stringify({ format: "academy.reponses/v1", reponses, epreuves }, null, 1));
  return (
    <section className="mt-10 pt-6 border-t border-slate-200">
      <h3 className="text-lg font-semibold mb-2">{TEXTE.historique[lang]}</h3>
      {oublies.length > 0 && (
        <>
          <h4 className="font-semibold mb-1">{TEXTE.oublis[lang]}</h4>
          <ul className="text-sm mb-4 list-disc pl-5">
            {oublies.map((o) => (
              <li key={o.type}>
                {noms[o.type] ?? o.type}{lang === "fr" ? " : " : ": "}
                {TEXTE.juste[lang]} {jour(o.juste, lang)}, {TEXTE.rate[lang]} {jour(o.rate, lang)}
              </li>
            ))}
          </ul>
        </>
      )}
      <Tableau reponses={reponses} lang={lang} />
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
