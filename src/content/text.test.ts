import { describe, expect, it } from "vitest";
import { hasText, pick, tx } from "./text";

describe("hasText", () => {
  it("accepte une chaîne non vide ou un objet avec au moins une langue", () => {
    expect(hasText("a")).toBe(true);
    expect(hasText({ en: "a" })).toBe(true);
    expect(hasText({ fr: " ", en: "b" })).toBe(true);
  });
  it("refuse le vide", () => {
    for (const v of ["", "  ", {}, { fr: "" }, null, undefined, 3]) expect(hasText(v)).toBe(false);
  });
});

describe("pick", () => {
  it("rend la langue demandée", () => {
    expect(pick({ fr: "Bonjour", en: "Hello" }, "en")).toEqual({ text: "Hello", fallback: false });
  });
  it("se replie sur l'autre langue et le signale", () => {
    expect(pick({ fr: "Bonjour" }, "en")).toEqual({ text: "Bonjour", fallback: true });
  });
  it("une langue blanche se replie sur l'autre", () => {
    expect(pick({ fr: "Texte", en: "\n" }, "en")).toEqual({ text: "Texte", fallback: true });
  });
  it("une chaîne simple est dans la langue de base du cours", () => {
    expect(pick("Hello", "en", "en")).toEqual({ text: "Hello", fallback: false });
    expect(pick("Hello", "fr", "en")).toEqual({ text: "Hello", fallback: true });
    expect(pick("Salut", "fr")).toEqual({ text: "Salut", fallback: false });
  });
  it("tx rend le seul texte", () => {
    expect(tx({ en: "x" }, "fr")).toBe("x");
  });
});
