// Les exercices de C++ se font hors de la page, avec un vrai compilateur. Ici, chacun est compilé et lancé :
// la solution passe tous les tests, le code de départ compile et en rate.
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const CXX = process.env.CXX || "g++";
const present = spawnSync(CXX, ["--version"]).status === 0;
const dossiers = [];

/** Compile `tests.cpp` à côté du `pricer.hpp` donné, puis le lance. */
function joue(exercice, source) {
  const d = mkdtempSync(join(tmpdir(), "academy-cpp-"));
  dossiers.push(d);
  copyFileSync(join("public/exercices", exercice, "tests.cpp"), join(d, "tests.cpp"));
  copyFileSync(join(source, exercice, "pricer.hpp"), join(d, "pricer.hpp"));
  const alertes = source === "exercices" ? ["-Wall", "-Wextra", "-Werror"] : [];
  const c = spawnSync(CXX, ["-std=c++20", ...alertes, "tests.cpp", "-o", "tests.exe"], { cwd: d, encoding: "utf-8" });
  expect(c.stderr, "compilation").toBe("");
  const r = spawnSync(join(d, "tests.exe"), { encoding: "utf-8" });
  return { code: r.status, sortie: r.stdout };
}

afterAll(() => { for (const d of dossiers) rmSync(d, { recursive: true, force: true }); });

describe("exercices de C++", () => {
  it("un compilateur est là sur la CI", () => {
    if (process.env.CI) expect(present, `${CXX} introuvable`).toBe(true);
  });
  for (const exercice of readdirSync("public/exercices")) {
    it.skipIf(!present)(`${exercice} : la solution passe, le code de départ non`, () => {
      const juste = joue(exercice, "exercices");
      expect(juste.sortie).not.toMatch(/RATE|ARRET/);
      expect(juste.code).toBe(0);
      const depart = joue(exercice, "public/exercices");
      expect(depart.sortie).toMatch(/RATE/);
      expect(depart.sortie, "aucun test ne passe par hasard").not.toMatch(/ OK /);
      expect(depart.code).toBe(1);
    }, 120_000);
  }
});
