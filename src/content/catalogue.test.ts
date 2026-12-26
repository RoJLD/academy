import { describe, expect, it } from "vitest";
import { buildCatalogue, validateCatalogue, type Catalogue, type RawCatalogue } from "./catalogue";
import type { CoursePack, Visibility } from "./types";

const col = (id: string) => ({ id, title: id, description: `col ${id}` });
const comp = (id: string, deprecated?: boolean) => ({ id, title: id, kind: "savoir" as const, ...(deprecated ? { deprecated } : {}) });
const par = (id: string, steps: string[], assumed: string[] = []) =>
  ({ id, title: id, objective: `obj ${id}`, assumed, steps });

const raw = (over: Partial<RawCatalogue> = {}): RawCatalogue => ({
  collections: [{ visibility: "public", path: "content/_collections.json", data: [col("fondations")] }],
  competences: [{ visibility: "public", path: "content/_competences.json", data: [comp("qf.proba.conditionnelle")] }],
  parcours: [],
  ...over,
});

const cours = (id: string, visibility: Visibility, blocking: string[] = [], lessons = ["l1"]): CoursePack => ({
  dir: id, visibility,
  manifest: {
    id, format: 2, visibility, title: id, description: id, level: "fondamental", collection: "fondations",
    prerequisites: { blocking, recommended: [] }, competences: { targets: ["qf.proba.conditionnelle"], assesses: [] },
    categories: [{ id: "c", title: "C" }],
    lessons: lessons.map((lid, i) => ({ id: lid, category: "c", order: i + 1, minutes: 30,
      difficulty: "Beginner" as const, status: "published" as const, title: lid, summary: lid })),
  },
  lessonBodies: {}, quizzes: {},
});

const built = (over: Partial<RawCatalogue> = {}): Catalogue => {
  const { catalogue, errors } = buildCatalogue(raw(over));
  expect(errors).toEqual([]);
  return catalogue;
};
const has = (list: string[], fragment: string) => list.some((m) => m.includes(fragment));

describe("buildCatalogue", () => {
  it("lit les trois sortes d'entrées et retient leur visibilité", () => {
    const { catalogue, errors } = buildCatalogue(raw({
      parcours: [{ visibility: "private", path: "content-private/_parcours/p.json", data: par("parcours-op", ["a"]) }],
    }));
    expect(errors).toEqual([]);
    expect(catalogue.collections.map((c) => c.id)).toEqual(["fondations"]);
    expect(catalogue.visibility["parcours-op"]).toBe("private");
  });
  it("refuse un identifiant de compétence hors grammaire", () => {
    const { errors } = buildCatalogue(raw({ competences: [{ visibility: "public", path: "content/_competences.json", data: [comp("proba")] }] }));
    expect(has(errors, "identifiant de compétence")).toBe(true);
  });
  it("refuse un doublon d'identifiant entre les deux racines", () => {
    const { errors } = buildCatalogue(raw({
      collections: [
        { visibility: "public", path: "content/_collections.json", data: [col("fondations")] },
        { visibility: "private", path: "content-private/_collections.json", data: [col("fondations")] },
      ],
    }));
    expect(has(errors, "en double")).toBe(true);
  });
  it("refuse un fichier qui n'est pas une liste, ou une entrée sans titre", () => {
    expect(has(buildCatalogue(raw({ collections: [{ visibility: "public", path: "content/_collections.json", data: {} }] })).errors, "liste attendue")).toBe(true);
    expect(has(buildCatalogue(raw({ collections: [{ visibility: "public", path: "content/_collections.json", data: [{ id: "x", description: "d" }] }] })).errors, "title")).toBe(true);
  });
});

describe("validateCatalogue — parcours", () => {
  it("un parcours fermé et ordonné ne rend aucune erreur", () => {
    const cat = built({ parcours: [{ visibility: "public", path: "content/_parcours/p.json", data: par("parcours-a", ["socle", "suite"]) }] });
    expect(validateCatalogue(cat, [cours("socle", "public"), cours("suite", "public", ["socle"])])).toEqual([]);
  });
  it("une étape inconnue est nommée", () => {
    const cat = built({ parcours: [{ visibility: "public", path: "content/_parcours/p.json", data: par("parcours-a", ["absent"]) }] });
    expect(has(validateCatalogue(cat, [cours("socle", "public")]), "étape inconnue")).toBe(true);
  });
  it("une étape cours/leçon est admise et sa leçon vérifiée", () => {
    const cat = built({ parcours: [{ visibility: "public", path: "content/_parcours/p.json", data: par("parcours-a", ["socle/l1"]) }] });
    expect(validateCatalogue(cat, [cours("socle", "public")])).toEqual([]);
    const cat2 = built({ parcours: [{ visibility: "public", path: "content/_parcours/p.json", data: par("parcours-a", ["socle/absente"]) }] });
    expect(has(validateCatalogue(cat2, [cours("socle", "public")]), "leçon inconnue")).toBe(true);
  });
  it("fermeture : un prérequis bloquant hors du parcours et hors du socle supposé", () => {
    const cat = built({ parcours: [{ visibility: "public", path: "content/_parcours/p.json", data: par("parcours-a", ["suite"]) }] });
    expect(has(validateCatalogue(cat, [cours("socle", "public"), cours("suite", "public", ["socle"])]), "fermeture")).toBe(true);
  });
  it("fermeture tenue par assumed", () => {
    const cat = built({ parcours: [{ visibility: "public", path: "content/_parcours/p.json", data: par("parcours-a", ["suite"], ["socle"]) }] });
    expect(validateCatalogue(cat, [cours("socle", "public"), cours("suite", "public", ["socle"])])).toEqual([]);
  });
  it("ordre : un cours avant son prérequis bloquant", () => {
    const cat = built({ parcours: [{ visibility: "public", path: "content/_parcours/p.json", data: par("parcours-a", ["suite", "socle"]) }] });
    expect(has(validateCatalogue(cat, [cours("socle", "public"), cours("suite", "public", ["socle"])]), "ordre")).toBe(true);
  });
  it("un prérequis recommandé n'entre ni dans la fermeture ni dans l'ordre", () => {
    const suite = cours("suite", "public");
    suite.manifest.prerequisites = { blocking: [], recommended: ["socle"] };
    const cat = built({ parcours: [{ visibility: "public", path: "content/_parcours/p.json", data: par("parcours-a", ["suite"]) }] });
    expect(validateCatalogue(cat, [cours("socle", "public"), suite])).toEqual([]);
  });
  it("un parcours public ne cite pas un cours privé", () => {
    const cat = built({ parcours: [{ visibility: "public", path: "content/_parcours/p.json", data: par("parcours-a", ["secret"]) }] });
    expect(has(validateCatalogue(cat, [cours("secret", "private")]), "privé")).toBe(true);
  });
  it("un cycle de prérequis bloquants est cité", () => {
    const a = cours("a", "public", ["b"]);
    const b = cours("b", "public", ["a"]);
    expect(has(validateCatalogue(built(), [a, b]), "cycle")).toBe(true);
  });
  it("une collection ou une compétence jamais utilisée n'est pas une erreur", () => {
    expect(validateCatalogue(built({ collections: [{ visibility: "public", path: "content/_collections.json", data: [col("fondations"), col("vide")] }] }), [cours("socle", "public")])).toEqual([]);
  });
});
