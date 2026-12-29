/** Réglages de la scène Monte-Carlo, et leur écriture dans l'adresse du studio : un lien ouvre la scène
 *  dans l'état où on l'a laissée. */
export interface Settings {
  /** Volatilité annuelle, en %. */
  sigma: number;
  /** Durée, en mois. */
  months: number;
  /** Nombre de trajectoires : une valeur de COUNTS. */
  n: number;
  /** Prix d'exercice. */
  k: number;
  /** Taux annuel, en %. */
  r: number;
}

export const COUNTS = [10, 100, 1_000, 10_000, 100_000];
export const DEFAULTS: Settings = { sigma: 20, months: 12, n: 1_000, k: 100, r: 3 };

/** Nom dans l'adresse et bornes : celles des curseurs. */
export const RANGES = {
  sigma: { name: "volatilite", min: 5, max: 60, step: 5 },
  months: { name: "mois", min: 3, max: 24, step: 3 },
  k: { name: "exercice", min: 60, max: 140, step: 5 },
  r: { name: "taux", min: 0, max: 8, step: 1 },
} as const;

/** Une valeur absente, illisible, hors bornes ou entre deux crans rend le réglage de départ. */
export function readSettings(query: URLSearchParams): Settings {
  const out = { ...DEFAULTS };
  for (const key of ["sigma", "months", "k", "r"] as const) {
    const { name, min, max, step } = RANGES[key];
    const text = query.get(name);
    const v = Number(text);
    if (text?.trim() && v >= min && v <= max && (v - min) % step === 0) out[key] = v;
  }
  const n = Number(query.get("trajectoires"));
  if (COUNTS.includes(n)) out.n = n;
  return out;
}

/** Seuls les réglages qui diffèrent du départ sont écrits. */
export function writeSettings(s: Settings): string {
  const query = new URLSearchParams();
  for (const key of ["sigma", "months", "k", "r"] as const) {
    if (s[key] !== DEFAULTS[key]) query.set(RANGES[key].name, String(s[key]));
  }
  if (s.n !== DEFAULTS.n) query.set("trajectoires", String(s.n));
  return query.toString();
}

/** Le calcul de la scène, en Python : ce que montre et exécute le studio. */
export function pythonCode(s: Settings, lang: "fr" | "en"): string {
  const t = lang === "fr"
    ? { s0: "prix de l'action aujourd'hui", k: "prix d'exercice", r: "taux sans risque", sigma: "volatilité", T: "durée, en années",
        n: "trajectoires", price: "Prix simulé :" }
    : { s0: "stock price today", k: "strike", r: "risk-free rate", sigma: "volatility", T: "maturity, in years",
        n: "paths", price: "Simulated price:" };
  return `import math
import random

S0 = 100  # ${t.s0}
K = ${s.k}  # ${t.k}
r = ${(s.r / 100).toFixed(2)}  # ${t.r}
sigma = ${(s.sigma / 100).toFixed(2)}  # ${t.sigma}
T = ${s.months / 12}  # ${t.T}
n = ${s.n}  # ${t.n}

gains = []
for _ in range(n):
    z = random.gauss(0, 1)
    S = S0 * math.exp((r - sigma**2 / 2) * T + sigma * math.sqrt(T) * z)
    gains.append(math.exp(-r * T) * max(S - K, 0))

prix = sum(gains) / n
ecart = math.sqrt(sum((g - prix) ** 2 for g in gains) / (n - 1))
marge = 1.96 * ecart / math.sqrt(n)
print(f"${t.price} {prix:.2f} ± {marge:.2f}")
`.replace(/prix|ecart|marge|gains/g, (w) => (lang === "fr" ? w : { prix: "price", ecart: "spread", marge: "margin", gains: "payoffs" }[w]!));
}
