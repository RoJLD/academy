#!/usr/bin/env node
/** Publie le site construit sur la branche `gh-pages`, servie par GitHub Pages.
 *
 * Jamais automatique. Sans `--apply`, tout est construit et contrôlé, rien n'est poussé. Refuse un arbre
 * modifié, un HEAD différent de `origin/main`, l'absence des cours privés (leurs titres et la liste des
 * termes seraient inconnus, le contrôle serait aveugle) et tout fichier étranger au site.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const BRANCHE = "gh-pages";
const RACINE = new Set(["README.md", ".nojekyll", "LICENSE.md", "NOTICE", "sitemap.xml"]);
const SITE = new Set([".html", ".js", ".css", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".ico", ".woff", ".woff2"]);
/** Le Python des exercices, copié par vite.config.ts : ces fichiers-là, dans ce dossier-là, et rien d'autre. */
const PYTHON = /^pyodide-\d+\.\d+\.\d+\/(pyodide\.mjs|pyodide\.asm\.mjs|pyodide\.asm\.wasm|python_stdlib\.zip|pyodide-lock\.json)$/;

/** Les vidéos des leçons : à la racine de videos/, et nulle part ailleurs. */
const VIDEO = /^videos\/[a-z0-9][a-z0-9-]*\.mp4$/;

/** Les exercices de C++ à télécharger : exercices/<nom>/, et nulle part ailleurs. */
const CPP = /^exercices\/[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*\.(hpp|cpp)$/;

const git = (args, cwd = ROOT) => execFileSync("git", args, { cwd, encoding: "utf-8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const lancer = (args) => execFileSync(process.execPath, args, { cwd: ROOT, stdio: "inherit" });
class Refus extends Error {}

/** Les fichiers de `dist` qui n'ont rien à faire sur le site. */
export function etrangers(fichiers) {
  return fichiers.filter((f) => {
    const p = f.replace(/\\/g, "/");
    if ((!p.includes("/") && RACINE.has(p)) || PYTHON.test(p) || VIDEO.test(p) || CPP.test(p)) return false;
    return !SITE.has(extname(p).toLowerCase()) || p.split("/").some((x) => x.startsWith("."));
  });
}

function publier(apply) {
  if (git(["status", "--porcelain"])) throw new Refus("l'arbre a des modifications non commitées");
  git(["fetch", "--quiet", "origin", "main"]);
  const head = git(["rev-parse", "HEAD"]);
  if (head !== git(["rev-parse", "FETCH_HEAD"])) throw new Refus("HEAD n'est pas origin/main");
  lancer(["scripts/check-public.mjs", "--strict"]);
  execFileSync("npm", ["run", "build"], { cwd: ROOT, stdio: "inherit", shell: process.platform === "win32" });

  const dist = join(ROOT, "dist");
  for (const f of ["LICENSE.md", "NOTICE"]) copyFileSync(join(ROOT, f), join(dist, f));
  const fichiers = readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name).slice(dist.length + 1));
  const intrus = etrangers(fichiers);
  if (intrus.length) throw new Refus(`fichiers étrangers au site : ${intrus.join(", ")}`);
  console.log(`site contrôlé : ${fichiers.length} fichiers, source ${head.slice(0, 12)}`);
  if (!apply) return console.log("ESSAI À BLANC : rien n'est poussé (relancer avec -- --apply)");

  const url = git(["remote", "get-url", "origin"]);
  const work = mkdtempSync(join(tmpdir(), "academy-site-"));
  try {
    git(["init", "--quiet"], work);
    git(["config", "core.autocrlf", "false"], work);
    for (const k of ["user.name", "user.email"]) git(["config", k, git(["config", k])], work);
    git(["remote", "add", "origin", url], work);
    if (git(["ls-remote", "--heads", "origin", `refs/heads/${BRANCHE}`], work)) {
      git(["fetch", "--quiet", "--depth", "1", "origin", BRANCHE], work);
      git(["checkout", "--quiet", "-b", BRANCHE, "FETCH_HEAD"], work);
      git(["rm", "-r", "-f", "-q", "--ignore-unmatch", "."], work);
    } else git(["checkout", "--quiet", "-b", BRANCHE], work);
    cpSync(dist, work, { recursive: true });
    git(["add", "-A"], work);
    if (!git(["status", "--porcelain"], work)) return console.log("rien à publier : le site est déjà à jour");
    git(["commit", "--quiet", "-m", `publish: ${head.slice(0, 12)}`], work);
    git(["push", "--quiet", "origin", `HEAD:refs/heads/${BRANCHE}`], work);
    console.log(`publié sur ${BRANCHE}`);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

if (process.argv[1] && process.argv[1].endsWith("publish-site.mjs")) {
  try {
    publier(process.argv.includes("--apply"));
  } catch (e) {
    console.error(`REFUS : ${e instanceof Refus ? e.message : e.stderr || e.message}`);
    process.exit(1);
  }
}
