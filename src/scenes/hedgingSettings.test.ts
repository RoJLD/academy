import { loadPyodide } from "pyodide";
import { describe, expect, it } from "vitest";
import { prepare } from "../python/harness";
import { hedge } from "./hedging";
import { DEFAULTS, pythonCode, readSettings, toParams, writeSettings, type Settings } from "./hedgingSettings";

const autre: Settings = { every: 21, fee: 20, realized: 30, sold: 20, months: 2, k: 105 };

describe("réglages du studio de couverture", () => {
  it("un aller-retour par l'adresse garde les réglages", () => {
    expect(readSettings(new URLSearchParams(writeSettings(autre)))).toEqual(autre);
    expect(writeSettings(DEFAULTS)).toBe("");
    expect(readSettings(new URLSearchParams("rythme=3&frais=7&mois=99"))).toEqual(DEFAULTS);
  });
  it("le code Python montré retrouve la moyenne et l'erreur de la scène", async () => {
    const run = prepare(await loadPyodide({ indexURL: "./node_modules/pyodide/" }));
    for (const [s, lang] of [[DEFAULTS, "fr"], [autre, "en"]] as const) {
      const { out, error } = run(`import random\nrandom.seed(5)\n${pythonCode(s, lang)}`, "");
      expect(error).toBeNull();
      const [mean, spread] = out.match(/-?\d+\.\d+/g)!.map(Number);
      const o = hedge(toParams(s, 1));
      expect(Math.abs(mean - o.mean)).toBeLessThan((4 * o.spread) / Math.sqrt(1000));
      expect(Math.abs(spread / o.spread - 1)).toBeLessThan(0.15);
    }
  }, 60_000);
});
