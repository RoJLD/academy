import { loadPyodide } from "pyodide";
import { describe, expect, it } from "vitest";
import { prepare } from "../python/harness";
import { value } from "./blackScholes";
import { DEFAULTS, pythonCode, readSettings, writeSettings, type Settings } from "./blackScholesSettings";

const autre: Settings = { kind: "put", s: 87, sigma: 45, months: 2, k: 120, r: 0 };

describe("réglages du studio Black-Scholes", () => {
  it("un aller-retour par l'adresse garde les réglages", () => {
    expect(readSettings(new URLSearchParams(writeSettings(autre)))).toEqual(autre);
    expect(writeSettings(DEFAULTS)).toBe("");
    expect(readSettings(new URLSearchParams("action=1000&option=chat&mois=0&taux=abc"))).toEqual(DEFAULTS);
  });
  it("le code Python montré donne le prix et le delta de la scène", async () => {
    const run = prepare(await loadPyodide({ indexURL: "./node_modules/pyodide/" }));
    for (const s of [DEFAULTS, autre]) {
      for (const lang of ["fr", "en"] as const) {
        const { out, error } = run(pythonCode(s, lang), "");
        expect(error).toBeNull();
        const v = value({ kind: s.kind, s: s.s, k: s.k, r: s.r / 100, sigma: s.sigma / 100, t: s.months / 12 });
        const [price, delta] = out.match(/-?\d+\.\d+/g)!.map(Number);
        expect(price).toBeCloseTo(v.price, 1);
        expect(delta).toBeCloseTo(v.delta, 2);
      }
    }
  }, 60_000);
});
