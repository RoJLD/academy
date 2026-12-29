import { describe, expect, it } from "vitest";
import { blackScholesCall, DRAWN, simulate, STEPS } from "./monteCarlo";

const base = { s0: 100, k: 100, r: 0.03, sigma: 0.2, t: 1, seed: 1 };

describe("scène Monte-Carlo", () => {
  it("la formule fermée donne la valeur connue", () => {
    expect(blackScholesCall(base)).toBeCloseTo(9.4134, 3);
  });
  it("la simulation retrouve la formule, pour plusieurs réglages", () => {
    for (const p of [base, { ...base, sigma: 0.5 }, { ...base, t: 2 }, { ...base, sigma: 0.05, t: 0.25 }]) {
      const s = simulate({ ...p, n: 100_000 });
      expect(Math.abs(s.price - blackScholesCall(p))).toBeLessThan(2 * s.margin);
    }
  });
  it("l'intervalle à 95 % contient la formule environ 95 fois sur 100", () => {
    const exact = blackScholesCall(base);
    let hits = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const s = simulate({ ...base, seed, n: 1000 });
      if (Math.abs(s.price - exact) <= s.margin) hits += 1;
    }
    expect(hits / 400).toBeGreaterThan(0.91);
    expect(hits / 400).toBeLessThan(0.99);
  });
  it("la marge est divisée par 10 quand n est multiplié par 100", () => {
    const ratio = simulate({ ...base, n: 1000 }).margin / simulate({ ...base, n: 100_000 }).margin;
    expect(ratio).toBeGreaterThan(9);
    expect(ratio).toBeLessThan(11);
  });
  it("garde les mêmes tirages quand le nombre de trajectoires change", () => {
    const few = simulate({ ...base, n: 10 }).paths[0];
    expect(simulate({ ...base, n: 1000 }).paths[0]).toEqual(few);
    expect(simulate({ ...base, n: 10, seed: 2 }).paths[0]).not.toEqual(few);
  });
  it("dessine au plus DRAWN trajectoires, complètes", () => {
    const { paths } = simulate({ ...base, n: 5000 });
    expect(paths).toHaveLength(DRAWN);
    expect(paths[0]).toHaveLength(STEPS + 1);
    expect(simulate({ ...base, n: 10 }).paths).toHaveLength(10);
  });
});
