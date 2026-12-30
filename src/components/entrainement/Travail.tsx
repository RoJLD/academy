import { useMemo, useState } from "react";
import { CATALOGUE, COURSES } from "../../content/load";
import type { Lang } from "../../content/types";
import { aRafraichir, memoires } from "../../entrainement/fraicheur";
import { graine } from "../../entrainement/hasard";
import { conseil, programme, type Programme } from "../../entrainement/methode";
import { parType, questionsDeCours } from "../../entrainement/series";
import type { Methode } from "../../entrainement/types";
import { useBesoin } from "../../store/besoinsStore";
import { useEntrainement } from "../../store/entrainementStore";
import { nomDuDomaine, NOTIONS } from "./Fraicheur";
import { bouton, METHODES, RAISONS, TEXTE } from "./textes";

const choix = "border border-slate-400 rounded px-3 min-h-11 bg-white text-base w-full";
/** Les questions des épreuves n'y sont pas : les travailler ici fausserait le grade. */
const PROPOSEES = NOTIONS.filter((n) => !n.epreuve);
const DOMAINES = [...new Set(PROPOSEES.map((n) => n.domaine))];

/** Une notion au choix, et la méthode conseillée pour elle. On peut toujours en prendre une autre. */
export function Travail({ lang, travailler }: { lang: Lang; travailler: (m: Methode, p: Programme) => void }) {
  const reponses = useEntrainement((s) => s.reponses);
  const exempleDabord = useBesoin("exemple-d-abord");
  const [type, setType] = useState(() => (aRafraichir(PROPOSEES, memoires(reponses), Date.now())[0] ?? PROPOSEES[0]).type);
  const [autre, setAutre] = useState<Methode | null>(null);
  const conseille = useMemo(() => conseil(reponses, type, Date.now()), [reponses, type]);
  const methode = autre ?? conseille.methode;
  const commencer = () => travailler(methode, programme(
    graine(Math.floor(Math.random() * 2 ** 32)), methode, PROPOSEES.find((n) => n.type === type)!, PROPOSEES,
    parType(questionsDeCours(COURSES, CATALOGUE.competences, true)), reponses, exempleDabord,
  ));
  return (
    <section className="mt-10 pt-6 border-t border-slate-200">
      <h3 className="text-lg font-semibold mb-1">{TEXTE.travail[lang]}</h3>
      <p className="text-slate-600 mb-4">{TEXTE.travailIntro[lang]}</p>
      <label htmlFor="travail-notion" className="tap font-semibold flex items-center">{TEXTE.notion[lang]}</label>
      <select id="travail-notion" className={`${choix} mb-3`} value={type} onChange={(e) => { setType(e.target.value); setAutre(null); }}>
        {DOMAINES.map((d) => (
          <optgroup key={d} label={nomDuDomaine(d, lang)}>
            {PROPOSEES.filter((n) => n.domaine === d).map((n) => <option key={n.type} value={n.type}>{n.titre}</option>)}
          </optgroup>
        ))}
      </select>
      <label htmlFor="travail-methode" className="tap font-semibold flex items-center">{TEXTE.methode[lang]}</label>
      <select id="travail-methode" className={`${choix} mb-1`} value={methode} onChange={(e) => setAutre(e.target.value as Methode)}>
        {(Object.keys(METHODES) as Methode[]).map((m) => (
          <option key={m} value={m}>{METHODES[m][lang]}{m === conseille.methode && ` (${TEXTE.conseillee[lang]})`}</option>
        ))}
      </select>
      <p className="text-sm text-slate-600 mb-4">{RAISONS[conseille.raison][lang]}{exempleDabord && methode !== "exemple" && ` ${TEXTE.exempleDabord[lang]}`}</p>
      <button type="button" className={bouton} onClick={commencer}>{TEXTE.travailler[lang]}</button>
    </section>
  );
}
