/** Prix et sensibilités d'une option européenne, sans dividende (Black-Scholes). Sans affichage. */

export type Kind = "call" | "put";

export interface Option {
  kind: Kind;
  /** Prix de l'action aujourd'hui. */
  s: number;
  k: number;
  /** Taux sans risque annuel, continu. */
  r: number;
  /** Volatilité annuelle. */
  sigma: number;
  /** Temps restant, en années. */
  t: number;
}

export interface Valuation {
  price: number;
  /** Pour 1 de plus sur l'action. */
  delta: number;
  /** Variation du delta pour 1 de plus sur l'action. */
  gamma: number;
  /** Pour un point de volatilité de plus (20 % à 21 %). */
  vega: number;
  /** Pour un jour qui passe. */
  theta: number;
  /** Pour un point de taux de plus (3 % à 4 %). */
  rho: number;
}

/** Fonction de répartition de la loi normale (Abramowitz et Stegun, 26.2.17 ; erreur < 1e-7). */
export function normalCdf(x: number): number {
  const y = 1 / (1 + 0.2316419 * Math.abs(x));
  const poly = y * (0.31938153 + y * (-0.356563782 + y * (1.781477937 + y * (-1.821255978 + y * 1.330274429))));
  const tail = normalPdf(x) * poly;
  return x >= 0 ? 1 - tail : tail;
}

function normalPdf(x: number): number {
  return Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
}

export function value({ kind, s, k, r, sigma, t }: Option): Valuation {
  const root = sigma * Math.sqrt(t);
  const d1 = (Math.log(s / k) + (r + (sigma * sigma) / 2) * t) / root;
  const d2 = d1 - root;
  const paid = k * Math.exp(-r * t);
  // Un put est un call vu de l'autre côté : mêmes formules, signes retournés.
  const sign = kind === "call" ? 1 : -1;
  const n1 = normalCdf(sign * d1), n2 = normalCdf(sign * d2);
  return {
    price: sign * (s * n1 - paid * n2),
    delta: sign * n1,
    gamma: normalPdf(d1) / (s * root),
    vega: (s * normalPdf(d1) * Math.sqrt(t)) / 100,
    theta: (-(s * normalPdf(d1) * sigma) / (2 * Math.sqrt(t)) - sign * r * paid * n2) / 365,
    rho: (sign * t * paid * n2) / 100,
  };
}

/** Ce que l'option rapporte à l'échéance. */
export function payoff(kind: Kind, s: number, k: number): number {
  return Math.max(kind === "call" ? s - k : k - s, 0);
}
