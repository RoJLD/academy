import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Correction, Historique } from "../components/entrainement/Bilan";
import { Fraicheur } from "../components/entrainement/Fraicheur";
import { MesQuestions } from "../components/entrainement/MesQuestions";
import { Grades, Verdict } from "../components/entrainement/Grades";
import { Seance, type Faite } from "../components/entrainement/Seance";
import { Travail } from "../components/entrainement/Travail";
import { bouton, NOMS, TEXTE } from "../components/entrainement/textes";
import { CATALOGUE, COURSES } from "../content/load";
import { memoires, poids } from "../entrainement/fraicheur";
import { preparer, QUESTIONS } from "../entrainement/grades";
import { graine } from "../entrainement/hasard";
import { seancePerso, tiragesPerso } from "../entrainement/perso";
import { questionsDeCours, SERIES, suite, surprise, SURPRISES } from "../entrainement/series";
import type { Programme } from "../entrainement/methode";
import type { Epreuve, ExpertiseId, Methode, Palier, Question, SerieId } from "../entrainement/types";
import { useTitre } from "../hooks/useTitre";
import { useBesoin } from "../store/besoinsStore";
import { useEntrainement } from "../store/entrainementStore";
import { usePerso } from "../store/persoStore";
import { useLang } from "../store/langStore";
import { UI } from "../ui";

const DUREES = [2, 5, 10];
/** Sans chronomètre, une séance se compte en questions. */
const NOMBRES = [5, 10, 20];

/** Une séance sur ses propres questions : environ un quart d'heure à voix haute. */
const SEANCE_PERSO = 8;

const auHasard = () => graine(Math.floor(Math.random() * 2 ** 32));

type Etape = { nom: "choix" } | { nom: "bilan"; faites: Faite[]; epreuve?: Epreuve }
  | { nom: "test"; fin: number; suivante: () => Question; total?: number; surprise?: true; methode?: Methode; exemple?: Question; epreuve?: { expertise: ExpertiseId; palier: Palier } };

export default function TrainingPage() {
  const lang = useLang((s) => s.lang);
  const sansChrono = useBesoin("sans-chrono");
  const titre = (sansChrono ? TEXTE.titreSansChrono : TEXTE.titre)[lang];
  useTitre(titre);
  const noterEpreuve = useEntrainement((s) => s.noterEpreuve);
  const [series, setSeries] = useState<SerieId[]>(["calcul", "probabilites", "cours"]);
  const [duree, setDuree] = useState(5);
  const [nombre, setNombre] = useState(10);
  const [etape, setEtape] = useState<Etape>({ nom: "choix" });
  const cours = useMemo(() => questionsDeCours(COURSES, CATALOGUE.competences), []);
  const enCours = etape.nom === "test" ? etape.epreuve : undefined;
  const finir = useCallback((faites: Faite[]) => {
    if (!enCours || !faites.length) return setEtape({ nom: "bilan", faites });
    const epreuve: Epreuve = {
      at: new Date().toISOString(), ...enCours, justes: faites.filter((f) => f.issue === "juste").length, total: QUESTIONS,
    };
    noterEpreuve(epreuve);
    setEtape({ nom: "bilan", faites, epreuve });
  }, [enCours, noterEpreuve]);

  // Une question ou un bilan se lisent depuis le haut, même si on avait défilé.
  useEffect(() => { window.scrollTo(0, 0); }, [etape.nom]);

  const basculer = (s: SerieId) => setSeries((l) => (l.includes(s) ? l.filter((x) => x !== s) : [...l, s]));
  const commencer = () => setEtape({
    nom: "test", fin: sansChrono ? Infinity : Date.now() + duree * 60_000, total: sansChrono ? nombre : undefined,
    suivante: suite(series, auHasard(), cours),
  });
  const surprendre = () => setEtape({
    nom: "test", fin: Infinity, total: SURPRISES, surprise: true,
    suivante: surprise(auHasard(), [...questionsDeCours(COURSES, CATALOGUE.competences, true), ...tiragesPerso(usePerso.getState().questions)],
                       poids(memoires(useEntrainement.getState().reponses), Date.now())),
  });
  const exercer = () => {
    const l = seancePerso(usePerso.getState().questions, poids(memoires(useEntrainement.getState().reponses), Date.now()), SEANCE_PERSO);
    let i = 0;
    setEtape({ nom: "test", fin: Infinity, total: l.length, suivante: () => l[i++ % l.length] });
  };
  const travailler = (methode: Methode, { exemple, questions }: Programme) => {
    let i = 0;
    setEtape({ nom: "test", fin: Infinity, total: questions.length, methode, exemple, suivante: () => questions[i++ % questions.length] });
  };
  const passer = (expertise: ExpertiseId, palier: Palier) => {
    const p = preparer(expertise, palier, auHasard());
    let i = 0;
    setEtape({
      nom: "test", fin: Date.now() + p.duree, total: QUESTIONS, epreuve: { expertise, palier },
      suivante: () => p.questions[i++ % QUESTIONS],
    });
  };

  return (
    <div className="max-w-3xl text-slate-800">
      <h2 className="text-2xl font-semibold text-slate-900 mb-1">{titre}</h2>
      {etape.nom === "choix" && (
        <>
          <p className="text-slate-600 mb-6">
            {(sansChrono ? TEXTE.introSansChrono : TEXTE.intro)[lang]}
            {sansChrono && <>{" "}{TEXTE.selonBesoins[lang]} <Link to="/besoins" className="text-brand-700 underline">{UI.needs[lang]}</Link>.</>}
          </p>
          <fieldset className="mb-6">
            <legend className="font-semibold mb-2">{TEXTE.series[lang]}</legend>
            {SERIES.map((s) => (
              <label key={s} className="tap flex items-center gap-2 py-1.5">
                <input type="checkbox" checked={series.includes(s)} onChange={() => basculer(s)} /> {NOMS[s][lang]}
              </label>
            ))}
          </fieldset>
          <fieldset className="mb-6">
            <legend className="font-semibold mb-2">{(sansChrono ? TEXTE.nombre : TEXTE.duree)[lang]}</legend>
            <div className="flex gap-6">
              {(sansChrono ? NOMBRES : DUREES).map((d) => (
                <label key={d} className="tap flex items-center gap-2 py-1.5">
                  <input type="radio" name="duree" checked={(sansChrono ? nombre : duree) === d}
                         onChange={() => (sansChrono ? setNombre : setDuree)(d)} /> {d}{!sansChrono && " min"}
                </label>
              ))}
            </div>
          </fieldset>
          <button type="button" className={bouton} disabled={!series.length} onClick={commencer}>{TEXTE.commencer[lang]}</button>
          <section className="mt-10 pt-6 border-t border-slate-200">
            <h3 className="text-lg font-semibold mb-1">{TEXTE.surprise[lang]}</h3>
            <p className="text-slate-600 mb-4">{TEXTE.surpriseIntro[lang]}</p>
            <button type="button" className={bouton} onClick={surprendre}>{TEXTE.surprendre[lang]}</button>
          </section>
          <MesQuestions lang={lang} exercer={exercer} />
          <Fraicheur lang={lang} />
          <Travail lang={lang} travailler={travailler} />
          <Grades lang={lang} passer={passer} />
          <Historique lang={lang} />
        </>
      )}
      {etape.nom === "test" && (
        <Seance fin={etape.fin} suivante={etape.suivante} lang={lang} finir={finir} total={etape.total} surprise={etape.surprise}
                methode={etape.methode} exemple={etape.exemple} />
      )}
      {etape.nom === "bilan" && (
        <>
          {etape.epreuve && <Verdict epreuve={etape.epreuve} lang={lang} />}
          <Correction faites={etape.faites} lang={lang} encore={() => setEtape({ nom: "choix" })} />
        </>
      )}
    </div>
  );
}
