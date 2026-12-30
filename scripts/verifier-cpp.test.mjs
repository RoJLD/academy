import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { CPP } from "../src/entrainement/cpp.ts";
import { PALIERS } from "../src/entrainement/grades.ts";
import { graine } from "../src/entrainement/hasard.ts";

/** Programmes compilés par modèle. */
const TIRAGES = 12;
const ENTETES = ["cmath", "cstdint", "iostream", "map", "memory", "utility", "vector"].map((x) => `#include <${x}>`).join("\n");

const gxx = (() => {
  try { execFileSync("g++", ["--version"], { stdio: "ignore" }); return true; } catch { return false; }
})();

// Tous les programmes en un seul, chacun dans son espace de noms : une compilation au lieu de deux cents.
it.skipIf(!gxx)("g++ affiche la réponse annoncée, pour chaque modèle de C++", () => {
  const cas = PALIERS.flatMap((p) => CPP[p]).flatMap((m) => {
    const h = graine(33);
    return Array.from({ length: TIRAGES }, () => ({ type: m.type, ...m.tirer(h) }));
  });
  const source = [ENTETES,
    ...cas.map((c, i) => `namespace n${i} {\n${c.code.replace("int main() {", "void lance() {")}\n}`),
    `int main() {\n${cas.map((_, i) => `    n${i}::lance(); std::cout << '\\n';`).join("\n")}\n}`].join("\n\n");
  const dossier = mkdtempSync(join(tmpdir(), "academy-cpp-"));
  try {
    writeFileSync(join(dossier, "tout.cpp"), source);
    execFileSync("g++", ["-std=c++20", "-O0", "tout.cpp", "-o", "tout.exe"], { cwd: dossier, stdio: ["ignore", "ignore", "pipe"] });
    const sorties = execFileSync(join(dossier, "tout.exe"), { encoding: "utf-8" }).trim().split(/\r?\n/);
    expect(sorties).toHaveLength(cas.length);
    cas.forEach((c, i) => expect(Number(sorties[i]), `${c.type}\n${c.code}`).toBe(c.valeur));
  } finally {
    rmSync(dossier, { recursive: true, force: true });
  }
}, 120_000);

it("sur GitHub, g++ est là : la vérification ci-dessus n'est pas sautée", () => {
  if (process.env.GITHUB_ACTIONS) expect(gxx).toBe(true);
});
