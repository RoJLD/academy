import { useMemo } from "react";
import { Link } from "react-router-dom";
import { CATALOGUE, COURSES, getCourse } from "../../content/load";
import { tx } from "../../content/text";
import type { Lang } from "../../content/types";
import { aRafraichir, domaines, etat, memoires, type Domaine } from "../../entrainement/fraicheur";
import { notions } from "../../entrainement/series";
import type { SerieId } from "../../entrainement/types";
import { useEntrainement } from "../../store/entrainementStore";
import { ETATS, NOMS, TEXTE } from "./textes";

export const NOTIONS = notions(COURSES, CATALOGUE.competences);
/** Nombre de notions proposées : une séance de dix minutes, pas une liste de reproches. */
const PROPOSEES = 3;

export function nomDuDomaine(id: string, lang: Lang): string {
  const cours = id in NOMS ? undefined : getCourse(id);
  return cours ? tx(cours.manifest.title, lang, cours.manifest.lang) : NOMS[id as SerieId][lang];
}

const pourcent = (f: number, lang: Lang) => `${Math.round(100 * f)}${lang === "fr" ? "\u00a0" : ""}%`;

/** La fraîcheur d'un domaine en quelques mots, à poser à côté de son grade. */
export function FraicheurDe({ domaine, lang }: { domaine: string; lang: Lang }) {
  const d = useDomaines().find((x) => x.id === domaine);
  return d?.fraicheur == null ? null : <>{" · "}{TEXTE.fraicheurMot[lang].toLowerCase()} {pourcent(d.fraicheur, lang)}</>;
}

function useDomaines(): Domaine[] {
  const reponses = useEntrainement((s) => s.reponses);
  return useMemo(() => domaines(NOTIONS, memoires(reponses), Date.now()), [reponses]);
}

/** Ce qui reste de chaque domaine, et les notions à rafraîchir. Montre, ne décide rien. */
export function Fraicheur({ lang }: { lang: Lang }) {
  const reponses = useEntrainement((s) => s.reponses);
  const tous = useDomaines();
  const mesures = tous.filter((d) => d.fraicheur !== null);
  const autres = tous.filter((d) => d.fraicheur === null);
  const revoir = useMemo(() => aRafraichir(NOTIONS, memoires(reponses), Date.now()).slice(0, PROPOSEES), [reponses]);
  return (
    <section className="mt-10 pt-6 border-t border-slate-200">
      <h3 className="text-lg font-semibold mb-1">{TEXTE.fraicheur[lang]}</h3>
      <p className="text-slate-600 mb-4">{TEXTE.fraicheurIntro[lang]}</p>
      {mesures.length === 0 ? <p>{TEXTE.rienMesure[lang]}</p> : (
        <>
          <table className="w-full text-sm text-left [overflow-wrap:normal]">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="py-1.5 pr-3">{TEXTE.domaine[lang]}</th>
                <th className="py-1.5 pr-3">{TEXTE.fraicheurMot[lang]}</th>
                <th className="py-1.5">{TEXTE.mesurees[lang]}</th>
              </tr>
            </thead>
            <tbody>
              {mesures.map((d) => (
                <tr key={d.id} className="border-b border-slate-200">
                  <td className="py-1.5 pr-3">{nomDuDomaine(d.id, lang)}</td>
                  <td className="py-1.5 pr-3 tabular-nums">{pourcent(d.fraicheur!, lang)}, {ETATS[etat(d.fraicheur!)][lang]}</td>
                  <td className="py-1.5 tabular-nums">{d.mesurees}/{d.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {autres.length > 0 && (
            <p className="text-sm text-slate-600 mt-3">{TEXTE.aMesurer[lang]}{autres.map((d) => nomDuDomaine(d.id, lang)).join(", ")}.</p>
          )}
          {revoir.length > 0 && (
            <>
              <h4 className="font-semibold mt-4 mb-1">{TEXTE.aRafraichir[lang]}</h4>
              <ul className="text-sm list-disc pl-5 space-y-1">
                {revoir.map((n) => (
                  <li key={n.type}>
                    {n.titre} ({nomDuDomaine(n.domaine, lang)})
                    {n.lecon && <>{" · "}<Link to={`/${n.lecon}`} className="text-brand-700 dark:text-indigo-300 underline">{TEXTE.lecon[lang]}</Link></>}
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  );
}
