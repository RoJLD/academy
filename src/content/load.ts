import { SOURCES } from "academia:sources";
import { versionPartagee, type Partages } from "./partage";
import { buildCatalogue, validateCatalogue, type Catalogue, type RawEntry } from "./catalogue";
import type { CourseManifest, CoursePack, InterviewQuestion, Lang, QuizFile, Visibility } from "./types";

export interface ContentSources {
  manifests: Record<string, CourseManifest>;
  bodies: Record<string, string>;
  quizzes: Record<string, QuizFile>;
  interviews: Record<string, InterviewQuestion[]>;
  catalogue: Record<string, unknown>;
  canary: string | null;
  /** Cours partagés (`content-private/_partages.json`) ; absent du build public. */
  partages?: Partages;
}

const ROOTS = { content: "public", "content-private": "private" } as const;
const norm = (p: string) => p.replace(/\\/g, "/");
const PATH = /\/(content|content-private)\/([^/]+)\/(.+)$/;
const CHEMIN_CATALOGUE = /\/(content|content-private)\/(README\.md|_partages\.json|_accords\.json|_collections\.json|_competences\.json|_porte\.json|_canari\.json|_parcours\/[a-z0-9][a-z0-9-]*\.json)$/;

/** Un chemin de contenu occupe-t-il un emplacement que l'app charge ? Les deux racines, les quatre
 *  emplacements d'un cours, et les fichiers de catalogue préfixés `_`. */
export function isContentPath(path: string): boolean {
  const p = norm(path);
  if (CHEMIN_CATALOGUE.test(p)) return true;
  const m = PATH.exec(p);
  return m !== null && !m[2].startsWith("_")
    && /^(course\.json|interview\.json|lessons\/[^/]+\.(fr|en)\.md|quiz\/[^/]+\.json)$/.test(m[3]);
}

export function buildPacks(sources: ContentSources): {
  packs: CoursePack[]; catalogue: Catalogue; stray: string[]; errors: string[];
} {
  const packs = new Map<string, CoursePack>();
  const chemins = new Map<string, string>();   // id -> chemin du course.json, pour nommer un doublon
  const stray: string[] = [];
  const errors: string[] = [];

  // Un cours partagé existe deux fois : l'original (privé) et sa copie publique. Le build privé montre
  // l'original, tel qu'il sortirait ; la copie est mise de côté.
  const originaux = new Set(Object.keys(sources.manifests).map(norm).map((p) => PATH.exec(p))
    .filter((m) => m?.[1] === "content-private" && m[3] === "course.json").map((m) => m![2]));
  const partage = (dir: string) => originaux.has(dir) && Object.prototype.hasOwnProperty.call(sources.partages ?? {}, dir);
  const copie = (path: string) => {
    const m = PATH.exec(norm(path));
    return m?.[1] === "content" && partage(m[2]);
  };

  const parse = (path: string) => {
    const p = norm(path);
    const m = PATH.exec(p);
    if (!m || m[2].startsWith("_")) return null;
    return { root: m[1] as keyof typeof ROOTS, dir: m[2], rest: m[3], p };
  };

  for (const [path, manifest] of Object.entries(sources.manifests)) {
    if (copie(path)) continue;
    const x = parse(path);
    if (!x || x.rest !== "course.json") { stray.push(path); continue; }
    const avant = chemins.get(x.dir);
    if (avant) {
      errors.push(`cours ${x.dir} déclaré deux fois : ${avant} et ${x.p} — un identifiant n'appartient qu'à une racine`);
      continue;
    }
    chemins.set(x.dir, x.p);
    packs.set(x.dir, { dir: x.dir, ...(partage(x.dir)
      ? { visibility: "public" as Visibility, manifest: versionPartagee(manifest) }
      : { visibility: ROOTS[x.root] as Visibility, manifest }), lessonBodies: {}, quizzes: {} });
  }
  for (const [path, text] of Object.entries(sources.bodies)) {
    if (copie(path)) continue;
    const x = parse(path);
    const pack = x ? packs.get(x.dir) : undefined;
    const f = x ? /^lessons\/([^/]+)\.(fr|en)\.md$/.exec(x.rest) : null;
    if (!pack || !f) { stray.push(path); continue; }
    (pack.lessonBodies[f[1]] ??= {})[f[2] as Lang] = text;
  }
  for (const [path, quiz] of Object.entries(sources.quizzes)) {
    if (copie(path)) continue;
    const x = parse(path);
    const pack = x ? packs.get(x.dir) : undefined;
    const f = x ? /^quiz\/([^/]+)\.json$/.exec(x.rest) : null;
    if (!pack || !f) { stray.push(path); continue; }
    pack.quizzes[f[1]] = quiz;
  }
  for (const [path, list] of Object.entries(sources.interviews)) {
    if (copie(path)) continue;
    const x = parse(path);
    const pack = x ? packs.get(x.dir) : undefined;
    if (!x || !pack || x.rest !== "interview.json") { stray.push(path); continue; }
    pack.interview = list;
  }

  const entries = { collections: [] as RawEntry[], competences: [] as RawEntry[], parcours: [] as RawEntry[] };
  for (const [path, data] of Object.entries(sources.catalogue)) {
    const p = norm(path);
    const m = CHEMIN_CATALOGUE.exec(p);
    if (!m) { stray.push(path); continue; }
    const visibility = ROOTS[m[1] as keyof typeof ROOTS] as Visibility;
    if (m[2] === "_collections.json") entries.collections.push({ visibility, path: p, data });
    else if (m[2] === "_competences.json") entries.competences.push({ visibility, path: p, data });
    else if (m[2].startsWith("_parcours/")) entries.parcours.push({ visibility, path: p, data });
    // `_porte.json` et `_canari.json` ne sont pas du catalogue : ils ne servent qu'aux gardes.
  }
  // Partager un cours copie aussi sa catégorie et ses compétences : la même entrée des deux côtés n'en fait qu'une.
  for (const liste of [entries.collections, entries.competences]) {
    const publiques = new Set(liste.filter((e) => e.visibility === "public")
      .flatMap((e) => (Array.isArray(e.data) ? e.data : [])).map((o) => JSON.stringify(o)));
    for (const e of liste) {
      if (e.visibility === "private" && Array.isArray(e.data)) e.data = e.data.filter((o) => !publiques.has(JSON.stringify(o)));
    }
  }
  const { catalogue, errors: catErrors } = buildCatalogue(entries);
  errors.push(...catErrors);

  return {
    packs: [...packs.values()].sort((a, b) => a.dir.localeCompare(b.dir)),
    catalogue, stray, errors,
  };
}

const result = buildPacks(SOURCES);

export const COURSES: CoursePack[] = result.packs;
export const CATALOGUE: Catalogue = result.catalogue;
export const STRAY: string[] = result.stray;
export const LOAD_ERRORS: string[] = result.errors;
export const PRIVATE_CANARY: string | null = SOURCES.canary;

export function getCourse(id: string): CoursePack | undefined {
  return COURSES.find((c) => c.manifest.id === id);
}
export { validateCatalogue };
