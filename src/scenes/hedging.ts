/** Couverture d'un call vendu : on détient delta actions, qu'on réajuste à un rythme donné. Le résultat de chaque
 *  scénario dit ce que la couverture a laissé passer. Taux nul, une option sur une action. Sans affichage. */
import { payoff, value } from "./blackScholes";
import { normal } from "./random";

/** Jours de bourse. */
export const DAYS_PER_MONTH = 21;
const DAYS_PER_YEAR = 12 * DAYS_PER_MONTH;
export const SCENARIOS = 2000;
const S0 = 100;

export interface Params {
  k: number;
  months: number;
  /** Volatilité à laquelle le call est vendu, et avec laquelle on calcule le delta. */
  sold: number;
  /** Volatilité que l'action aura vraiment. */
  realized: number;
  /** Jours entre deux ajustements. Au-delà de l'échéance : jamais, après l'achat de départ. */
  every: number;
  /** Frais, en part du montant échangé. */
  fee: number;
  seed: number;
}

export interface Outcome {
  /** Prix encaissé à la vente du call. */
  premium: number;
  /** Résultat du vendeur, scénario par scénario. */
  results: number[];
  mean: number;
  /** Écart-type des résultats : l'erreur de couverture. */
  spread: number;
  /** Frais moyens payés par scénario. */
  fees: number;
  /** Montant échangé en moyenne par scénario, achat de départ compris. */
  traded: number;
}

let kept: { seed: number; days: number; z: Float64Array } | undefined;

/** Les mêmes tirages, jour par jour, pour tous les réglages. */
function draws(seed: number, days: number): Float64Array {
  if (kept?.seed === seed && kept.days === days) return kept.z;
  const next = normal(seed);
  kept = { seed, days, z: Float64Array.from({ length: SCENARIOS * days }, next) };
  return kept.z;
}

export function hedge({ k, months, sold, realized, every, fee, seed }: Params): Outcome {
  const days = months * DAYS_PER_MONTH;
  const z = draws(seed, days);
  const step = realized / Math.sqrt(DAYS_PER_YEAR);
  const at = (s: number, day: number) => value({ kind: "call", s, k, r: 0, sigma: sold, t: (days - day) / DAYS_PER_YEAR });
  const start = at(S0, 0);

  const results: number[] = [];
  let fees = 0, traded = 0;
  for (let i = 0; i < SCENARIOS; i++) {
    let s = S0, held = start.delta, cash = start.price, amount = held * S0;
    for (let day = 1; day <= days; day++) {
      const next = s * Math.exp(step * z[i * days + day - 1] - (step * step) / 2);
      cash += held * (next - s);
      s = next;
      if (day < days && day % every === 0) {
        const delta = at(s, day).delta;
        amount += Math.abs(delta - held) * s;
        held = delta;
      }
    }
    results.push(cash - payoff("call", s, k) - fee * amount);
    fees += fee * amount;
    traded += amount;
  }
  const mean = results.reduce((a, b) => a + b, 0) / SCENARIOS;
  const variance = results.reduce((a, b) => a + (b - mean) ** 2, 0) / (SCENARIOS - 1);
  return { premium: start.price, results, mean, spread: Math.sqrt(variance), fees: fees / SCENARIOS, traded: traded / SCENARIOS };
}

/** Part des résultats dans chaque case de `min` à `max` ; les extrêmes vont dans les cases du bord. */
export function histogram(results: number[], min: number, max: number, width: number): number[] {
  const bins = new Array<number>(Math.round((max - min) / width)).fill(0);
  for (const x of results) bins[Math.min(bins.length - 1, Math.max(0, Math.floor((x - min) / width)))] += 1 / results.length;
  return bins;
}
