import { Link } from "react-router-dom";
import type { Lang } from "../content/types";
import { useTitre } from "../hooks/useTitre";
import { BESOINS, useBesoins, type Besoin } from "../store/besoinsStore";
import { useLang } from "../store/langStore";
import { UI } from "../ui";

const TEXTE = {
  intro: {
    fr: "Coche ce qui t'aide à apprendre. Tu n'as rien à justifier, et tu peux changer d'avis quand tu veux.",
    en: "Tick what helps you learn. You need no reason, and you can change your mind at any time.",
  },
  prive: {
    fr: "Tes choix restent dans ce navigateur : ils ne sont ni envoyés, ni mis dans le fichier de sauvegarde. Coche-les aussi sur ton autre appareil.",
    en: "Your choices stay in this browser: they are not sent, nor put in the saved file. Tick them on your other device too.",
  },
  essayer: { fr: "Aller à l'entraînement", en: "Go to practice" },
} as const;

const CHOIX: Record<Besoin, Record<"titre" | "effet", Record<Lang, string>>> = {
  "sans-chrono": {
    titre: { fr: "Pas de chronomètre", en: "No clock" },
    effet: {
      fr: "À l'entraînement, tu choisis un nombre de questions au lieu d'une durée, et ton temps n'est plus montré. Les épreuves des grades gardent leur limite de temps.",
      en: "In practice, you pick a number of questions instead of a length, and your time is no longer shown. Grade tests keep their time limit.",
    },
  },
  "exemple-d-abord": {
    titre: { fr: "Un exemple d'abord", en: "An example first" },
    effet: {
      fr: "« Travailler une notion » commence toujours par un exemple corrigé, même quand tu l'as déjà réussie.",
      en: "\"Work on one topic\" always starts with a worked example, even when you got the topic right before.",
    },
  },
  "texte-aere": {
    titre: { fr: "Texte plus grand et aéré", en: "Larger, airier text" },
    effet: { fr: "Sur tout le site, avec plus d'espace entre les lignes.", en: "Across the whole site, with more space between lines." },
  },
};

/** Ce qui aide la personne : elle coche, le site suit aussitôt. Aucun trouble n'est demandé ni deviné. */
export default function BesoinsPage() {
  const lang = useLang((s) => s.lang);
  const { coches, basculer } = useBesoins();
  useTitre(UI.needs[lang]);
  return (
    <div className="max-w-3xl text-slate-800">
      <h2 className="text-2xl font-semibold text-slate-900 mb-1">{UI.needs[lang]}</h2>
      <p className="text-slate-600 mb-6">{TEXTE.intro[lang]}</p>
      <ul className="space-y-3">
        {BESOINS.map((b) => (
          <li key={b} className="border border-slate-200 rounded-md bg-white">
            <label className="flex items-start gap-3 p-4 cursor-pointer">
              <input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={coches.includes(b)} onChange={() => basculer(b)}
                     aria-labelledby={`${b}-titre`} aria-describedby={`${b}-effet`} />
              <span>
                <span id={`${b}-titre`} className="block font-semibold">{CHOIX[b].titre[lang]}</span>
                <span id={`${b}-effet`} className="block text-sm text-slate-600 mt-1">{CHOIX[b].effet[lang]}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <p className="text-sm text-slate-600 my-4">{TEXTE.prive[lang]}</p>
      <Link to="/entrainement" className="tap inline-flex items-center text-brand-700 underline">{TEXTE.essayer[lang]}</Link>
    </div>
  );
}
