import { useRef, useState, type ChangeEvent } from "react";
import type { Lang } from "../../content/types";
import { useAcademyStore } from "../../store/academyStore";
import { useEntrainement } from "../../store/entrainementStore";
import { ecrire, fusionner, lire, type Donnees } from "../../store/sauvegarde";
import { telecharger } from "../../telecharger";

const TEXTE = {
  titre: { fr: "Ta progression", en: "Your progress" },
  intro: {
    fr: "Elle n'existe que dans ce navigateur. Sauvegarde-la dans un fichier pour la garder ou la reprendre sur un autre appareil.",
    en: "It only exists in this browser. Save it to a file to keep it or to carry on with another device.",
  },
  sauver: { fr: "Sauvegarder", en: "Save" },
  reprendre: { fr: "Reprendre une sauvegarde", en: "Load a saved file" },
  refus: { fr: "Ce fichier n'est pas une sauvegarde d'Academy. Rien n'a changé.", en: "This is not an Academy file. Nothing changed." },
} as const;

const bilan = (d: Donnees, lang: Lang) => {
  const lecons = Object.values(d.progression).reduce((n, c) => n + c.completed.length, 0);
  return lang === "fr"
    ? `Sauvegarde ajoutée. Tu as maintenant ${lecons} leçon${lecons > 1 ? "s" : ""} terminée${lecons > 1 ? "s" : ""} et ${d.reponses.length} réponse${d.reponses.length > 1 ? "s" : ""} d'entraînement.`
    : `File added. You now have ${lecons} completed lesson${lecons === 1 ? "" : "s"} and ${d.reponses.length} practice answer${d.reponses.length === 1 ? "" : "s"}.`;
};

const ici = (): Donnees => {
  const { reponses, epreuves } = useEntrainement.getState();
  return { progression: useAcademyStore.getState().progress, reponses, epreuves };
};

const bouton = "px-4 py-2 rounded text-sm font-medium bg-slate-200 text-slate-700 hover:bg-slate-300";

/** Emporter sa progression dans un fichier, et l'ajouter à celle d'un autre appareil. */
export function Sauvegarde({ lang }: { lang: Lang }) {
  const champ = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");

  const sauver = () => {
    const at = new Date().toISOString();
    telecharger(`academy-${at.slice(0, 10)}.json`, ecrire(ici(), at));
  };
  const choisir = async (e: ChangeEvent<HTMLInputElement>) => {
    const fichier = e.target.files?.[0];
    e.target.value = "";   // le même fichier peut être choisi deux fois
    if (!fichier) return;
    const recu = lire(await fichier.text().catch(() => ""));
    if (!recu) return setMessage(TEXTE.refus[lang]);
    const tout = fusionner(ici(), recu);
    useAcademyStore.setState({ progress: tout.progression });
    useEntrainement.setState({ reponses: tout.reponses, epreuves: tout.epreuves });
    setMessage(bilan(tout, lang));
  };

  return (
    <section className="mt-10 pt-6 border-t border-slate-200">
      <h3 className="text-lg font-semibold text-slate-900 mb-1">{TEXTE.titre[lang]}</h3>
      <p className="text-sm text-slate-600 mb-3">{TEXTE.intro[lang]}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={bouton} onClick={sauver}>{TEXTE.sauver[lang]}</button>
        <button type="button" className={bouton} onClick={() => champ.current?.click()}>{TEXTE.reprendre[lang]}</button>
        <input ref={champ} type="file" accept=".json,application/json" className="hidden" aria-label={TEXTE.reprendre[lang]} onChange={choisir} />
      </div>
      <p role="status" className="text-sm text-slate-800 mt-3">{message}</p>
    </section>
  );
}
