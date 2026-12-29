import { useMemo, useState } from "react";
import { blackScholesCall, simulate, STEPS } from "../../scenes/monteCarlo";
import { useLang } from "../../store/langStore";

const S0 = 100, K = 100, R = 0.03;
const COUNTS = [10, 100, 1_000, 10_000, 100_000];
/** Échelles fixes : l'éventail s'élargit à l'écran quand la volatilité ou la durée monte. */
const MAX_T = 2, MAX_S = 250;
const W = 1000, H = 400;

const TEXT = {
  title: { fr: "Trajectoires simulées d'une action", en: "Simulated paths of a stock" },
  sigma: { fr: "Volatilité", en: "Volatility" },
  t: { fr: "Durée", en: "Maturity" },
  n: { fr: "Trajectoires", en: "Paths" },
  redraw: { fr: "Nouveau tirage", en: "New draw" },
  above: { fr: "finit au-dessus du prix d'exercice : le call paie", en: "ends above the strike: the call pays" },
  below: { fr: "finit en dessous : il ne paie rien", en: "ends below: it pays nothing" },
  estimate: { fr: "Prix simulé", en: "Simulated price" },
  exact: { fr: "Formule de Black-Scholes", en: "Black-Scholes formula" },
  paying: { fr: "Trajectoires qui paient", en: "Paths that pay" },
  strike: { fr: "exercice 100", en: "strike 100" },
  note: {
    fr: "Action à 100, prix d'exercice 100, taux 3 %. On dessine au plus 100 trajectoires ; le prix les compte toutes.",
    en: "Stock at 100, strike 100, rate 3%. At most 100 paths are drawn; the price counts them all.",
  },
} as const;

/** Scène réglable de la leçon Monte-Carlo. */
export function MonteCarloScene() {
  const lang = useLang((s) => s.lang);
  const [sigma, setSigma] = useState(20);
  const [months, setMonths] = useState(12);
  const [count, setCount] = useState(2);
  const [seed, setSeed] = useState(1);

  const params = { s0: S0, k: K, r: R, sigma: sigma / 100, t: months / 12 };
  const sim = useMemo(
    () => simulate({ s0: S0, k: K, r: R, sigma: sigma / 100, t: months / 12, n: COUNTS[count], seed }),
    [sigma, months, count, seed],
  );
  const locale = lang === "fr" ? "fr-FR" : "en-GB";
  const num = (x: number, d = 2) => x.toLocaleString(locale, { minimumFractionDigits: d, maximumFractionDigits: d });
  const years = (m: number) => (m % 12 === 0
    ? `${m / 12} ${lang === "fr" ? (m > 12 ? "ans" : "an") : (m > 12 ? "years" : "year")}`
    : `${m} ${lang === "fr" ? "mois" : "months"}`);

  const x = (j: number) => (j / STEPS) * (params.t / MAX_T) * W;
  const y = (s: number) => H - (s / MAX_S) * H;
  const line = (path: number[]) => path.map((s, j) => `${j ? "L" : "M"}${x(j).toFixed(1)} ${y(s).toFixed(1)}`).join("");
  // Les trajectoires qui paient passent au-dessus des autres.
  const ordered = [...sim.paths].sort((a, b) => Number(a[STEPS] > K) - Number(b[STEPS] > K));

  return (
    <figure className="my-6 rounded-lg border border-slate-200 bg-white p-4 not-italic" data-scene="monte-carlo">
      <figcaption className="mb-3 font-semibold text-slate-900">{TEXT.title[lang]}</figcaption>

      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block h-56 w-full overflow-hidden sm:h-72" role="img"
             aria-label={`${TEXT.title[lang]}. ${TEXT.estimate[lang]} : ${num(sim.price)} ± ${num(sim.margin)}`}>
          {ordered.map((path, i) => (
            <path key={i} d={line(path)} fill="none" vectorEffect="non-scaling-stroke" strokeWidth={path[STEPS] > K ? 1.25 : 1}
                  className={path[STEPS] > K ? "stroke-[#257de0] dark:stroke-[#338ced]" : "stroke-slate-300 dark:stroke-slate-600"}
                  opacity={sim.paths.length > 20 ? 0.6 : 1} />
          ))}
          <line x1={0} x2={W} y1={y(K)} y2={y(K)} vectorEffect="non-scaling-stroke" strokeWidth={1.5} strokeDasharray="5 4"
                className="stroke-slate-700 dark:stroke-slate-200" />
        </svg>
        <span className="absolute right-0 rounded bg-white px-1 text-xs text-slate-700" style={{ top: `calc(${(y(K) / H) * 100}% + 4px)` }}>
          {TEXT.strike[lang]}
        </span>
        <div className="mt-1 flex justify-between border-t border-slate-200 pt-1 text-xs text-slate-600">
          <span>0</span><span>{years(12)}</span><span>{years(24)}</span>
        </div>
      </div>

      <ul className="!mb-0 mt-2 !list-none !pl-0 text-xs text-slate-600">
        <li className="flex items-center gap-2"><span aria-hidden className="h-0.5 w-5 shrink-0 bg-[#257de0] dark:bg-[#338ced]" />{TEXT.above[lang]}</li>
        <li className="flex items-center gap-2"><span aria-hidden className="h-0.5 w-5 shrink-0 bg-slate-300 dark:bg-slate-600" />{TEXT.below[lang]}</li>
      </ul>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Slider label={TEXT.sigma[lang]} value={lang === "fr" ? `${sigma} %` : `${sigma}%`} min={5} max={60} step={5} at={sigma} set={setSigma} />
        <Slider label={TEXT.t[lang]} value={years(months)} min={3} max={24} step={3} at={months} set={setMonths} />
        <Slider label={TEXT.n[lang]} value={COUNTS[count].toLocaleString(locale)} min={0} max={COUNTS.length - 1} step={1} at={count} set={setCount} />
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-3" aria-live="polite">
        <Figure label={TEXT.estimate[lang]} value={`${num(sim.price)} ± ${num(sim.margin)}`} />
        <Figure label={TEXT.exact[lang]} value={num(blackScholesCall(params))} />
        <Figure label={TEXT.paying[lang]} value={lang === "fr" ? `${num(sim.above * 100, 0)} %` : `${num(sim.above * 100, 0)}%`} />
      </dl>

      <button type="button" onClick={() => setSeed((s) => s + 1)}
              className="mt-4 min-h-[44px] rounded bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700">
        {TEXT.redraw[lang]}
      </button>
      <p className="!mb-0 mt-3 text-xs text-slate-600">{TEXT.note[lang]}</p>
    </figure>
  );
}

function Slider({ label, value, at, set, ...range }: {
  label: string; value: string; min: number; max: number; step: number; at: number; set: (v: number) => void;
}) {
  return (
    <label className="block text-sm text-slate-700">
      <span className="flex justify-between gap-2"><span>{label}</span><span className="font-medium tabular-nums">{value}</span></span>
      <input type="range" {...range} value={at} aria-valuetext={value} onChange={(e) => set(Number(e.target.value))}
             className="mt-1 h-8 w-full accent-brand-600" />
    </label>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-slate-600">{label}</dt>
      <dd className="text-lg font-semibold tabular-nums text-slate-900">{value}</dd>
    </div>
  );
}
