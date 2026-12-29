import { describe, expect, it } from "vitest";
import { buildPacks, isContentPath } from "./load";
import { SOURCES as PUBLIC_SOURCES } from "./sources.public";
import { SOURCES as PRIVATE_SOURCES } from "./sources.private";
import { COMPONENT_LESSONS, WIDGETS } from "./registry";
import { validateCatalogue } from "./catalogue";
import { validatePack, type Known } from "./validate";

/** Une vidéo compte si son fichier et son image d'attente sont là. */
const FICHIERS = Object.keys(import.meta.glob("../../public/videos/*")).map((p) => p.split("/").pop()!);
const VIDEOS = FICHIERS.filter((f) => f.endsWith(".mp4")).map((f) => f.slice(0, -4)).filter((n) => FICHIERS.includes(`${n}.jpg`));
const AVEC_PRIVE = PRIVATE_SOURCES.canary !== null;   // absent d'une copie publique du dépôt

for (const [nom, sources] of [["publique", PUBLIC_SOURCES], ["privée", PRIVATE_SOURCES]] as const) {
  describe(`contenu réel — racine ${nom}`, () => {
    const { packs, catalogue, stray, errors } = buildPacks(sources);
    const known: Known = {
      components: Object.keys(COMPONENT_LESSONS), widgets: Object.keys(WIDGETS), videos: VIDEOS,
      courses: Object.fromEntries(packs.map((p) => [p.manifest.id, p.visibility])),
      collections: catalogue.collections.map((c) => c.id),
      competences: Object.fromEntries(catalogue.competences.map((c) => [c.id, { deprecated: c.deprecated }])),
      humanTests: {},
    };
    it("aucun fichier non reconnu, aucune erreur de chargement", () => {
      expect(stray).toEqual([]);
      expect(errors).toEqual([]);
    });
    it("chaque cours est valide", () => {
      for (const c of packs) expect(validatePack(c, known), c.dir).toEqual([]);
    });
    it("le catalogue est cohérent", () => {
      expect(validateCatalogue(catalogue, packs)).toEqual([]);
    });
  });
}

describe("racine publique", () => {
  const { packs } = buildPacks(PUBLIC_SOURCES);
  it("aucun cours privé n'y figure", () => {
    expect(packs.filter((p) => p.visibility === "private")).toEqual([]);
  });
  it("le canari n'y est pas", () => {
    expect(PUBLIC_SOURCES.canary).toBeNull();
  });
  it.skipIf(!AVEC_PRIVE)("le canari est dans la racine privée", () => {
    expect(PRIVATE_SOURCES.canary).toMatch(/^[0-9a-f]{32}$/);
  });
  it("chaque fichier des deux dossiers est à un emplacement reconnu", () => {
    const tous = [
      ...Object.keys(import.meta.glob("../../content/**/*")),
      ...Object.keys(import.meta.glob("../../content-private/**/*")),
    ];
    expect(tous.length).toBeGreaterThan(0);
    expect(tous.filter((p) => !isContentPath(p))).toEqual([]);
  });
});
