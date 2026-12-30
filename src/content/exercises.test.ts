// Chaque exercice publié est joué pour de vrai, dans le Python qui tournera dans la page : sa solution
// passe tous ses tests, son code de départ n'en passe pas la totalité.
import { loadPyodide } from "pyodide";
import { beforeAll, describe, expect, it } from "vitest";
import { prepare, type RunResult } from "../python/harness";
import { buildPacks } from "./load";
import { exercises } from "./markdown";
import { SOURCES } from "./sources.public";

const ALL = buildPacks(SOURCES).packs.flatMap((p) =>
  Object.entries(p.lessonBodies).flatMap(([lesson, bodies]) =>
    Object.entries(bodies).flatMap(([lang, md]) =>
      exercises(md ?? "").map((x, i) => ({ name: `${p.dir}/${lesson}.${lang} n° ${i + 1}`, ...x })))));

let run: (code: string, tests: string) => RunResult;
beforeAll(async () => { run = prepare(await loadPyodide({ indexURL: "./node_modules/pyodide/" })); }, 120_000);

describe("exercices de code", () => {
  it("les leçons Monte-Carlo, Black-Scholes et couverture en portent un par langue", () => {
    expect(ALL.filter((x) => x.name.startsWith("quant/monte-carlo"))).toHaveLength(2);
    expect(ALL.filter((x) => x.name.startsWith("quant/bs-pricing"))).toHaveLength(2);
    expect(ALL.filter((x) => x.name.startsWith("quant/hedging"))).toHaveLength(2);
  });
  for (const x of ALL) {
    it(`${x.name} : la solution passe, le code de départ non`, () => {
      const good = run(x.solution, x.tests);
      expect(good.error).toBeNull();
      expect(good.tests.length).toBeGreaterThan(0);
      expect(good.tests.filter((t) => !t.ok)).toEqual([]);
      const start = run(x.starter, x.tests);
      expect(start.error, "le code de départ doit s'exécuter").toBeNull();
      expect(start.tests.some((t) => !t.ok)).toBe(true);
    }, 60_000);
  }
});

describe("exécution d'un exercice", () => {
  const TESTS = 'def test_double():\n    """Double 3"""\n    assert double(3) == 6, "attendu 6"';
  it("rend une erreur de syntaxe avec sa ligne", () => {
    const r = run("x = 1\ndef double(n)\n    return 2 * n", TESTS);
    expect(r.error).toMatchObject({ type: "SyntaxError", line: 2 });
    expect(r.tests).toEqual([]);
  });
  it("rend une erreur du code, dans un test, avec sa ligne", () => {
    const r = run("def double(n):\n    return n / 0", TESTS);
    expect(r.tests).toEqual([{ name: "Double 3", ok: false, message: "", error: { type: "ZeroDivisionError", message: "division by zero", line: 2 } }]);
  });
  it("montre l'aide d'un assert raté et ce que le code affiche", () => {
    const r = run("print('bonjour')\ndef double(n):\n    return n", TESTS);
    expect(r.out).toBe("bonjour\n");
    expect(r.tests[0]).toEqual({ name: "Double 3", ok: false, message: "attendu 6", error: null });
  });
  it("ne garde rien d'un lancement à l'autre, et survit à sys.exit", () => {
    expect(run("def double(n):\n    return 2 * n", TESTS).tests[0].ok).toBe(true);
    expect(run("pass", TESTS).tests[0].ok).toBe(false);
    expect(run("import sys\nsys.exit()", TESTS).error?.type).toBe("SystemExit");
  });
  it("coupe un affichage trop long", () => {
    expect(run("print('a' * 10_000)", "").out.length).toBeLessThan(4100);
  });
});
