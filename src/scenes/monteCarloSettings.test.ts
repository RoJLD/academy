import { loadPyodide } from "pyodide";
import { describe, expect, it } from "vitest";
import { prepare } from "../python/harness";
import { blackScholesCall } from "./monteCarlo";
import { DEFAULTS, pythonCode, readSettings, writeSettings, type Settings } from "./monteCarloSettings";

const autre: Settings = { sigma: 40, months: 3, n: 100_000, k: 120, r: 0 };

describe("réglages du studio Monte-Carlo", () => {
  it("un aller-retour par l'adresse garde les réglages", () => {
    expect(readSettings(new URLSearchParams(writeSettings(autre)))).toEqual(autre);
    expect(writeSettings(DEFAULTS)).toBe("");
    expect(readSettings(new URLSearchParams())).toEqual(DEFAULTS);
  });
  it("une adresse abîmée rend les réglages de départ", () => {
    const q = "volatilite=999&mois=abc&trajectoires=1e9&exercice=101&taux=";
    expect(readSettings(new URLSearchParams(q))).toEqual(DEFAULTS);
  });
  it("le code Python montré donne le prix de la formule", async () => {
    const run = prepare(await loadPyodide({ indexURL: "./node_modules/pyodide/" }));
    for (const [s, lang] of [[{ ...DEFAULTS, n: 100_000 }, "fr"], [autre, "en"]] as const) {
      const { out, error } = run(`import random\nrandom.seed(3)\n${pythonCode(s, lang)}`, "");
      expect(error).toBeNull();
      const [, price, margin] = /([\d.]+) ± ([\d.]+)/.exec(out)!;
      const exact = blackScholesCall({ s0: 100, k: s.k, r: s.r / 100, sigma: s.sigma / 100, t: s.months / 12 });
      expect(Math.abs(Number(price) - exact)).toBeLessThan(2 * Number(margin) + 0.01);
    }
  }, 60_000);
});
