/** Calculs de la scène Monte-Carlo : prix d'un call européen sous Black-Scholes, sans affichage.
 *  Le hasard vient d'une graine : bouger un réglage garde les mêmes tirages, donc on voit l'effet du
 *  réglage et pas celui d'un nouveau tirage. */

export interface Params {
  s0: number;
  k: number;
  /** Taux sans risque annuel, continu. */
  r: number;
  /** Volatilité annuelle. */
  sigma: number;
  /** Durée en années. */
  t: number;
  /** Nombre de trajectoires simulées. */
  n: number;
  seed: number;
}

export interface Simulation {
  /** Les premières trajectoires, à dessiner : STEPS + 1 prix chacune, du départ à l'échéance. */
  paths: number[][];
  price: number;
  /** Demi-largeur de l'intervalle de confiance à 95 %. */
  margin: number;
  /** Part des trajectoires qui finissent au-dessus du prix d'exercice. */
  above: number;
}

export const STEPS = 60;
export const DRAWN = 100;

/** mulberry32 : petit générateur uniforme à graine. */
function uniform(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** Loi normale centrée réduite (Box-Muller). 1 − u évite log(0). */
function normal(seed: number): () => number {
  const u = uniform(seed);
  return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
}

export function simulate({ s0, k, r, sigma, t, n, seed }: Params): Simulation {
  const drift = r - (sigma * sigma) / 2;
  const discount = Math.exp(-r * t);
  const dt = t / STEPS;
  const paths: number[][] = [];
  let sum = 0, squares = 0, above = 0;
  const finish = (s: number) => {
    const gain = discount * Math.max(s - k, 0);
    sum += gain;
    squares += gain * gain;
    if (s > k) above += 1;
  };

  // Les trajectoires dessinées avancent pas à pas ; pour les autres, le prix final suffit.
  const step = normal(seed);
  for (let i = 0; i < Math.min(n, DRAWN); i++) {
    const path = [s0];
    let w = 0;
    for (let j = 1; j <= STEPS; j++) {
      w += Math.sqrt(dt) * step();
      path.push(s0 * Math.exp(drift * j * dt + sigma * w));
    }
    paths.push(path);
    finish(path[STEPS]);
  }
  const last = normal(seed + 1_000_003);
  for (let i = DRAWN; i < n; i++) finish(s0 * Math.exp(drift * t + sigma * Math.sqrt(t) * last()));

  const price = sum / n;
  const variance = n > 1 ? Math.max(squares / n - price * price, 0) * (n / (n - 1)) : 0;
  return { paths, price, margin: 1.96 * Math.sqrt(variance / n), above: above / n };
}

/** Fonction de répartition de la loi normale (Abramowitz et Stegun, 26.2.17 ; erreur < 1e-7). */
function normalCdf(x: number): number {
  const y = 1 / (1 + 0.2316419 * Math.abs(x));
  const poly = y * (0.31938153 + y * (-0.356563782 + y * (1.781477937 + y * (-1.821255978 + y * 1.330274429))));
  const tail = (Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)) * poly;
  return x >= 0 ? 1 - tail : tail;
}

export function blackScholesCall({ s0, k, r, sigma, t }: Omit<Params, "n" | "seed">): number {
  const d1 = (Math.log(s0 / k) + (r + (sigma * sigma) / 2) * t) / (sigma * Math.sqrt(t));
  return s0 * normalCdf(d1) - k * Math.exp(-r * t) * normalCdf(d1 - sigma * Math.sqrt(t));
}
