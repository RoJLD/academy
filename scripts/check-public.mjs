#!/usr/bin/env node
/** Contrôle du dépôt public : aucun secret, aucune adresse personnelle, aucun terme privé.
 *
 * Lit les fichiers suivis par git et ceux qui le seraient. Les termes privés viennent de
 * `content-private/_porte.json`, qui n'est pas dans ce dépôt : sans lui, seules les règles générales
 * s'appliquent, et le script le dit. `--strict` en fait un refus (la publication l'exige).
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

const SECRETS = [
  ["clé privée", /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/g],
  ["jeton GitHub", /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})\b/g],
  ["clé AWS", /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g],
  ["clé d'API", /\b(?:sk-[A-Za-z0-9_-]{20,}|AIza[A-Za-z0-9_-]{35}|xox[abprs]-[A-Za-z0-9-]{10,}|glpat-[A-Za-z0-9_-]{20,})/g],
  ["secret en clair", /(?:password|passwd|secret|api[_-]?key|token)["']?\s*[:=]\s*["'][^"'\s]{12,}["']/gi],
];
const PERSONNEL = [
  ["adresse e-mail", /\b[\w.%+-]+@(?!(?:[\w-]+\.)*example\.(?:com|org|net)\b)[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/gi],
  ["dossier personnel", /(?:[A-Z]:\\Users\\|(?<![\w.])\/home\/|(?<![\w.])\/Users\/)(?!user\b)[\w.-]+/g],
];
const TIERS = /(?:^|\/)(?:package-lock\.json|LICENSE\.md)$/;   // écrits par d'autres : secrets seulement
const EXEMPLES = /\.test\.(?:ts|tsx|mjs)$/;                    // adresses inventées dans les tests

export function refusTexte(chemin, texte, porte = { termes: [], motifs: [] }) {
  const regles = [...SECRETS];
  if (!TIERS.test(chemin)) {
    if (!EXEMPLES.test(chemin)) regles.push(...PERSONNEL);
    for (const t of porte.termes ?? []) {
      regles.push(["terme privé", new RegExp(`(?<![\\w-])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`, "gi")]);
    }
  }
  const refus = [];
  texte.split(/\r?\n/).forEach((ligne, i) => {
    for (const [quoi, re] of regles) {
      // La valeur n'est pas recopiée : un journal de CI est public lui aussi.
      if (ligne.search(re) >= 0) refus.push(`${chemin}:${i + 1} : ${quoi}`);
    }
  });
  return refus;
}

export function controler({ root = ROOT, strict = false } = {}) {
  const liste = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: root, encoding: "utf-8" })
    .split("\0").filter(Boolean).filter((f) => existsSync(join(root, f)) && statSync(join(root, f)).isFile());
  const refus = [];
  if (!liste.length) refus.push("aucun fichier lu : ce n'est pas un vert");
  for (const f of liste) if (f.startsWith("content-private/")) refus.push(`${f} : fichier privé suivi par git`);
  const chemin = join(root, "content-private", "_porte.json");
  let porte;
  if (existsSync(chemin)) porte = JSON.parse(readFileSync(chemin, "utf-8"));
  else if (strict) refus.push("content-private/_porte.json absent : les termes privés ne seraient pas contrôlés");
  for (const f of liste) refus.push(...refusTexte(f, readFileSync(join(root, f), "utf-8"), porte));
  return { refus, lus: liste.length, termes: porte ? porte.termes.length : null };
}

if (process.argv[1] && process.argv[1].endsWith("check-public.mjs")) {
  const { refus, lus, termes } = controler({ strict: process.argv.includes("--strict") });
  for (const r of refus) console.error(`REFUS : ${r}`);
  console.log(`check-public : ${lus} fichiers lus, ${termes === null ? "sans la liste des termes privés" : `${termes} termes privés contrôlés`}, ${refus.length} refus`);
  process.exit(refus.length ? 1 : 0);
}
