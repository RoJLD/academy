#!/usr/bin/env node
/** Des lacunes d'entretien aux cours : quoi suivre, et quel cours manque.
 *
 * Lit un fichier de lacunes, un tableau JSON `{date, kind, text, status: "red"|"yellow", theme}` (celui que
 * career-ops tient dans `interview-prep/gaps.json`), et le rapproche des cours par leurs compétences. La table
 * des thèmes est `scripts/lacunes.json` : un thème sans compétence est un cours qui manque.
 * N'écrit rien, n'envoie rien. Le fichier de lacunes est personnel : il ne vient jamais dans ce dépôt.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
export const THEMES = JSON.parse(readFileSync(join(ROOT, "scripts", "lacunes.json"), "utf-8"));

export class Refus extends Error {}

/** Sans accents ni casse ; tirets et apostrophes valent une espace. */
const simple = (t) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[-_'’\s]+/g, " ").trim();

/** Un mot entier ; `*` à la fin d'un mot en admet la suite (« commodit* »). */
const contient = (texte, mot) => {
  const motif = simple(mot).replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[a-z]*");
  return new RegExp(`(?<![a-z0-9])${motif}(?![a-z0-9+])`).test(texte);
};

export const themesDe = (lacune, themes = THEMES) => {
  const texte = simple(`${lacune.theme ?? ""} ; ${lacune.text}`);
  return themes.filter((t) => t.mots.some((m) => contient(texte, m)));
};

export const lireLacunes = (chemin) => {
  let v;
  try {
    v = JSON.parse(readFileSync(chemin, "utf-8").replace(/^\uFEFF/, ""));
  } catch (e) {
    throw new Refus(`fichier de lacunes ${e.code === "ENOENT" ? "absent" : "illisible"} : ${chemin}`);
  }
  if (!Array.isArray(v)) throw new Refus("fichier de lacunes : un tableau JSON est attendu");
  v.forEach((l, i) => {
    if (typeof l?.text !== "string" || !l.text.trim()) throw new Refus(`lacune ${i + 1} : « text » manque`);
    if (!["red", "yellow"].includes(l.status)) throw new Refus(`lacune ${i + 1} : « status » vaut red ou yellow`);
  });
  return v;
};

const texteDe = (t) => (typeof t === "string" ? t : t.fr ?? t.en);

/** Les cours publics, et les privés quand leur dépôt est cloné ici. L'original privé l'emporte sur sa copie. */
export const lireCours = (root = ROOT) => {
  const cours = new Map();
  for (const base of ["content", "content-private"]) {
    if (!existsSync(join(root, base))) continue;
    for (const d of readdirSync(join(root, base), { withFileTypes: true })) {
      const f = join(root, base, d.name, "course.json");
      if (!d.isDirectory() || !existsSync(f)) continue;
      const m = JSON.parse(readFileSync(f, "utf-8"));
      cours.set(m.id, {
        id: m.id,
        titre: texteDe(m.title),
        lecons: m.lessons.filter((l) => l.status === "published").length,
        competences: [...(m.competences?.targets ?? []), ...(m.competences?.assesses ?? [])],
      });
    }
  }
  return [...cours.values()];
};

export const rapprocher = (lacunes, cours, themes = THEMES) => {
  const parTheme = new Map();
  const nonClassees = [];
  for (const l of lacunes) {
    const trouves = themesDe(l, themes);
    if (!trouves.length) nonClassees.push(l);
    for (const t of trouves) parTheme.set(t, [...(parTheme.get(t) ?? []), l]);
  }
  const lignes = [...parTheme].map(([t, ls]) => ({
    theme: t.id,
    titre: t.titre,
    lacunes: ls.length,
    rouges: ls.filter((l) => l.status === "red").length,
    cours: cours.filter((c) => c.lecons > 0 && c.competences.some((k) => t.competences.includes(k))),
  })).sort((a, b) => b.rouges - a.rouges || b.lacunes - a.lacunes || a.titre.localeCompare(b.titre, "fr"));
  return {
    aSuivre: lignes.filter((l) => l.cours.length),
    sansCours: lignes.filter((l) => !l.cours.length),
    nonClassees,
  };
};

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

export const rapport = ({ aSuivre, sansCours, nonClassees }) => {
  const compte = (l) => pluriel(l.lacunes, "lacune") + (l.rouges ? `, dont ${pluriel(l.rouges, "rouge")}` : "");
  const blocs = [
    ["À suivre", aSuivre.map((l) => `${l.titre} (${compte(l)}) : ${l.cours.map((c) => `${c.titre} [${c.id}], ${pluriel(c.lecons, "leçon")}`).join(" ; ")}`)],
    ["Pas encore de cours", sansCours.map((l) => `${l.titre} (${compte(l)})`)],
    ["Non classées (aucun thème reconnu)", nonClassees.map((l) => l.text)],
  ].filter(([, lignes]) => lignes.length);
  return blocs.map(([titre, lignes]) => [titre, ...lignes.map((l) => `  - ${l}`)].join("\n")).join("\n\n") || "Aucune lacune.";
};

if (process.argv[1] && process.argv[1].endsWith("lacunes.mjs")) {
  const args = process.argv.slice(2);
  const chemin = args.find((a) => !a.startsWith("--"));
  try {
    if (!chemin) throw new Refus("donner le fichier : npm run lacunes -- <gaps.json> [--json]");
    const r = rapprocher(lireLacunes(chemin), lireCours());
    console.log(args.includes("--json") ? JSON.stringify(r, null, 2) : rapport(r));
  } catch (e) {
    if (!(e instanceof Refus)) throw e;
    console.error(`REFUS : ${e.message}`);
    process.exitCode = 1;
  }
}
