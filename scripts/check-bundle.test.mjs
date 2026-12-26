import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";
import { checkBundle } from "./check-bundle.mjs";

const JETON = "0123456789abcdef0123456789abcdef";
let n = 0;
function arbre({ jeton = JETON, prives = { "cours-secret": "Carte du réseau" }, out = {} } = {}) {
  const root = join(tmpdir(), `academia-cb-${process.pid}-${n++}`);
  mkdirSync(join(root, "content-private"), { recursive: true });
  writeFileSync(join(root, "content-private", "_canari.json"), JSON.stringify({ jeton }));
  for (const [id, titre] of Object.entries(prives)) {
    mkdirSync(join(root, "content-private", id), { recursive: true });
    writeFileSync(join(root, "content-private", id, "course.json"),
      JSON.stringify({ id, format: 2, visibility: "private", title: titre, lessons: [{ id: "l1", title: "Leçon privée" }] }));
  }
  const dir = join(root, "app", "dist");
  mkdirSync(join(dir, "assets"), { recursive: true });
  writeFileSync(join(dir, "index.html"), out.html ?? "<!doctype html><title>Academy</title>");
  writeFileSync(join(dir, "assets", "app.js"), out.js ?? "console.log(1)");
  writeFileSync(join(dir, "assets", "police.woff2"), out.bin ?? Buffer.from([0, 1, 2, 255, 254]));
  return { root, dir };
}

describe("checkBundle — mode public", () => {
  it("un bundle propre ne rend aucun refus", () => {
    const { root, dir } = arbre();
    expect(checkBundle({ dir, mode: "public", root })).toEqual([]);
  });
  it("refuse le jeton du canari et nomme le fichier", () => {
    const { root, dir } = arbre({ out: { js: `var c="${JETON}"` } });
    const refus = checkBundle({ dir, mode: "public", root });
    expect(refus.some((m) => m.includes("canari") && m.includes("app.js"))).toBe(true);
  });
  it("refuse un identifiant de cours privé", () => {
    const { root, dir } = arbre({ out: { js: 'var c={"cours-secret":1}' } });
    expect(checkBundle({ dir, mode: "public", root }).some((m) => m.includes("cours-secret"))).toBe(true);
  });
  it("refuse un titre de cours ou de leçon privé", () => {
    const { root, dir } = arbre({ out: { html: "<p>Carte du réseau</p>" } });
    expect(checkBundle({ dir, mode: "public", root }).some((m) => m.includes("Carte"))).toBe(true);
    const b = arbre({ out: { html: "<p>Leçon privée</p>" } });
    expect(checkBundle({ dir: b.dir, mode: "public", root: b.root }).some((m) => m.includes("Leçon"))).toBe(true);
  });
  it("un fichier binaire ne fait ni planter ni faux positif", () => {
    const { root, dir } = arbre({ out: { bin: Buffer.from([0xff, 0xfe, 0x00, 0x41]) } });
    expect(checkBundle({ dir, mode: "public", root })).toEqual([]);
  });
  it("racine privée vide : rien à refuser, mais le canari reste exigé", () => {
    const { root, dir } = arbre({ prives: {} });
    expect(checkBundle({ dir, mode: "public", root })).toEqual([]);
  });
  it("un dossier de sortie vide est un refus, pas un vert", () => {
    const { root } = arbre();
    expect(checkBundle({ dir: join(root, "app", "absent"), mode: "public", root }).some((m) => m.includes("aucun fichier"))).toBe(true);
  });
  it("un canari absent du dépôt est un refus, pas un vert", () => {
    const { root, dir } = arbre();
    writeFileSync(join(root, "content-private", "_canari.json"), "{}");
    expect(checkBundle({ dir, mode: "public", root }).some((m) => m.includes("_canari.json"))).toBe(true);
  });
});

describe("checkBundle — sans dossier privé", () => {
  it("le build public passe, le build privé est refusé", () => {
    const { root, dir } = arbre();
    rmSync(join(root, "content-private"), { recursive: true });
    expect(checkBundle({ dir, mode: "public", root })).toEqual([]);
    expect(checkBundle({ dir, mode: "private", root }).some((m) => m.includes("absent"))).toBe(true);
  });
  it("un cours privé illisible est un refus", () => {
    const { root, dir } = arbre();
    writeFileSync(join(root, "content-private", "cours-secret", "course.json"), "{");
    expect(checkBundle({ dir, mode: "public", root }).some((m) => m.includes("illisible"))).toBe(true);
  });
});

describe("checkBundle — mode privé", () => {
  it("exige le jeton quelque part : son absence est un refus", () => {
    const { root, dir } = arbre();
    expect(checkBundle({ dir, mode: "private", root }).some((m) => m.includes("canari"))).toBe(true);
  });
  it("le jeton présent suffit", () => {
    const { root, dir } = arbre({ out: { js: `var c="${JETON}"` } });
    expect(checkBundle({ dir, mode: "private", root })).toEqual([]);
  });
});
