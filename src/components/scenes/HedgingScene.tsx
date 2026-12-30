import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { hedge, histogram, SCENARIOS } from "../../scenes/hedging";
import { DEFAULTS, RANGES, RHYTHMS, toParams, writeSettings, type Settings } from "../../scenes/hedgingSettings";
import { useLang } from "../../store/langStore";
import { Figure, format, Slider } from "./parts";

const W = 1000, H = 400;
/** Échelle fixe : la forme change à l'écran, pas l'axe. Les résultats plus extrêmes vont dans les barres du bord. */
const MIN = -8, MAX = 8, WIDTH = 0.5;

const TEXT = {
  title: { fr: "Résultat du vendeur d'un call, couvert", en: "Result of a hedged call seller" },
  rhythm: { fr: "Ajuster la couverture", en: "Adjust the hedge" },
  rhythms: { fr: ["chaque jour", "chaque semaine", "chaque mois", "jamais"], en: ["every day", "every week", "every month", "never"] },
  loss: { fr: "scénarios où il perd", en: "scenarios where they lose" },
  gain: { fr: "scénarios où il gagne", en: "scenarios where they gain" },
  average: { fr: "résultat moyen", en: "average result" },
  less: { fr: "ou moins", en: "or less" },
  more: { fr: "ou plus", en: "or more" },
  fee: { fr: "Frais par ordre", en: "Fees per order" },
  realized: { fr: "Volatilité réalisée", en: "Realised volatility" },
  sold: { fr: "Volatilité vendue", en: "Volatility sold" },
  months: { fr: "Durée", en: "Maturity" },
  k: { fr: "Prix d'exercice", en: "Strike" },
  premium: { fr: "Prime encaissée", en: "Premium collected" },
  mean: { fr: "Résultat moyen", en: "Average result" },
  spread: { fr: "Erreur de couverture", en: "Hedging error" },
  fees: { fr: "Frais payés, en moyenne", en: "Fees paid, on average" },
  traded: { fr: "Montant échangé, en moyenne", en: "Amount traded, on average" },
  losing: { fr: "Scénarios perdants", en: "Losing scenarios" },
  redraw: { fr: "Nouveau tirage", en: "New draw" },
  open: { fr: "Ouvrir en grand, avec le code", en: "Open full size, with the code" },
  note: {
    fr: "Action à 100 au départ, taux nul. L'erreur de couverture est l'écart-type des résultats.",
    en: "Stock at 100 at the start, zero rate. The hedging error is the standard deviation of the results.",
  },
} as const;

/** La scène dans sa leçon : le rythme, les frais et la volatilité réalisée, et un lien vers le studio. */
export function HedgingScene() {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  return <HedgingPanel settings={settings} set={setSettings} />;
}

/** La scène, seule. Le studio (`studio`) l'agrandit et ajoute la volatilité vendue, la durée et le prix d'exercice. */
export function HedgingPanel({ settings, set, studio = false }: {
  settings: Settings; set: (s: Settings) => void; studio?: boolean;
}) {
  const lang = useLang((s) => s.lang);
  const { count, num, percent, years } = format(lang);
  const [seed, setSeed] = useState(1);
  const { every, fee, realized, sold, months, k } = settings;
  const o = useMemo(() => hedge(toParams({ every, fee, realized, sold, months, k }, seed)), [every, fee, realized, sold, months, k, seed]);
  const bins = histogram(o.results, MIN, MAX, WIDTH);
  const losing = o.results.filter((x) => x < 0).length / o.results.length;

  const top = Math.max(0.5, ...bins);
  const x = (v: number) => ((Math.min(MAX, Math.max(MIN, v)) - MIN) / (MAX - MIN)) * W;
  const bar = W / bins.length;
  const range = (i: number) => {
    const from = MIN + i * WIDTH;
    if (i === 0) return `${num(from + WIDTH, 1)} ${TEXT.less[lang]}`;
    if (i === bins.length - 1) return `${num(from, 1)} ${TEXT.more[lang]}`;
    return `${num(from, 1)} … ${num(from + WIDTH, 1)}`;
  };

  return (
    <figure className="my-6 rounded-lg border border-slate-200 bg-white p-4" data-scene="hedging">
      <figcaption className="font-semibold text-slate-900">{TEXT.title[lang]}</figcaption>
      <div role="group" aria-label={TEXT.rhythm[lang]} className="mb-3 mt-2 flex flex-wrap items-center gap-1">
        <span aria-hidden className="mr-2 w-full text-sm text-slate-700 sm:w-auto">{TEXT.rhythm[lang]}</span>
        {RHYTHMS.map((v, i) => (
          <button key={v} type="button" aria-pressed={every === v} onClick={() => set({ ...settings, every: v })}
                  className={"min-h-[44px] rounded px-3 text-sm font-medium " +
                    (every === v ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200")}>
            {TEXT.rhythms[lang][i]}
          </button>
        ))}
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={"block w-full " + (studio ? "h-64 sm:h-80" : "h-56 sm:h-64")} role="img"
             aria-label={`${TEXT.title[lang]}, ${count(SCENARIOS)}. ${TEXT.mean[lang]} : ${num(o.mean)}. ${TEXT.spread[lang]} : ${num(o.spread)}`}>
          {bins.map((share, i) => (
            <rect key={i} x={i * bar + 1.5} width={bar - 3} y={H - (share / top) * H} height={(share / top) * H}
                  className={MIN + i * WIDTH < 0 ? "fill-[#f47230] dark:fill-[#e76624]" : "fill-[#257de0] dark:fill-[#338ced]"}>
              <title>{`${range(i)} : ${num(share * 100, 1)} %`}</title>
            </rect>
          ))}
          <line x1={x(o.mean)} x2={x(o.mean)} y1={0} y2={H} vectorEffect="non-scaling-stroke" strokeWidth={2} strokeDasharray="5 4"
                className="stroke-slate-700 dark:stroke-slate-200" data-mean={o.mean.toFixed(3)} />
        </svg>
      </div>
      <div className="mt-1 grid grid-cols-3 border-t border-slate-200 pt-1 text-xs text-slate-600">
        <span>{MIN} {TEXT.less[lang]}</span><span className="text-center">0</span><span className="text-right">{MAX} {TEXT.more[lang]}</span>
      </div>

      <ul className="!mb-0 mt-2 flex !list-none flex-wrap gap-x-4 !pl-0 text-xs text-slate-600">
        <li className="flex items-center gap-2"><span aria-hidden className="h-3 w-3 shrink-0 bg-[#f47230] dark:bg-[#e76624]" />{TEXT.loss[lang]}</li>
        <li className="flex items-center gap-2"><span aria-hidden className="h-3 w-3 shrink-0 bg-[#257de0] dark:bg-[#338ced]" />{TEXT.gain[lang]}</li>
        <li className="flex items-center gap-2"><span aria-hidden className="h-3 shrink-0 border-l-2 border-dashed border-slate-700 dark:border-slate-200" />{TEXT.average[lang]}</li>
      </ul>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Slider label={TEXT.fee[lang]} value={lang === "fr" ? `${num(fee / 100)} %` : `${num(fee / 100)}%`} range={RANGES.fee} at={fee} set={(v) => set({ ...settings, fee: v })} />
        <Slider label={TEXT.realized[lang]} value={percent(realized)} range={RANGES.realized} at={realized} set={(v) => set({ ...settings, realized: v })} />
        {studio && (
          <>
            <Slider label={TEXT.sold[lang]} value={percent(sold)} range={RANGES.sold} at={sold} set={(v) => set({ ...settings, sold: v })} />
            <Slider label={TEXT.months[lang]} value={years(months)} range={RANGES.months} at={months} set={(v) => set({ ...settings, months: v })} />
            <Slider label={TEXT.k[lang]} value={String(k)} range={RANGES.k} at={k} set={(v) => set({ ...settings, k: v })} />
          </>
        )}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3" aria-live="polite">
        <Figure label={TEXT.premium[lang]} value={num(o.premium)} />
        <Figure label={TEXT.mean[lang]} value={num(o.mean)} />
        <Figure label={TEXT.spread[lang]} value={num(o.spread)} />
        <Figure label={TEXT.fees[lang]} value={num(o.fees)} />
        <Figure label={TEXT.traded[lang]} value={num(o.traded, 0)} />
        <Figure label={TEXT.losing[lang]} value={percent(Math.round(losing * 100))} />
      </dl>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" onClick={() => setSeed((s) => s + 1)}
                className="min-h-[44px] rounded bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700">
          {TEXT.redraw[lang]}
        </button>
        {!studio && (
          <Link to={{ pathname: "/studio/couverture", search: writeSettings(settings) }} className="tap inline-flex items-center text-sm text-brand-700 hover:underline">
            {TEXT.open[lang]}
          </Link>
        )}
      </div>
      <p className="!mb-0 mt-3 text-xs text-slate-600">{TEXT.note[lang]}</p>
    </figure>
  );
}
