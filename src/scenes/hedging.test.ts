import { describe, expect, it } from "vitest";
import { hedge, histogram, SCENARIOS, type Params } from "./hedging";

const base: Params = { k: 100, months: 3, sold: 0.2, realized: 0.2, every: 1, fee: 0, seed: 1 };

describe("couverture d'un call vendu", () => {
  it("sans frais, à la volatilité vendue, rapporte zéro en moyenne", () => {
    for (const every of [1, 5, 21]) {
      const o = hedge({ ...base, every });
      expect(Math.abs(o.mean)).toBeLessThan((3 * o.spread) / Math.sqrt(SCENARIOS));
    }
  });
  // Repère indépendant : la simulation à 200 000 trajectoires de l'article du site (même call à trois mois, taux nul).
  // D'un ajustement par semaine à un par jour : erreur réduite d'environ 53 %, montants échangés en hausse d'environ 125 %.
  it("suit la règle de la racine carrée, comme l'article", () => {
    const day = hedge(base), week = hedge({ ...base, every: 5 });
    expect(1 - day.spread / week.spread).toBeGreaterThan(0.48);
    expect(1 - day.spread / week.spread).toBeLessThan(0.58);
    const start = 100 * 0.5199;   // l'achat de départ ne dépend pas du rythme
    const more = (day.traded - start) / (week.traded - start) - 1;
    expect(more).toBeGreaterThan(1.0);
    expect(more).toBeLessThan(1.5);
  });
  it("les frais se retirent du résultat, et plus on ajuste plus on en paie", () => {
    const free = hedge(base), paid = hedge({ ...base, fee: 0.001 });
    expect(free.mean - paid.mean).toBeCloseTo(paid.fees, 9);
    expect(paid.fees).toBeGreaterThan(hedge({ ...base, fee: 0.001, every: 21 }).fees);
  });
  it("le vendeur gagne si l'action bouge moins que prévu, perd si elle bouge plus", () => {
    expect(hedge({ ...base, realized: 0.1 }).mean).toBeGreaterThan(1.5);
    expect(hedge({ ...base, realized: 0.3 }).mean).toBeLessThan(-1.5);
  });
  it("l'histogramme compte chaque scénario une fois", () => {
    const h = histogram([-99, -1, -0.9, 0.2, 99], -2, 2, 1);
    expect(h.map((x) => Math.round(x * 5))).toEqual([1, 2, 1, 1]);
  });
});
