import { useState } from "react";
import type { Lang } from "../../content/types";
import { EXPERTISES, grade, gradeMetier, JOURS, joursReussis, METIERS, minutes, PALIERS, SEUIL } from "../../entrainement/grades";
import type { Epreuve, ExpertiseId, Palier } from "../../entrainement/types";
import { useBesoin } from "../../store/besoinsStore";
import { useEntrainement } from "../../store/entrainementStore";
import { FraicheurDe } from "./Fraicheur";
import { bouton, GRADES, NOMS, TEXTE } from "./textes";

const nomDe = (g: Palier | 0 | null, lang: Lang) => (g ? GRADES[g][lang] : TEXTE.sansGrade[lang]);

/** Le grade de chaque expertise, l'épreuve pour l'obtenir, et le grade par métier. */
export function Grades({ lang, passer }: { lang: Lang; passer: (e: ExpertiseId, p: Palier) => void }) {
  const epreuves = useEntrainement((s) => s.epreuves);
  const sansChrono = useBesoin("sans-chrono");
  return (
    <section className="mt-10 pt-6 border-t border-slate-200">
      <h3 className="text-lg font-semibold mb-1">{TEXTE.grades[lang]}</h3>
      <p className="text-slate-600 mb-4">{TEXTE.gradesIntro[lang]} {TEXTE.calculatrice[lang]} {TEXTE.lireNonEcrire[lang]}{sansChrono && ` ${TEXTE.epreuveChrono[lang]}`}</p>
      <ul className="space-y-3">
        {EXPERTISES.map((e) => <Expertise key={e} id={e} lang={lang} passer={passer} />)}
        {METIERS.map((m) => {
          const g = gradeMetier(epreuves, m);
          const sans = m.indispensables.filter((i) => !i.expertise).map((i) => i.titre[lang]);
          return (
            <li key={m.id} className="border border-slate-200 rounded-md p-4 bg-white">
              <p><strong>{m.titre[lang]}</strong>{" · "}{nomDe(g, lang)}</p>
              <p className="text-sm text-slate-600 mt-1">{TEXTE.metier[lang]}</p>
              {sans.length > 0 && <p className="text-sm text-slate-600 mt-1">{TEXTE.sansEpreuve[lang]}{sans.join(", ")}.</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Expertise({ id, lang, passer }: { id: ExpertiseId; lang: Lang; passer: (e: ExpertiseId, p: Palier) => void }) {
  const epreuves = useEntrainement((s) => s.epreuves);
  const acquis = grade(epreuves, id);
  const [palier, setPalier] = useState<Palier>(Math.min(acquis + 1, 4) as Palier);
  const enCours = PALIERS.filter((p) => p > acquis && joursReussis(epreuves, id, p) > 0).pop();
  return (
    <li className="border border-slate-200 rounded-md p-4 bg-white">
      <p><strong>{NOMS[id][lang]}</strong>{" · "}{nomDe(acquis, lang)}<FraicheurDe domaine={id} lang={lang} /></p>
      {enCours && <p className="text-sm text-slate-600 mt-1">{GRADES[enCours][lang]}{lang === "fr" ? " : " : ": "}{TEXTE.encoreUnJour[lang]}</p>}
      <div className="flex flex-wrap items-center gap-2 mt-3">
        <select value={palier} onChange={(e) => setPalier(Number(e.target.value) as Palier)} aria-label={`${TEXTE.palier[lang]}, ${NOMS[id][lang]}`}
                className="border border-slate-400 rounded px-3 min-h-11 bg-white text-base">
          {PALIERS.map((p) => <option key={p} value={p}>{GRADES[p][lang]}</option>)}
        </select>
        <button type="button" className={bouton} onClick={() => passer(id, palier)} aria-label={`${TEXTE.passerEpreuve[lang]}, ${NOMS[id][lang]}`}>
          {TEXTE.passerEpreuve[lang]}
        </button>
        <span className="text-sm text-slate-600">{minutes(id, palier)} min {TEXTE.auPlus[lang]}</span>
      </div>
    </li>
  );
}

/** Après une épreuve : réussie ou non, et ce qui reste à faire pour le grade. */
export function Verdict({ epreuve, lang }: { epreuve: Epreuve; lang: Lang }) {
  const epreuves = useEntrainement((s) => s.epreuves);
  const reussie = epreuve.justes >= SEUIL;
  const acquis = joursReussis(epreuves, epreuve.expertise, epreuve.palier) >= JOURS;
  return (
    <p className="border border-slate-200 rounded-md p-4 bg-white my-4" role="status">
      <strong>{NOMS[epreuve.expertise][lang]}, {GRADES[epreuve.palier][lang]}{lang === "fr" ? " : " : ": "}{(reussie ? TEXTE.reussie : TEXTE.manquee)[lang]}</strong>
      {" "}{epreuve.justes}/{epreuve.total}. {(!reussie ? TEXTE.ilFaut : acquis ? TEXTE.acquis : TEXTE.revenir)[lang]}
    </p>
  );
}
