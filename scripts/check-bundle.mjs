#!/usr/bin/env node
/** Deuxième garde anti-fuite : un dossier de sortie ne porte rien du privé.
 *
 * mode public : refuse le jeton du canari, un identifiant de cours privé, un titre de cours ou de
 * leçon privé. mode privé : EXIGE le jeton — sans quoi le contrôle public serait aveugle et
 * passerait vert pour rien.
 *
 * Lecture en octets : un bundle porte des polices et des images, et un titre accentué doit être
 * cherché dans ses octets UTF-8, pas dans un texte décodé de travers.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_ROOT = fileURLToPath(new URL("..", import.meta.url));

function fichiers(dir) {
  const out = [];
  let entrees;
  try { entrees = readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entrees) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...fichiers(p));
    else if (e.isFile()) out.push(p);
  }
  return out;
}

/** Valeurs privées à chercher : le jeton, les ids de cours privés, leurs titres et ceux de leurs
 *  leçons. Un titre de moins de 8 caractères est écarté : trop court pour prouver une fuite. */
function valeursPrivees(root) {
  const refus = [];
  const aiguilles = [];
  let jeton = null;
  // Copie publique du dépôt : sans le dossier privé, rien de privé ne peut entrer dans le site.
  if (!existsSync(join(root, "content-private"))) return { refus, aiguilles, jeton, absent: true };
  try {
    jeton = JSON.parse(readFileSync(join(root, "content-private", "_canari.json"), "utf-8")).jeton ?? null;
  } catch { jeton = null; }
  if (typeof jeton !== "string" || !/^[0-9a-f]{32}$/.test(jeton)) {
    refus.push("content-private/_canari.json : jeton absent ou malformé (32 caractères hexadécimaux) — le contrôle serait aveugle");
  } else {
    aiguilles.push({ quoi: "jeton du canari", texte: jeton });
  }
  const dir = join(root, "content-private");
  let ids = [];
  try {
    ids = readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory() && !/^[_.]/.test(e.name)).map((e) => e.name);
  } catch { ids = []; }
  // Un cours partagé a le droit d'être sur le site, à condition que sa copie publique existe.
  let partages = {};
  try { partages = JSON.parse(readFileSync(join(dir, "_partages.json"), "utf-8")); } catch { partages = {}; }
  ids = ids.filter((id) => !(Object.hasOwn(partages, id) && existsSync(join(root, "content", id, "course.json"))));
  for (const id of ids) {
    aiguilles.push({ quoi: `identifiant de cours privé ${id}`, texte: id });
    let man;
    try { man = JSON.parse(readFileSync(join(dir, id, "course.json"), "utf-8")); } catch {
      refus.push(`content-private/${id}/course.json : illisible — ses titres ne seraient pas contrôlés`);
      continue;
    }
    const textes = (v) => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).filter((x) => typeof x === "string") : []);
    for (const t of textes(man.title)) if (t.length >= 8) aiguilles.push({ quoi: `titre du cours privé ${id}`, texte: t });
    for (const l of man.lessons ?? []) for (const t of textes(l?.title)) if (t.length >= 8) aiguilles.push({ quoi: `titre de leçon de ${id}`, texte: t });
  }
  return { refus, aiguilles, jeton, absent: false };
}

export function checkBundle({ dir, mode, root = DEFAULT_ROOT }) {
  const { refus, aiguilles, jeton, absent } = valeursPrivees(root);
  const liste = fichiers(dir);
  if (!liste.length) {
    refus.push(`${dir} : aucun fichier — rien à contrôler, ce n'est pas un vert`);
    return refus;
  }
  const octets = new Map(liste.map((f) => [f, readFileSync(f)]));
  if (mode === "private") {
    if (absent) refus.push("content-private/ absent : pas de build privé possible");
    if (jeton && ![...octets.values()].some((b) => b.includes(jeton))) {
      refus.push(`build privé : le jeton du canari n'apparaît dans aucun fichier de ${dir} — le contrôle public serait aveugle`);
    }
    return refus;
  }
  for (const [f, b] of octets) {
    for (const { quoi, texte } of aiguilles) {
      if (b.includes(texte)) refus.push(`${relative(dir, f).split(sep).join("/")} : ${quoi} (${JSON.stringify(texte)}) trouvé dans le build public`);
    }
  }
  return refus;
}

export function main(argv) {
  const arg = (nom, defaut) => { const i = argv.indexOf(`--${nom}`); return i >= 0 ? argv[i + 1] : defaut; };
  const mode = arg("mode", "public");
  if (mode !== "public" && mode !== "private") {
    console.error(`check-bundle : --mode public|private attendu, reçu ${JSON.stringify(mode)}`);
    return 2;
  }
  const dir = fileURLToPath(new URL(`../${arg("dir", "dist")}`, import.meta.url));
  const refus = checkBundle({ dir, mode });
  for (const m of refus) console.error(`REFUS : ${m}`);
  if (!refus.length) console.log(`check-bundle ${mode} : ${dir} propre`);
  return refus.length ? 1 : 0;
}

if (process.argv[1] && process.argv[1].endsWith("check-bundle.mjs")) process.exit(main(process.argv.slice(2)));
