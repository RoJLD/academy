import { useLang } from "../../store/langStore";

const STEPS = {
  fr: [
    ["Tirer", "un nombre au hasard Z, loi normale"],
    ["Simuler", "le prix final S de l'action"],
    ["Payer", "le gain max(S − K, 0)"],
    ["Moyenner", "tous les gains, puis actualiser"],
  ],
  en: [
    ["Draw", "a random number Z, normal law"],
    ["Simulate", "the stock's final price S"],
    ["Pay", "the payoff max(S − K, 0)"],
    ["Average", "every payoff, then discount"],
  ],
} as const;
const REPEAT = { fr: "à répéter N fois", en: "repeat N times" } as const;

/** Schéma de la méthode : trois étapes répétées, puis la moyenne. En colonne sur un écran étroit. */
export function MonteCarloSteps() {
  const lang = useLang((s) => s.lang);
  const box = (i: number) => (
    <li className="flex-1 rounded border border-slate-200 bg-white p-3">
      <span className="block font-semibold text-slate-900">{i + 1}. {STEPS[lang][i][0]}</span>
      <span className="block text-sm text-slate-600">{STEPS[lang][i][1]}</span>
    </li>
  );
  const arrow = (
    <li aria-hidden className="self-center text-slate-500">
      <span className="hidden md:inline">→</span><span className="md:hidden">↓</span>
    </li>
  );
  return (
    <ol className="!mb-6 mt-4 flex !list-none flex-col gap-2 !pl-0 md:flex-row md:items-stretch">
      <li className="rounded-lg border border-dashed border-slate-400 p-2 md:flex-[3]">
        <ol className="!mb-0 flex !list-none flex-col gap-2 !pl-0 md:flex-row">
          {box(0)}{arrow}{box(1)}{arrow}{box(2)}
        </ol>
        <span className="mt-1 block text-center text-xs text-slate-600">{REPEAT[lang]}</span>
      </li>
      {arrow}
      {box(3)}
    </ol>
  );
}
