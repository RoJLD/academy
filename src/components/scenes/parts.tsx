import type { Range } from "../../scenes/query";
import type { Lang } from "../../content/types";

/** Les pièces communes aux scènes : un curseur, un chiffre, et l'écriture des nombres dans chaque langue. */
export function Slider({ label, value, range: { name, min, max, step }, at, set }: {
  label: string; value: string; range: Range; at: number; set: (v: number) => void;
}) {
  return (
    <label className="block text-sm text-slate-700">
      <span className="flex justify-between gap-2"><span>{label}</span><span className="font-medium tabular-nums">{value}</span></span>
      <input type="range" name={name} min={min} max={max} step={step} value={at} aria-valuetext={value} onChange={(e) => set(Number(e.target.value))}
             className="mt-1 h-8 w-full accent-brand-600" />
    </label>
  );
}

export function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-slate-600">{label}</dt>
      <dd className="text-lg font-semibold tabular-nums text-slate-900">{value}</dd>
    </div>
  );
}

export function format(lang: Lang) {
  const locale = lang === "fr" ? "fr-FR" : "en-GB";
  return {
    count: (x: number) => x.toLocaleString(locale),
    num: (x: number, d = 2) => x.toLocaleString(locale, { minimumFractionDigits: d, maximumFractionDigits: d }),
    percent: (v: number) => (lang === "fr" ? `${v} %` : `${v}%`),
    years: (m: number) => (m % 12 === 0
      ? `${m / 12} ${lang === "fr" ? (m > 12 ? "ans" : "an") : (m > 12 ? "years" : "year")}`
      : `${m} ${lang === "fr" ? "mois" : (m > 1 ? "months" : "month")}`),
  };
}
