import { useCallback, useEffect, useMemo, useState } from "react";
import { Correction, Historique } from "../components/entrainement/Bilan";
import { Seance, type Faite } from "../components/entrainement/Seance";
import { bouton, NOMS, TEXTE } from "../components/entrainement/textes";
import { CATALOGUE, COURSES } from "../content/load";
import { graine } from "../entrainement/hasard";
import { questionsDeCours, SERIES, suite } from "../entrainement/series";
import type { Question, SerieId } from "../entrainement/types";
import { useLang } from "../store/langStore";

const DUREES = [2, 5, 10];

type Etape = { nom: "choix" } | { nom: "test"; fin: number; suivante: () => Question } | { nom: "bilan"; faites: Faite[] };

export default function TrainingPage() {
  const lang = useLang((s) => s.lang);
  const [series, setSeries] = useState<SerieId[]>(["calcul", "probabilites", "cours"]);
  const [duree, setDuree] = useState(5);
  const [etape, setEtape] = useState<Etape>({ nom: "choix" });
  const cours = useMemo(() => questionsDeCours(COURSES, CATALOGUE.competences), []);
  const finir = useCallback((faites: Faite[]) => setEtape({ nom: "bilan", faites }), []);

  // Une question ou un bilan se lisent depuis le haut, même si on avait défilé.
  useEffect(() => window.scrollTo(0, 0), [etape.nom]);

  const basculer =(s: SerieId) => setSeries((l) => (l.includes(s) ? l.filter((x) => x !== s) : [...l, s]));
  const commencer = () => setEtape({
    nom: "test", fin: Date.now() + duree * 60_000, suivante: suite(series, graine(Math.floor(Math.random() * 2 ** 32)), cours),
  });

  return (
    <div className="max-w-3xl text-slate-800">
      <h2 className="text-2xl font-semibold text-slate-900 mb-1">{TEXTE.titre[lang]}</h2>
      {etape.nom === "choix" && (
        <>
          <p className="text-slate-600 mb-6">{TEXTE.intro[lang]}</p>
          <fieldset className="mb-6">
            <legend className="font-semibold mb-2">{TEXTE.series[lang]}</legend>
            {SERIES.map((s) => (
              <label key={s} className="tap flex items-center gap-2 py-1.5">
                <input type="checkbox" checked={series.includes(s)} onChange={() => basculer(s)} /> {NOMS[s][lang]}
              </label>
            ))}
          </fieldset>
          <fieldset className="mb-6">
            <legend className="font-semibold mb-2">{TEXTE.duree[lang]}</legend>
            <div className="flex gap-6">
              {DUREES.map((d) => (
                <label key={d} className="tap flex items-center gap-2 py-1.5">
                  <input type="radio" name="duree" checked={duree === d} onChange={() => setDuree(d)} /> {d} min
                </label>
              ))}
            </div>
          </fieldset>
          <button type="button" className={bouton} disabled={!series.length} onClick={commencer}>{TEXTE.commencer[lang]}</button>
          <Historique lang={lang} />
        </>
      )}
      {etape.nom === "test" && <Seance fin={etape.fin} suivante={etape.suivante} lang={lang} finir={finir} />}
      {etape.nom === "bilan" && <Correction faites={etape.faites} lang={lang} encore={() => setEtape({ nom: "choix" })} />}
    </div>
  );
}
