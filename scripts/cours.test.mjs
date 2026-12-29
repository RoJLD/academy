import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { atelier } from "./cours.mjs";
import { validatePack } from "../src/content/validate.ts";
import { checkBundle } from "./check-bundle.mjs";

const racines = [];
afterEach(() => { for (const r of racines.splice(0)) rmSync(r, { recursive: true, force: true }); });

const col = (id) => ({ id, title: id, description: id });
const comp = (id) => ({ id, title: id, kind: "savoir" });
const man = (id, over = {}) => ({
  id, format: 2, visibility: "private", lang: "fr", title: `Le cours ${id}`, description: "d", level: "fondamental", collection: "jardin",
  prerequisites: { blocking: [], recommended: [] }, competences: { targets: ["jar.sol.lire"], assesses: [] }, sources: ["dossier/interne/"],
  categories: [{ id: "c", title: "C" }],
  lessons: [{ id: "l1", category: "c", order: 1, minutes: 5, difficulty: "Beginner", status: "published", title: "Une leçon", summary: "s" }], ...over,
});

/** Une Academy inventée : un cours public, un cours privé avec sa propre catégorie. */
function monde({ valider = () => {} } = {}) {
  const root = mkdtempSync(join(tmpdir(), "academy-test-"));
  racines.push(root);
  const ecrire = (f, v) => { const p = join(root, f); mkdirSync(join(p, ".."), { recursive: true }); writeFileSync(p, typeof v === "string" ? v : JSON.stringify(v)); };
  const lire = (f) => JSON.parse(readFileSync(join(root, f), "utf-8"));
  const cours = (base, id, over, corps = "# Bonjour") => { ecrire(`${base}/${id}/course.json`, man(id, over)); ecrire(`${base}/${id}/lessons/l1.fr.md`, corps); };
  ecrire("content/_collections.json", [col("cuisine")]);
  ecrire("content/_competences.json", [comp("cui.pain.cuire")]);
  cours("content", "pain", { visibility: "public", sources: undefined, collection: "cuisine", competences: { targets: ["cui.pain.cuire"], assesses: [] } });
  ecrire("content-private/_collections.json", [col("jardin")]);
  ecrire("content-private/_competences.json", [comp("jar.sol.lire")]);
  ecrire("content-private/_canari.json", { jeton: "0123456789abcdef0123456789abcdef" });
  ecrire("content-private/_porte.json", { termes: ["phénix"], exceptions: [] });
  cours("content-private", "potager");
  return { root, ecrire, lire, cours, a: atelier({ root, valider, aujourdhui: "2030-01-02" }), la: (f) => existsSync(join(root, f)),
    etat: (id) => atelier({ root, valider }).liste().find((c) => c.id === id)?.etat };
}

describe("partager", () => {
  it("sans --apply, montre et n'écrit rien", () => {
    const { a, la } = monde();
    expect(a.partager("potager").join("\n")).toContain("devient public");
    expect(la("content/potager")).toBe(false);
    expect(la("content-private/_partages.json")).toBe(false);
  });
  it("copie le cours, sa catégorie et sa compétence, sans ses sources, et garde l'original", () => {
    const { a, lire, etat } = monde();
    a.partager("potager", { apply: true });
    const copie = lire("content/potager/course.json");
    expect(copie.visibility).toBe("public");
    expect(copie.sources).toBeUndefined();
    expect(lire("content-private/potager/course.json")).toMatchObject({ visibility: "private", sources: ["dossier/interne/"] });
    expect(lire("content/_collections.json").map((c) => c.id)).toEqual(["cuisine", "jardin"]);
    expect(lire("content/_competences.json").map((c) => c.id)).toEqual(["cui.pain.cuire", "jar.sol.lire"]);
    expect(lire("content-private/_partages.json").potager.le).toBe("2030-01-02");
    expect(etat("potager")).toBe("partagé");
  });
  it("voit un original modifié, puis met la copie à jour en enlevant les fichiers partis", () => {
    const { a, root, ecrire, etat, la } = monde();
    ecrire("content-private/potager/lessons/l1.en.md", "# Hello");
    a.partager("potager", { apply: true });
    rmSync(join(root, "content-private/potager/lessons/l1.en.md"));
    expect(etat("potager")).toBe("partagé, original modifié depuis");
    a.partager("potager", { apply: true });
    expect(etat("potager")).toBe("partagé");
    expect(la("content/potager/lessons/l1.en.md")).toBe(false);
  });
  it.each([
    ["un terme privé", (m) => m.cours("content-private", "potager", {}, "Tourne sur Phénix."), "Phénix"],
    ["un secret", (m) => m.cours("content-private", "potager", {}, `gh${"p_"}${"a1B2".repeat(9)}`), "jeton GitHub"],
    ["un lien vers un cours privé", (m) => m.cours("content-private", "potager", { prerequisites: { blocking: [], recommended: ["serre"] } }), "serre"],
    ["un fichier inattendu", (m) => m.ecrire("content-private/potager/notes.txt", "x"), "notes.txt"],
    ["une compétence inconnue", (m) => m.cours("content-private", "potager", { competences: { targets: ["jar.rien.faire"], assesses: [] } }), "jar.rien.faire"],
    ["un accord non donné", (m) => m.ecrire("content-private/_accords.json", { potager: { requis: "les co-auteurs", donne: null } }), "les co-auteurs"],
  ])("refuse %s", (_, abimer, attendu) => {
    const m = monde();
    abimer(m);
    expect(() => m.a.partager("potager", { apply: true })).toThrow(attendu);
    expect(m.la("content/potager")).toBe(false);
  });
  it("passe quand l'accord est noté", () => {
    const { a, ecrire, etat } = monde();
    ecrire("content-private/_accords.json", { potager: { requis: "les co-auteurs", donne: "2030-01-01, par écrit" } });
    a.partager("potager", { apply: true });
    expect(etat("potager")).toBe("partagé");
  });
  it("remet tout en place si la validation échoue", () => {
    const { a, la, lire } = monde({ valider: () => { throw new Error("cours mal formé"); } });
    expect(() => a.partager("potager", { apply: true })).toThrow("cours mal formé");
    expect(la("content/potager")).toBe(false);
    expect(la("content-private/_partages.json")).toBe(false);
    expect(lire("content/_collections.json")).toHaveLength(1);
  });
  it("refuse un identifiant qui sort du dossier", () => {
    expect(() => monde().a.partager("../ailleurs")).toThrow("invalide");
  });
});

describe("retirer", () => {
  it("enlève la copie et ce qui était venu avec, garde l'original", () => {
    const { a, la, lire, etat } = monde();
    a.partager("potager", { apply: true });
    a.retirer("potager", { apply: true });
    expect(etat("potager")).toBe("privé");
    expect(la("content/potager")).toBe(false);
    expect(lire("content/_collections.json").map((c) => c.id)).toEqual(["cuisine"]);
  });
  it("refuse un cours sans original, et un cours qu'un autre cite", () => {
    const { a, cours } = monde();
    expect(() => a.retirer("pain")).toThrow("serait perdu");
    a.partager("potager", { apply: true });
    cours("content", "serre", { visibility: "public", sources: undefined, prerequisites: { blocking: ["potager"], recommended: [] } });
    expect(() => a.retirer("potager")).toThrow("serre");
  });
});

describe("reprendre", () => {
  it("fait entrer un cours public dans les données, et le laisse partagé", () => {
    const { a, etat, lire } = monde();
    expect(etat("pain")).toBe("public, sans original dans tes données");
    a.reprendre("pain", { apply: true });
    expect(etat("pain")).toBe("partagé");
    expect(lire("content-private/pain/course.json").visibility).toBe("private");
  });
  it("ramène une amélioration faite sur la copie, que partager aurait écrasée", () => {
    const { a, ecrire, etat, root } = monde();
    a.partager("potager", { apply: true });
    ecrire("content/potager/lessons/l1.fr.md", "# Bonjour, corrigé");
    expect(etat("potager")).toBe("copie publique modifiée ailleurs");
    expect(() => a.partager("potager", { apply: true })).toThrow("reprendre");
    a.reprendre("potager", { apply: true });
    expect(readFileSync(join(root, "content-private/potager/lessons/l1.fr.md"), "utf-8")).toBe("# Bonjour, corrigé");
    expect(etat("potager")).toBe("partagé");
  });
  it("refuse quand les deux versions ont changé", () => {
    const { a, ecrire } = monde();
    a.partager("potager", { apply: true });
    ecrire("content/potager/lessons/l1.fr.md", "A");
    ecrire("content-private/potager/lessons/l1.fr.md", "B");
    expect(() => a.reprendre("potager", { apply: true })).toThrow("à la main");
  });
});

it("un nouveau cours est privé", () => {
  const { a, etat, lire, la } = monde();
  a.nouveau("compost", { titre: "Le compost", collection: "jardin", competence: "jar.sol.lire", apply: true });
  expect(etat("compost")).toBe("privé");
  expect(lire("content-private/compost/course.json").visibility).toBe("private");
  expect(la("content/compost")).toBe(false);
  const known = { components: [], widgets: [], videos: [], courses: { compost: "private" }, collections: ["jardin"], competences: { "jar.sol.lire": { deprecated: false } }, humanTests: {} };
  expect(validatePack({ dir: "compost", visibility: "private", manifest: lire("content-private/compost/course.json"), lessonBodies: {}, quizzes: {}, interview: [] }, known)).toEqual([]);
});

it("le contrôle du site laisse passer un cours partagé et refuse un cours privé", () => {
  const { a, root, ecrire, cours } = monde();
  cours("content-private", "serre", { title: "Le secret de la serre" });
  a.partager("potager", { apply: true });
  ecrire("dist/index.html", "potager : Le cours potager");
  expect(checkBundle({ dir: join(root, "dist"), mode: "public", root })).toEqual([]);
  ecrire("dist/index.html", "Le secret de la serre");
  expect(checkBundle({ dir: join(root, "dist"), mode: "public", root })).not.toEqual([]);
});
