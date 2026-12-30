/** Réglages de la scène Black-Scholes, et leur écriture dans l'adresse du studio. */
import type { Kind } from "./blackScholes";
import { readRange, writeQuery } from "./query";

export interface Settings {
  kind: Kind;
  /** Prix de l'action. */
  s: number;
  /** Volatilité annuelle, en %. */
  sigma: number;
  /** Temps restant, en mois. */
  months: number;
  /** Prix d'exercice. */
  k: number;
  /** Taux annuel, en %. */
  r: number;
}

export const DEFAULTS: Settings = { kind: "call", s: 100, sigma: 20, months: 12, k: 100, r: 3 };

export const RANGES = {
  s: { name: "action", min: 50, max: 150, step: 1 },
  sigma: { name: "volatilite", min: 5, max: 60, step: 5 },
  months: { name: "mois", min: 1, max: 24, step: 1 },
  k: { name: "exercice", min: 60, max: 140, step: 5 },
  r: { name: "taux", min: 0, max: 8, step: 1 },
} as const;

const KEYS = ["s", "sigma", "months", "k", "r"] as const;

export function readSettings(query: URLSearchParams): Settings {
  const out: Settings = { ...DEFAULTS, kind: query.get("option") === "put" ? "put" : "call" };
  for (const key of KEYS) out[key] = readRange(query, RANGES[key], DEFAULTS[key]);
  return out;
}

export function writeSettings(s: Settings): string {
  return writeQuery([["option", s.kind, DEFAULTS.kind],
                     ...KEYS.map((key) => [RANGES[key].name, s[key], DEFAULTS[key]] as [string, number, number])]);
}

/** Le calcul de la scène, en Python : ce que montre et exécute le studio. */
export function pythonCode(o: Settings, lang: "fr" | "en"): string {
  const t = lang === "fr"
    ? { s: "prix de l'action", k: "prix d'exercice", r: "taux sans risque", sigma: "volatilité", T: "temps restant, en années",
        N: "Probabilité qu'un tirage de loi normale soit sous x.", put: "le put, par la parité", price: "Prix du", delta: "Delta :" }
    : { s: "stock price", k: "strike", r: "risk-free rate", sigma: "volatility", T: "time left, in years",
        N: "Probability that a normal draw falls below x.", put: "the put, by parity", price: "Price of the", delta: "Delta:" };
  const colon = lang === "fr" ? " :" : ":";
  return `from math import erf, exp, log, sqrt

S = ${o.s}  # ${t.s}
K = ${o.k}  # ${t.k}
r = ${(o.r / 100).toFixed(2)}  # ${t.r}
sigma = ${(o.sigma / 100).toFixed(2)}  # ${t.sigma}
T = ${o.months} / 12  # ${t.T}


def N(x):
    """${t.N}"""
    return (1 + erf(x / sqrt(2))) / 2


d1 = (log(S / K) + (r + sigma**2 / 2) * T) / (sigma * sqrt(T))
d2 = d1 - sigma * sqrt(T)
call = S * N(d1) - K * exp(-r * T) * N(d2)
${o.kind === "call"
    ? `print(f"${t.price} call${colon} {call:.2f}")
print(f"${t.delta} {N(d1):.3f}")`
    : `put = call - S + K * exp(-r * T)  # ${t.put}
print(f"${t.price} put${colon} {put:.2f}")
print(f"${t.delta} {N(d1) - 1:.3f}")`}
`;
}
