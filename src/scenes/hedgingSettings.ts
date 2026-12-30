/** Réglages de la scène de couverture, et leur écriture dans l'adresse du studio. */
import { DAYS_PER_MONTH, type Params } from "./hedging";
import { readRange, writeQuery } from "./query";

export interface Settings {
  /** Jours entre deux ajustements : une valeur de RHYTHMS. */
  every: number;
  /** Frais, en centièmes de % du montant échangé (points de base). */
  fee: number;
  /** Volatilité que l'action aura vraiment, en %. */
  realized: number;
  /** Volatilité à laquelle le call est vendu, en %. */
  sold: number;
  months: number;
  k: number;
}

/** Chaque jour, chaque semaine, chaque mois, jamais. */
export const RHYTHMS = [1, 5, DAYS_PER_MONTH, 1000];
export const DEFAULTS: Settings = { every: 5, fee: 0, realized: 20, sold: 20, months: 3, k: 100 };

export const RANGES = {
  fee: { name: "frais", min: 0, max: 50, step: 5 },
  realized: { name: "realisee", min: 5, max: 40, step: 5 },
  sold: { name: "vendue", min: 5, max: 40, step: 5 },
  months: { name: "mois", min: 1, max: 12, step: 1 },
  k: { name: "exercice", min: 80, max: 120, step: 5 },
} as const;

const KEYS = ["fee", "realized", "sold", "months", "k"] as const;

export function readSettings(query: URLSearchParams): Settings {
  const out = { ...DEFAULTS };
  for (const key of KEYS) out[key] = readRange(query, RANGES[key], DEFAULTS[key]);
  const every = Number(query.get("rythme"));
  if (RHYTHMS.includes(every)) out.every = every;
  return out;
}

export function writeSettings(s: Settings): string {
  return writeQuery([["rythme", s.every, DEFAULTS.every], ...KEYS.map((key) => [RANGES[key].name, s[key], DEFAULTS[key]] as [string, number, number])]);
}

export function toParams(s: Settings, seed: number): Params {
  return { every: s.every, fee: s.fee / 10_000, realized: s.realized / 100, sold: s.sold / 100, months: s.months, k: s.k, seed };
}

/** Le calcul de la scène, en Python : ce que montre et exécute le studio. */
export function pythonCode(o: Settings, lang: "fr" | "en"): string {
  const t = lang === "fr"
    ? { k: "prix d'exercice", days: "jours de bourse jusqu'à l'échéance", every: "jours entre deux ajustements", sold: "volatilité à laquelle le call est vendu",
        real: "volatilité que l'action aura vraiment", fee: "frais, en part du montant échangé", n: "scénarios",
        d1: "Prix du call et delta, à taux nul.", mean: "Résultat moyen :", spread: "Erreur de couverture :" }
    : { k: "strike", days: "trading days until expiry", every: "days between two adjustments", sold: "volatility the call is sold at",
        real: "volatility the stock will really have", fee: "fees, as a share of the amount traded", n: "scenarios",
        d1: "Call price and delta, at a zero rate.", mean: "Average result:", spread: "Hedging error:" };
  return `import random
from math import erf, exp, log, sqrt
from statistics import mean, stdev

K = ${o.k}  # ${t.k}
days = ${o.months * DAYS_PER_MONTH}  # ${t.days}
every = ${o.every}  # ${t.every}
sold = ${(o.sold / 100).toFixed(2)}  # ${t.sold}
realized = ${(o.realized / 100).toFixed(2)}  # ${t.real}
fee = ${(o.fee / 10_000).toFixed(4)}  # ${t.fee}
n = 1000  # ${t.n}


def N(x):
    return (1 + erf(x / sqrt(2))) / 2


def call(S, left):
    """${t.d1}"""
    root = sold * sqrt(left / 252)
    d1 = log(S / K) / root + root / 2
    return S * N(d1) - K * N(d1 - root), N(d1)


step = realized / sqrt(252)
results = []
for _ in range(n):
    S = 100
    cash, held = call(S, days)
    cash -= fee * held * S
    for day in range(1, days + 1):
        new = S * exp(step * random.gauss(0, 1) - step**2 / 2)
        cash += held * (new - S)
        S = new
        if day < days and day % every == 0:
            delta = call(S, days - day)[1]
            cash -= fee * abs(delta - held) * S
            held = delta
    results.append(cash - max(S - K, 0))

print(f"${t.mean} {mean(results):.2f}")
print(f"${t.spread} {stdev(results):.2f}")
`;
}
