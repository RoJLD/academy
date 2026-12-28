import { describe, expect, it } from "vitest";
import { buildPacks, isContentPath, type ContentSources } from "./load";
import type { CourseManifest, QuizFile } from "./types";

const man = (id: string) => ({ id, format: 1 }) as unknown as CourseManifest;
const quiz = { flashcards: [], questions: [] } as QuizFile;

const sources = (over: Partial<ContentSources> = {}): ContentSources => ({
  manifests: {}, bodies: {}, quizzes: {}, interviews: {}, catalogue: {}, canary: null, ...over,
});

describe("buildPacks", () => {
  it("range corps, quiz et questions d'entretien sous leur cours", () => {
    const { packs, stray } = buildPacks(sources({
      manifests: { "../../content/demo/course.json": man("demo") },
      bodies: { "../../content/demo/lessons/intro.fr.md": "# Intro", "../../content/demo/lessons/intro.en.md": "# Intro EN" },
      quizzes: { "../../content/demo/quiz/intro.json": quiz },
      interviews: { "../../content/demo/interview.json": [] },
    }));
    expect(stray).toEqual([]);
    expect(packs).toHaveLength(1);
    expect(packs[0].dir).toBe("demo");
    expect(packs[0].lessonBodies.intro).toEqual({ fr: "# Intro", en: "# Intro EN" });
    expect(packs[0].quizzes.intro).toBe(quiz);
    expect(packs[0].interview).toEqual([]);
  });
  it("signale un fichier mal nommé ou sans cours au lieu de l'ignorer", () => {
    const { stray } = buildPacks(sources({
      manifests: { "../../content/demo/course.json": man("demo") },
      bodies: { "../../content/demo/lessons/intro.md": "x", "../../content/orphelin/lessons/a.fr.md": "y" },
      quizzes: {},
      interviews: {},
    }));
    expect(stray.sort()).toEqual(["../../content/demo/lessons/intro.md", "../../content/orphelin/lessons/a.fr.md"]);
  });
  it("trie les cours par dossier", () => {
    const { packs } = buildPacks(sources({
      manifests: { "../../content/zeta/course.json": man("zeta"), "../../content/alpha/course.json": man("alpha") },
    }));
    expect(packs.map((p) => p.dir)).toEqual(["alpha", "zeta"]);
  });
});

describe("isContentPath", () => {
  const ok = [
    "../../content/quant/course.json",
    "../../content/quant/lessons/bs-pricing.fr.md",
    "../../content/quant/lessons/bs-pricing.en.md",
    "../../content/quant/quiz/bs-pricing.json",
    "../../content/quant/interview.json",
  ];
  const mal = [
    "../../content/quant/lesson/x.fr.md",
    "../../content/quant/quizz/x.json",
    "../../content/quant/x.fr.md",
    "../../content/quant/lessons/x.markdown",
    "../../content/quant/interviews.json",
    "../../content/quant/quiz/x.yaml",
    "../../content/course.json",
    "../../content/quant/lessons/sous/x.fr.md",
  ];
  it("accepte les quatre emplacements reconnus", () => {
    for (const p of ok) expect(isContentPath(p), p).toBe(true);
  });
  it("refuse les fichiers mal placés ou mal nommés", () => {
    for (const p of mal) expect(isContentPath(p), p).toBe(false);
  });
});


it("range les deux racines et retient la visibilité", () => {
  const { packs, errors } = buildPacks(sources({
    manifests: {
      "../../content/demo/course.json": man("demo"),
      "../../content-private/secret/course.json": man("secret"),
    },
  }));
  expect(errors).toEqual([]);
  expect(packs.map((p) => [p.dir, p.visibility])).toEqual([["demo", "public"], ["secret", "private"]]);
});

it("refuse un même id dans les deux racines, en nommant les deux chemins", () => {
  const { errors } = buildPacks(sources({
    manifests: {
      "../../content/demo/course.json": man("demo"),
      "../../content-private/demo/course.json": man("demo"),
    },
  }));
  expect(errors.some((m) => m.includes("content/demo") && m.includes("content-private/demo"))).toBe(true);
});

it("les clés à séparateurs Windows sont lues comme les autres", () => {
  const { packs, stray } = buildPacks(sources({
    manifests: { "..\\..\\..\\content\\demo\\course.json": man("demo") },
  }));
  expect(stray).toEqual([]);
  expect(packs.map((p) => p.dir)).toEqual(["demo"]);
});

it("un fichier de catalogue n'est jamais pris pour un cours", () => {
  const { packs, stray, catalogue } = buildPacks(sources({
    catalogue: {
      "../../content/_collections.json": [{ id: "fondations", title: "F", description: "d" }],
      "../../content/_parcours/parcours-a.json": { id: "parcours-a", title: "A", objective: "o", assumed: [], steps: ["demo"] },
    },
    manifests: { "../../content/demo/course.json": man("demo") },
  }));
  expect(stray).toEqual([]);
  expect(packs.map((p) => p.dir)).toEqual(["demo"]);
  expect(catalogue.collections.map((c) => c.id)).toEqual(["fondations"]);
  expect(catalogue.parcours.map((p) => p.id)).toEqual(["parcours-a"]);
});

describe("isContentPath — deux racines", () => {
  it("accepte les emplacements des deux racines et du catalogue", () => {
    for (const p of [
      "../../content/demo/course.json",
      "../../content-private/demo/lessons/intro.fr.md",
      "../../content/_collections.json",
      "../../content-private/_competences.json",
      "../../content/_parcours/parcours-a.json",
      "../../content-private/_porte.json",
      "../../content-private/_canari.json",
    ]) expect(isContentPath(p), p).toBe(true);
  });
  it("refuse un emplacement inconnu", () => {
    for (const p of [
      "../../content/demo/notes.txt",
      "../../content/_inconnu.json",
      "../../content/_parcours/p.md",
      "../../content/demo/lessons/intro.md",
    ]) expect(isContentPath(p), p).toBe(false);
  });
});

describe("un cours partagé", () => {
  const deux = {
    manifests: {
      "../../content/demo/course.json": { ...man("demo"), title: "Copie" },
      "../../content-private/demo/course.json": { ...man("demo"), title: "Original", visibility: "private" as const, sources: ["x/"] },
    },
    bodies: { "../../content/demo/lessons/intro.fr.md": "copie", "../../content-private/demo/lessons/intro.fr.md": "original" },
  };
  it("montre l'original tel qu'il sortirait, pas sa copie", () => {
    const { packs, errors, stray } = buildPacks(sources({ ...deux, partages: { demo: { le: "2030-01-01", empreinte: "x" } } }));
    expect([errors, stray]).toEqual([[], []]);
    expect(packs).toHaveLength(1);
    expect(packs[0]).toMatchObject({ visibility: "public", manifest: { title: "Original", visibility: "public" } });
    expect(packs[0].manifest.sources).toBeUndefined();
    expect(packs[0].lessonBodies.intro.fr).toBe("original");
  });
  it("sans inscription au registre, deux versions restent une erreur", () => {
    expect(buildPacks(sources(deux)).errors).toHaveLength(1);
  });
});
