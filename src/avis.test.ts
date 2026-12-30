import { describe, expect, it } from "vitest";
import { AVIS_VIDE, estVide, texteAvis } from "./avis";

describe("texteAvis", () => {
  it("ne garde que les questions remplies, et dit non à la citation par défaut", () => {
    expect(texteAvis({ ...AVIS_VIDE, bloque: "  Le quiz.  " }, "fr")).toBe(
      "Mon avis sur Academy\n\nOù as-tu bloqué, ou décroché ?\nLe quiz.\n\nMon avis peut-il être cité ?\nNon, garde-le pour toi");
  });
  it("suit la langue et le choix de citation", () => {
    expect(texteAvis({ ...AVIS_VIDE, utile: "Bayes", citation: "prenom" }, "en")).toContain("What was useful to you?\nBayes\n\nMay my feedback be quoted?\nYes, with my first name");
  });
});

it("des espaces ne font pas un avis", () => {
  expect(estVide({ ...AVIS_VIDE, manque: " \n" })).toBe(true);
  expect(estVide({ ...AVIS_VIDE, manque: "Des corrigés" })).toBe(false);
});
