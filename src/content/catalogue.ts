import { hasText } from "./text";
import { blockingCycles } from "./validate";
import type { CoursePack, Txt, Visibility } from "./types";

export const COMPETENCE_RE = /^[a-z][a-z0-9-]*(\.[a-z0-9-]+){2}$/;
const ID_RE = /^[a-z0-9][a-z0-9-]*$/;
const KINDS = ["savoir-faire", "savoir"] as const;

export interface Collection { id: string; title: Txt; description: Txt }
export interface Competence { id: string; title: Txt; kind: (typeof KINDS)[number]; deprecated?: boolean }
export interface Parcours { id: string; title: Txt; objective: Txt; assumed: string[]; steps: string[]; esco?: string[]; tags?: string[] }

export interface RawEntry { visibility: Visibility; path: string; data: unknown }
export interface RawCatalogue { collections: RawEntry[]; competences: RawEntry[]; parcours: RawEntry[] }
export interface Catalogue {
  collections: Collection[];
  competences: Competence[];
  parcours: Parcours[];
  /** id d'une entrée du catalogue -> racine qui la porte. */
  visibility: Record<string, Visibility>;
}

/** Lit les fichiers de catalogue des deux racines. Les erreurs nomment le fichier et l'entrée. */
export function buildCatalogue(raw: RawCatalogue): { catalogue: Catalogue; errors: string[] } {
  const errors: string[] = [];
  const visibility: Record<string, Visibility> = {};
  const vu = new Map<string, string>();  // id -> fichier qui l'a déclaré

  const prendre = <T>(entries: RawEntry[], quoi: string, lire: (o: Record<string, unknown>, ou: string) => T | null): T[] => {
    const out: T[] = [];
    for (const { visibility: vis, path, data } of entries) {
      // `_parcours/<id>.json` porte UN objet ; `_collections.json` et `_competences.json` une liste.
      const liste = quoi === "parcours" ? [data] : data;
      if (!Array.isArray(liste)) { errors.push(`${path} : liste attendue pour ${quoi}`); continue; }
      liste.forEach((o, i) => {
        const ou = `${path}[${i}]`;
        if (!o || typeof o !== "object") { errors.push(`${ou} : objet attendu`); return; }
        const rec = o as Record<string, unknown>;
        const id = String(rec.id ?? "");
        const borne = quoi === "competence" ? COMPETENCE_RE : ID_RE;
        if (!borne.test(id)) {
          errors.push(quoi === "competence"
            ? `${ou} : identifiant de compétence ${JSON.stringify(rec.id)} hors grammaire domaine.objet.verbe`
            : `${ou} : id invalide ${JSON.stringify(rec.id)}`);
          return;
        }
        const avant = vu.get(id);
        if (avant) { errors.push(`${ou} : identifiant ${id} en double (déjà dans ${avant})`); return; }
        const lu = lire(rec, ou);
        if (lu === null) return;
        vu.set(id, path);
        visibility[id] = vis;
        out.push(lu);
      });
    }
    return out;
  };

  const texte = (rec: Record<string, unknown>, champ: string, ou: string): Txt | null => {
    if (!hasText(rec[champ])) { errors.push(`${ou} : ${champ} vide`); return null; }
    return rec[champ] as Txt;
  };

  const collections = prendre<Collection>(raw.collections, "collection", (rec, ou) => {
    const title = texte(rec, "title", ou);
    const description = texte(rec, "description", ou);
    return title === null || description === null ? null : { id: String(rec.id), title, description };
  });
  const competences = prendre<Competence>(raw.competences, "competence", (rec, ou) => {
    const title = texte(rec, "title", ou);
    if (!KINDS.includes(rec.kind as Competence["kind"])) { errors.push(`${ou} : kind ${JSON.stringify(rec.kind)} inconnu (${KINDS.join(", ")})`); return null; }
    if (rec.deprecated !== undefined && rec.deprecated !== true) { errors.push(`${ou} : deprecated vaut true ou est absent`); return null; }
    return title === null ? null : { id: String(rec.id), title, kind: rec.kind as Competence["kind"], ...(rec.deprecated ? { deprecated: true as const } : {}) };
  });
  const parcours = prendre<Parcours>(raw.parcours, "parcours", (rec, ou) => {
    const title = texte(rec, "title", ou);
    const objective = texte(rec, "objective", ou);
    const steps = rec.steps, assumed = rec.assumed ?? [];
    if (!Array.isArray(steps) || !steps.length || !steps.every((s) => typeof s === "string" && s.trim())) {
      errors.push(`${ou} : steps : au moins une étape, chacune un texte`); return null;
    }
    if (!Array.isArray(assumed) || !assumed.every((s) => typeof s === "string" && s.trim())) {
      errors.push(`${ou} : assumed : liste de textes attendue`); return null;
    }
    if (new Set(steps).size !== steps.length) { errors.push(`${ou} : steps : étape en double`); return null; }
    return title === null || objective === null ? null
      : { id: String(rec.id), title, objective, assumed: assumed as string[], steps: steps as string[],
          ...(rec.esco ? { esco: rec.esco as string[] } : {}), ...(rec.tags ? { tags: rec.tags as string[] } : {}) };
  });

  return { catalogue: { collections, competences, parcours, visibility }, errors };
}

/** Fermeture, ordre, visibilité et cycles. `courses` = tous les paquets chargés, deux racines. */
export function validateCatalogue(cat: Catalogue, courses: CoursePack[]): string[] {
  const e: string[] = [];
  const parId = new Map(courses.map((c) => [c.manifest.id, c]));
  const lecons = new Map([...parId].map(([id, c]) => [id, new Set((c.manifest.lessons ?? []).map((l) => l.id))]));

  for (const cycle of blockingCycles(Object.fromEntries(
    [...parId].map(([id, c]) => [id, (c.manifest.prerequisites?.blocking ?? [])]),
  ))) {
    e.push(`prérequis bloquants : cycle ${cycle.join(" → ")}`);
  }

  for (const p of cat.parcours) {
    const vis = cat.visibility[p.id];
    const coursDuParcours: string[] = [];
    for (const [i, step] of p.steps.entries()) {
      const [coursId, leconId] = step.includes("/") ? step.split("/", 2) : [step, undefined];
      const c = parId.get(coursId);
      if (!c) { e.push(`${p.id} : steps[${i}] : étape inconnue ${JSON.stringify(step)}`); continue; }
      if (leconId !== undefined && !lecons.get(coursId)?.has(leconId)) {
        e.push(`${p.id} : steps[${i}] : leçon inconnue ${JSON.stringify(leconId)} dans ${coursId}`);
        continue;
      }
      if (vis === "public" && c.visibility === "private") {
        e.push(`${p.id} : steps[${i}] : un parcours public ne peut pas citer le cours privé ${coursId}`);
      }
      coursDuParcours.push(coursId);
    }
    const dedans = new Set(coursDuParcours);
    const acquis = new Set(p.assumed);
    for (const id of p.assumed) if (!parId.has(id)) e.push(`${p.id} : assumed : cours inconnu ${JSON.stringify(id)}`);
    const rang = new Map<string, number>();
    coursDuParcours.forEach((id, i) => { if (!rang.has(id)) rang.set(id, i); });
    for (const id of dedans) {
      for (const bloquant of parId.get(id)?.manifest.prerequisites?.blocking ?? []) {
        if (!dedans.has(bloquant) && !acquis.has(bloquant)) {
          e.push(`${p.id} : fermeture : ${id} exige ${bloquant}, absent du parcours et du socle supposé`);
        } else if (dedans.has(bloquant) && (rang.get(bloquant) as number) > (rang.get(id) as number)) {
          e.push(`${p.id} : ordre : ${id} vient avant son prérequis bloquant ${bloquant}`);
        }
      }
    }
  }
  return e;
}
