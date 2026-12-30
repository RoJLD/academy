import { useState } from "react";
import { Link } from "react-router-dom";
import { AVIS_VIDE, CITATIONS, CITER, estVide, QUESTIONS_AVIS, texteAvis, type Avis, type Citation } from "../avis";
import { bouton, discret } from "../components/entrainement/textes";
import { useTitre } from "../hooks/useTitre";
import { useLang } from "../store/langStore";
import { UI } from "../ui";

const TEXTE = {
  intro: {
    fr: "Academy aide à préparer des entretiens en finance quantitative et en programmation. Un quart d'heure suffit pour un premier avis, et ce qui ne va pas est le plus utile.",
    en: "Academy helps you prepare for quantitative finance and programming interviews. Fifteen minutes is enough for a first opinion, and what goes wrong is the most useful part.",
  },
  parcours: { fr: "Par où commencer", en: "Where to start" },
  entrainement: { fr: "Deux minutes d'entraînement", en: "Two minutes of practice" },
  entrainementAide: { fr: "Choisis « 2 min » et garde les autres réglages.", en: "Pick \"2 min\" and keep the other settings." },
  lecon: { fr: "Une leçon et son quiz, au choix", en: "One lesson and its quiz, your choice" },
  revenir: { fr: "Reviens un autre jour, si tu en as envie", en: "Come back another day, if you feel like it" },
  revenirAide: { fr: "Si tu ne reviens pas, dis pourquoi : c'est un avis aussi.", en: "If you do not come back, say why: that is feedback too." },
  avis: { fr: "Donner mon avis", en: "Give feedback" },
  prive: {
    fr: "Ce que tu écris ici ne part pas tout seul. Le bouton prépare un message, et c'est toi qui l'envoies à la personne qui t'a donné ce lien. Tes réponses aux exercices n'y sont pas.",
    en: "What you write here is not sent on its own. The button prepares a message, and you send it to the person who gave you this link. Your exercise answers are not in it.",
  },
  copier: { fr: "Copier mon avis", en: "Copy my feedback" },
  partager: { fr: "Partager mon avis", en: "Share my feedback" },
  copie: { fr: "Copié. Colle-le dans ta conversation avec la personne qui t'a donné ce lien.", en: "Copied. Paste it in your conversation with the person who gave you this link." },
  refus: { fr: "La copie n'a pas marché. Sélectionne le texte ci-dessous et copie-le.", en: "Copying did not work. Select the text below and copy it." },
  sansLien: { fr: "Personne ne t'a donné ce lien ?", en: "Nobody gave you this link?" },
  contact: { fr: "Écris par la page de contact", en: "Write through the contact page" },
} as const;

const LECONS = [
  { vers: "/probabilites/bayes", nom: { fr: "Bayes sans se tromper, sans prérequis en finance", en: "Bayes' rule, no finance needed (in French)" } },
  { vers: "/quant/monte-carlo", nom: { fr: "Le prix d'une option par simulation", en: "Pricing an option by simulation" } },
  { vers: "/cpp/premier-programme", nom: { fr: "Un premier programme en C++", en: "A first C++ program (in French)" } },
];

const lien = "text-brand-700 underline";

/** Un premier essai guidé, puis un avis que la personne envoie elle-même : le site n'a pas de serveur et ne reçoit rien. */
export default function EssaiPage() {
  const lang = useLang((s) => s.lang);
  const [avis, setAvis] = useState<Avis>(AVIS_VIDE);
  const [etat, setEtat] = useState<"" | "copie" | "refus">("");
  useTitre(UI.feedback[lang]);
  const changer = (x: Partial<Avis>) => { setAvis((a) => ({ ...a, ...x })); setEtat(""); };
  const texte = texteAvis(avis, lang);
  const vide = estVide(avis);

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(texte);
      setEtat("copie");
    } catch {
      setEtat("refus");
    }
  };
  // Fermer le menu de partage lève une erreur : ce n'est pas une panne.
  const partager = () => navigator.share({ text: texte }).catch((e: Error) => { if (e.name !== "AbortError") return copier(); });

  return (
    <div className="max-w-3xl text-slate-800">
      <h2 className="text-2xl font-semibold text-slate-900 mb-1">{UI.feedback[lang]}</h2>
      <p className="text-slate-600 mb-6">{TEXTE.intro[lang]}</p>

      <h3 className="text-lg font-semibold mb-2">{TEXTE.parcours[lang]}</h3>
      <ol className="list-decimal pl-6 space-y-4 mb-10">
        <li>
          <Link to="/entrainement" className={lien}>{TEXTE.entrainement[lang]}</Link>
          <p className="text-sm text-slate-600">{TEXTE.entrainementAide[lang]}</p>
        </li>
        <li>
          {TEXTE.lecon[lang]}
          <ul className="list-disc pl-5 mt-1 space-y-2">
            {LECONS.map((l) => <li key={l.vers}><Link to={l.vers} className={lien}>{l.nom[lang]}</Link></li>)}
          </ul>
        </li>
        <li>
          {TEXTE.revenir[lang]}
          <p className="text-sm text-slate-600">{TEXTE.revenirAide[lang]}</p>
        </li>
      </ol>

      <section aria-labelledby="avis">
        <h3 id="avis" className="text-lg font-semibold mb-1">{TEXTE.avis[lang]}</h3>
        <p className="text-sm text-slate-600 mb-4">{TEXTE.prive[lang]}</p>
        {(["bloque", "utile", "manque"] as const).map((q) => (
          <label key={q} className="block mb-4">
            <span className="block font-medium mb-1">{QUESTIONS_AVIS[q][lang]}</span>
            <textarea rows={3} value={avis[q]} onChange={(e) => changer({ [q]: e.target.value })}
                      className="w-full p-2 border border-slate-200 rounded bg-white text-base" />
          </label>
        ))}
        <fieldset className="mb-4">
          <legend className="font-medium mb-1">{CITER[lang]}</legend>
          {(Object.keys(CITATIONS) as Citation[]).map((c) => (
            <label key={c} className="tap flex items-center gap-2 py-1.5">
              <input type="radio" name="citation" checked={avis.citation === c} onChange={() => changer({ citation: c })} /> {CITATIONS[c][lang]}
            </label>
          ))}
        </fieldset>
        <div className="flex flex-wrap gap-2">
          {"share" in navigator && <button type="button" className={bouton} disabled={vide} onClick={partager}>{TEXTE.partager[lang]}</button>}
          <button type="button" className={"share" in navigator ? `${discret} disabled:opacity-50 disabled:cursor-not-allowed` : bouton} disabled={vide} onClick={copier}>{TEXTE.copier[lang]}</button>
        </div>
        <p role="status" className="text-sm mt-3">{etat && TEXTE[etat][lang]}</p>
        {etat === "refus" && (
          <textarea readOnly rows={8} value={texte} aria-label={TEXTE.avis[lang]} onFocus={(e) => e.target.select()}
                    className="w-full p-2 mt-2 border border-slate-200 rounded bg-white text-base" />
        )}
        <p className="text-sm text-slate-600 mt-6">
          {TEXTE.sansLien[lang]} <a href="https://robin-denis.com/#contact" className={lien}>{TEXTE.contact[lang]}</a>.
        </p>
      </section>
    </div>
  );
}
