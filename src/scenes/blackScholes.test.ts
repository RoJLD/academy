import { describe, expect, it } from "vitest";
import { payoff, value, type Option } from "./blackScholes";

const base: Option = { kind: "call", s: 100, k: 100, r: 0.03, sigma: 0.2, t: 1 };
const CASES: Option[] = [base, { ...base, kind: "put" }, { ...base, s: 80, sigma: 0.4 }, { ...base, kind: "put", s: 130, t: 0.25 }];

describe("Black-Scholes", () => {
  it("donne les valeurs connues", () => {
    expect(value(base).price).toBeCloseTo(9.4134, 3);
    expect(value({ ...base, kind: "put" }).price).toBeCloseTo(6.458, 3);
    expect(value(base).delta).toBeCloseTo(0.5987, 4);
  });
  it("respecte la parité call-put", () => {
    for (const o of CASES) {
      const gap = value({ ...o, kind: "call" }).price - value({ ...o, kind: "put" }).price;
      expect(gap).toBeCloseTo(o.s - o.k * Math.exp(-o.r * o.t), 6);
    }
  });
  // Chaque sensibilité est comparée à ce qu'elle annonce : la variation du prix quand on bouge un seul réglage.
  it("chaque sensibilité est la pente du prix", () => {
    for (const o of CASES) {
      const v = value(o);
      const slope = (key: "s" | "sigma" | "t" | "r", h: number) =>
        (value({ ...o, [key]: o[key] + h }).price - value({ ...o, [key]: o[key] - h }).price) / (2 * h);
      expect(v.delta).toBeCloseTo(slope("s", 0.01), 3);
      expect(v.vega).toBeCloseTo(slope("sigma", 1e-3) / 100, 3);
      expect(v.theta).toBeCloseTo(-slope("t", 1e-3) / 365, 3);
      expect(v.rho).toBeCloseTo(slope("r", 1e-3) / 100, 3);
      const up = value({ ...o, s: o.s + 0.5 }).delta, down = value({ ...o, s: o.s - 0.5 }).delta;
      expect(v.gamma).toBeCloseTo(up - down, 3);
    }
  });
  it("rejoint le gain à l'approche de l'échéance", () => {
    for (const s of [70, 95, 110, 140]) {
      for (const kind of ["call", "put"] as const) {
        expect(value({ ...base, kind, s, t: 1e-6 }).price).toBeCloseTo(payoff(kind, s, 100), 3);
      }
    }
  });
});
