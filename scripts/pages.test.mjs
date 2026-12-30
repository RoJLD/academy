import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { habiller, pages, plan } from "./pages.mjs";
import { etrangers } from "./publish-site.mjs";

const liste = pages(fileURLToPath(new URL("../content/", import.meta.url)));

describe("une page par adresse", () => {
  it("couvre l'accueil, les cours et les leçons, chacun avec un titre et un résumé", () => {
    const chemins = liste.map((p) => p.chemin);
    for (const c of ["", "entrainement", "besoins", "essai", "studio/monte-carlo", "quant", "quant/bs-pricing", "hmm/lesson-1-what-is-an-hmm"]) expect(chemins).toContain(c);
    expect(new Set(chemins).size).toBe(chemins.length);
    for (const p of liste) {
      expect(p.titre.replace(" · Academy", "").length, p.chemin).toBeGreaterThan(2);
      expect(p.description.length, p.chemin).toBeGreaterThan(10);
    }
  });

  it("chaque studio du site a sa page", () => {
    const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf-8");
    const studios = [...app.matchAll(/path="(studio\/[^"]+)"/g)].map((m) => m[1]);
    expect(studios.length).toBeGreaterThan(0);
    expect(liste.map((p) => p.chemin)).toEqual(expect.arrayContaining(studios));
  });

  it("un titre avec des signes du HTML reste du texte", () => {
    const h = habiller("<head><title>Academy</title></head>", { chemin: "x", titre: 'A < "B" & $1', description: "d" });
    expect(h).toContain("<title>A &lt; &quot;B&quot; &amp; $1</title>");
    expect(h).toContain('<link rel="canonical" href="https://robin-denis.com/academy/x" />');
    expect(() => habiller("<head></head>", { chemin: "", titre: "a", description: "b" })).toThrow(/title/);
  });

  it("le plan du site cite chaque page, et la publication l'accepte à la racine", () => {
    expect(plan(liste).match(/<loc>/g)).toHaveLength(liste.length);
    expect(etrangers(["sitemap.xml", "quant.html", "quant/bs-pricing.html"])).toEqual([]);
    expect(etrangers(["quant/sitemap.xml"])).toEqual(["quant/sitemap.xml"]);
  });
});
