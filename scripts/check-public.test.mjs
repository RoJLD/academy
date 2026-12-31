import { describe, expect, it } from "vitest";
import { controler, refusTexte } from "./check-public.mjs";

// Assemblés ici pour que ce fichier ne porte lui-même aucun secret.
const JETON = `gh${"p_"}${"a1B2".repeat(9)}`;
const CLE = `-----BEGIN RSA ${"PRIVATE KEY-----"}`;

describe("refusTexte", () => {
  it("refuse les secrets, même dans un fichier de tiers, sans recopier la valeur", () => {
    for (const [f, t] of [["src/a.ts", JETON], ["package-lock.json", CLE]]) {
      const r = refusTexte(f, `x\n${t}`);
      expect(r).toHaveLength(1);
      expect(r[0]).toContain(`${f}:2`);
      expect(r[0]).not.toContain(t);
    }
  });
  it("refuse un e-mail réel et un dossier personnel, pas une adresse d'exemple", () => {
    expect(refusTexte("README.md", ["quelquun", "exemple-reel.fr"].join("@"))).toHaveLength(1);
    expect(refusTexte("README.md", ["C:", "Users", "dupont"].join("\\"))).toHaveLength(1);
    expect(refusTexte("README.md", "contact@example.com")).toEqual([]);
  });
  it("refuse un terme privé en mot entier", () => {
    const porte = { termes: ["phénix"], motifs: [] };
    expect(refusTexte("src/a.ts", "// tourne sur Phénix", porte)).toHaveLength(1);
    expect(refusTexte("src/a.ts", "// rien ici", porte)).toEqual([]);
  });
});

it("le dépôt lui-même est propre", () => {
  const { refus, lus } = controler();
  expect(refus).toEqual([]);
  expect(lus).toBeGreaterThan(50);
}, 60_000); // relit tout le dépôt : plus de 5 secondes sur un PC chargé
