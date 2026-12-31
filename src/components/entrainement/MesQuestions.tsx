import { useRef, useState, type ChangeEvent } from "react";
import type { Lang } from "../../content/types";
import { lireQuestions } from "../../entrainement/perso";
import { usePerso } from "../../store/persoStore";
import { bouton, discret, TEXTE } from "./textes";

/** Les questions que l'élève apporte : charger un fichier, s'y exercer, les retirer. */
export function MesQuestions({ lang, exercer }: { lang: Lang; exercer: () => void }) {
  const { questions, ajouter, retirer } = usePerso();
  const [message, setMessage] = useState("");
  const champ = useRef<HTMLInputElement>(null);
  const choisir = async (e: ChangeEvent<HTMLInputElement>) => {
    const fichier = e.target.files?.[0];
    e.target.value = "";
    if (!fichier) return;
    const lues = lireQuestions(await fichier.text());
    if (lues?.length) ajouter(lues);
    setMessage(lues?.length ? `${TEXTE.persoLues[lang]}${lues.length}.` : TEXTE.persoIllisible[lang]);
  };
  const oublier = () => {
    if (!window.confirm(TEXTE.persoConfirmer[lang])) return;
    retirer();
    setMessage("");
  };
  return (
    <section className="mt-10 pt-6 border-t border-slate-200">
      <h3 className="text-lg font-semibold mb-1">{TEXTE.perso[lang]}</h3>
      <p className="text-slate-600 mb-4">{TEXTE.persoIntro[lang]}</p>
      {questions.length > 0 && <p className="mb-4">{TEXTE.persoNombre[lang]}{questions.length}.</p>}
      <div className="flex flex-wrap gap-2">
        {questions.length > 0 && <button type="button" className={bouton} onClick={exercer}>{TEXTE.persoExercer[lang]}</button>}
        <button type="button" className={questions.length ? discret : bouton} onClick={() => champ.current?.click()}>{TEXTE.persoCharger[lang]}</button>
        {questions.length > 0 && <button type="button" className={discret} onClick={oublier}>{TEXTE.persoRetirer[lang]}</button>}
        <input ref={champ} type="file" accept=".json,application/json" className="hidden" aria-label={TEXTE.persoCharger[lang]} onChange={choisir} />
      </div>
      {message && <p role="status" className="text-sm text-slate-800 mt-3">{message}</p>}
    </section>
  );
}
