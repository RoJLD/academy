import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { THEMES, lireCours, lireLacunes, rapport, rapprocher, themesDe } from "./lacunes.mjs";

const lacune = (text, plus = {}) => ({ text, status: "yellow", theme: "screen", ...plus });
const ids = (l) => themesDe(l).map((t) => t.id);
const connues = JSON.parse(readFileSync("content/_competences.json", "utf-8")).map((c) => c.id);

describe("table des thèmes", () => {
  it("relie chaque compétence publique à un seul thème, et n'en cite pas d'autre", () => {
    expect(THEMES.flatMap((t) => t.competences).sort()).toEqual([...connues].sort());
    expect(new Set(THEMES.map((t) => t.id)).size).toBe(THEMES.length);
  });
});

describe("reconnaître un thème", () => {
  it("lit le texte et le thème, sans accents ni casse", () => {
    expect(ids(lacune("PROBABILITÉS et calcul-mental"))).toEqual(["probabilites", "calcul-mental"]);
    expect(ids(lacune("Vocabulaire à revoir", { theme: "commodities" }))).toEqual(["commodities"]);
  });
  it("ne prend pas un mot dans un autre", () => {
    expect(ids(lacune("Variable mal nommée"))).toEqual([]);
    expect(ids(lacune("Calculer une VaR"))).toEqual(["risque-marche"]);
    expect(ids(lacune("Questions de C++"))).toEqual(["programmation"]);
  });
});

describe("rapprocher", () => {
  const cours = [
    { id: "quant", titre: "Finance", lecons: 4, competences: ["qf.options.couvrir"] },
    { id: "vide", titre: "Vide", lecons: 0, competences: ["qf.risque.mesurer"] },
  ];
  const r = rapprocher([lacune("Bayes"), lacune("Delta hedging"), lacune("La VaR", { status: "red" }), lacune("Notes non prises")], cours);
  it("sépare ce qu'on peut suivre, ce qui manque (la rouge d'abord) et le non classé", () => {
    expect(r.aSuivre.map((l) => [l.theme, l.cours[0].id])).toEqual([["options-couverture", "quant"]]);
    expect(r.sansCours.map((l) => l.theme)).toEqual(["risque-marche", "probabilites"]);
    expect(r.nonClassees.map((l) => l.text)).toEqual(["Notes non prises"]);
  });
  it("le dit en clair", () => {
    expect(rapport(r)).toContain("Couvrir une position (1 lacune) : Finance [quant], 4 leçons");
    expect(rapport(r)).toContain("Mesurer un risque de marché (1 lacune, dont 1 rouge)");
    expect(rapport(rapprocher([], cours))).toBe("Aucune lacune.");
  });
  it("trouve les cours de ce dépôt", () => {
    const reel = rapprocher([lacune("Black-Scholes"), lacune("HMM")], lireCours());
    expect(reel.aSuivre.flatMap((l) => l.cours.map((c) => c.id))).toEqual(expect.arrayContaining(["hmm", "quant"]));
  });
});

describe("fichier de lacunes", () => {
  const ecrire = (t) => {
    const f = join(mkdtempSync(join(tmpdir(), "lacunes-")), "gaps.json");
    writeFileSync(f, t);
    return f;
  };
  it("refuse ce qu'il ne sait pas lire, au lieu de dire « aucune lacune »", () => {
    expect(() => lireLacunes(join(tmpdir(), "absent", "gaps.json"))).toThrow("absent");
    expect(() => lireLacunes(ecrire("{"))).toThrow("illisible");
    expect(() => lireLacunes(ecrire("{}"))).toThrow("tableau");
    expect(() => lireLacunes(ecrire('[{"status":"red"}]'))).toThrow("text");
    expect(() => lireLacunes(ecrire('[{"text":"x","status":"vert"}]'))).toThrow("status");
  });
});
