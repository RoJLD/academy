import { useState } from "react";
import { Link } from "react-router-dom";
import { payoff, value, type Kind } from "../../scenes/blackScholes";
import { DEFAULTS, RANGES, writeSettings, type Settings } from "../../scenes/blackScholesSettings";
import { useLang } from "../../store/langStore";
import { Figure, format, Slider } from "./parts";

const W = 1000, H = 400;
/** Échelles fixes : la courbe bouge à l'écran, pas ses axes. */
const MIN_S = RANGES.s.min, MAX_S = RANGES.s.max, MAX_PRICE = 60;

const TEXT = {
  title: { fr: "Le prix de l'option selon le prix de l'action", en: "The option's price against the stock's price" },
  kind: { fr: "Option", en: "Option" },
  today: { fr: "prix de l'option aujourd'hui", en: "option price today" },
  end: { fr: "gain à l'échéance", en: "payoff at expiry" },
  slope: { fr: "pente de la courbe : le delta", en: "slope of the curve: the delta" },
  s: { fr: "Prix de l'action", en: "Stock price" },
  sigma: { fr: "Volatilité", en: "Volatility" },
  t: { fr: "Temps restant", en: "Time left" },
  k: { fr: "Prix d'exercice", en: "Strike" },
  r: { fr: "Taux sans risque", en: "Risk-free rate" },
  price: { fr: "Prix de l'option", en: "Option price" },
  delta: { fr: "Delta : action + 1", en: "Delta: stock + 1" },
  gamma: { fr: "Gamma : variation du delta", en: "Gamma: change in delta" },
  vega: { fr: "Véga : volatilité + 1 point", en: "Vega: volatility + 1 point" },
  theta: { fr: "Thêta : un jour de moins", en: "Theta: one day less" },
  rho: { fr: "Rhô : taux + 1 point", en: "Rho: rate + 1 point" },
  open: { fr: "Ouvrir en grand, avec le code", en: "Open full size, with the code" },
} as const;

/** La scène dans sa leçon : l'action, la volatilité et le temps, et un lien vers le studio dans le même état. */
export function BlackScholesScene() {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  return <BlackScholesPanel settings={settings} set={setSettings} />;
}

/** La scène, seule. Le studio (`studio`) l'agrandit et ajoute le prix d'exercice et le taux. */
export function BlackScholesPanel({ settings, set, studio = false }: {
  settings: Settings; set: (s: Settings) => void; studio?: boolean;
}) {
  const lang = useLang((s) => s.lang);
  const { num, percent, years } = format(lang);
  const { kind, s, sigma, months, k, r } = settings;
  const at = (stock: number) => value({ kind, s: stock, k, r: r / 100, sigma: sigma / 100, t: months / 12 });
  const now = at(s);

  const x = (stock: number) => ((stock - MIN_S) / (MAX_S - MIN_S)) * W;
  const y = (price: number) => H - (price / MAX_PRICE) * H;
  const stocks = Array.from({ length: 101 }, (_, i) => MIN_S + ((MAX_S - MIN_S) * i) / 100);
  const line = (f: (stock: number) => number) => stocks.map((v, i) => `${i ? "L" : "M"}${x(v).toFixed(1)} ${y(f(v)).toFixed(1)}`).join("");
  // Un bout de tangente autour du point : assez long pour lire la pente, assez court pour ne pas passer pour une courbe.
  const reach = 14;
  const tangent = `M${x(s - reach)} ${y(now.price - reach * now.delta)}L${x(s + reach)} ${y(now.price + reach * now.delta)}`;

  return (
    <figure className="my-6 rounded-lg border border-slate-200 bg-white p-4" data-scene="black-scholes">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <figcaption className="font-semibold text-slate-900">{TEXT.title[lang]}</figcaption>
        <div role="group" aria-label={TEXT.kind[lang]} className="flex gap-1">
          {(["call", "put"] as Kind[]).map((v) => (
            <button key={v} type="button" aria-pressed={kind === v} onClick={() => set({ ...settings, kind: v })}
                    className={"min-h-[44px] rounded px-4 text-sm font-medium " +
                      (kind === v ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200")}>
              {v === "call" ? "Call" : "Put"}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={"block w-full overflow-hidden " + (studio ? "h-64 sm:h-96" : "h-56 sm:h-72")} role="img"
             aria-label={`${TEXT.title[lang]}. ${TEXT.price[lang]} : ${num(now.price)}. Delta : ${num(now.delta, 3)}`}>
          <path d={line((v) => payoff(kind, v, k))} fill="none" vectorEffect="non-scaling-stroke" strokeWidth={2} strokeDasharray="5 4" className="stroke-slate-500 dark:stroke-slate-400" />
          <path d={line((v) => at(v).price)} fill="none" vectorEffect="non-scaling-stroke" strokeWidth={2.5} className="stroke-[#257de0] dark:stroke-[#338ced]" data-curve="price" />
          <path d={tangent} fill="none" vectorEffect="non-scaling-stroke" strokeWidth={2.5} className="stroke-[#f47230] dark:stroke-[#e76624]" />
        </svg>
        {/* Hors du dessin, que la largeur étire : un cercle y deviendrait une ellipse. */}
        <span aria-hidden className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#257de0] ring-2 ring-white dark:bg-[#338ced] dark:ring-slate-800"
              style={{ left: `${(x(s) / W) * 100}%`, top: `${Math.max(0, y(now.price) / H) * 100}%` }} />
      </div>
      <div className="mt-1 flex justify-between border-t border-slate-200 pt-1 text-xs text-slate-600">
        <span>{MIN_S}</span><span>{TEXT.s[lang]}</span><span>{MAX_S}</span>
      </div>

      <ul className="!mb-0 mt-2 !list-none !pl-0 text-xs text-slate-600">
        <li className="flex items-center gap-2"><span aria-hidden className="h-0.5 w-5 shrink-0 bg-[#257de0] dark:bg-[#338ced]" />{TEXT.today[lang]}</li>
        <li className="flex items-center gap-2"><span aria-hidden className="w-5 shrink-0 border-t-2 border-dashed border-slate-500 dark:border-slate-400" />{TEXT.end[lang]}</li>
        <li className="flex items-center gap-2"><span aria-hidden className="h-0.5 w-5 shrink-0 bg-[#f47230] dark:bg-[#e76624]" />{TEXT.slope[lang]}</li>
      </ul>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Slider label={TEXT.s[lang]} value={String(s)} range={RANGES.s} at={s} set={(v) => set({ ...settings, s: v })} />
        <Slider label={TEXT.sigma[lang]} value={percent(sigma)} range={RANGES.sigma} at={sigma} set={(v) => set({ ...settings, sigma: v })} />
        <Slider label={TEXT.t[lang]} value={years(months)} range={RANGES.months} at={months} set={(v) => set({ ...settings, months: v })} />
        {studio && (
          <>
            <Slider label={TEXT.k[lang]} value={String(k)} range={RANGES.k} at={k} set={(v) => set({ ...settings, k: v })} />
            <Slider label={TEXT.r[lang]} value={percent(r)} range={RANGES.r} at={r} set={(v) => set({ ...settings, r: v })} />
          </>
        )}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3" aria-live="polite">
        <Figure label={TEXT.price[lang]} value={num(now.price)} />
        <Figure label={TEXT.delta[lang]} value={num(now.delta, 3)} />
        <Figure label={TEXT.gamma[lang]} value={num(now.gamma, 3)} />
        <Figure label={TEXT.vega[lang]} value={num(now.vega, 3)} />
        <Figure label={TEXT.theta[lang]} value={num(now.theta, 3)} />
        <Figure label={TEXT.rho[lang]} value={num(now.rho, 3)} />
      </dl>

      {!studio && (
        <Link to={{ pathname: "/studio/black-scholes", search: writeSettings(settings) }} className="tap mt-3 inline-flex items-center text-sm text-brand-700 hover:underline">
          {TEXT.open[lang]}
        </Link>
      )}
    </figure>
  );
}
