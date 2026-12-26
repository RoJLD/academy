import { describe, expect, it } from "vitest";
import { porteRefus, type Porte } from "./porte";

const chargerPorte = (): Porte =>
  Object.values(import.meta.glob("../../content-private/_porte.json", { eager: true, import: "default" }) as Record<string, Porte>)[0]
  ?? { termes: [], exceptions: [] };

const porte: Porte = { termes: ["phénix", "serveur-7"], exceptions: [] };
const refus = (texte: string, p: Porte = porte) => porteRefus({ "content/demo/lessons/intro.fr.md": texte }, p);

describe("porte des cours publics", () => {
  it("un texte générique passe", () => {
    expect(refus("Un cluster Kubernetes a un plan de contrôle et des nœuds de travail.")).toEqual([]);
  });
  it("les adresses IP sont refusées, sauf les plages de documentation", () => {
    expect(refus("Le serveur répond sur 192.168.1.21.").length).toBe(1);
    for (const ok of ["192.0.2.53", "198.51.100.7", "203.0.113.9", "127.0.0.1", "0.0.0.0"]) {
      expect(refus(`Exemple : ${ok}.`), ok).toEqual([]);
    }
  });
  it("un motif déclaré dans la porte est refusé", () => {
    const p: Porte = { termes: [], motifs: [{ quoi: "numéro de dossier", re: "\\bDOSSIER-\\d+\\b" }], exceptions: [] };
    expect(refus("Voir DOSSIER-436.", p)).toHaveLength(1);
    expect(refus("Voir le dossier.", p)).toEqual([]);
  });
  it("un terme privé est refusé en mot entier, sans casse", () => {
    expect(refus("Le nœud Phénix redémarre.")).toHaveLength(1);
    expect(refus("Le mot connexe n'est pas un nom de machine.")).toEqual([]);
  });
  it("une exception déclarée lève le refus, et elle seule", () => {
    const p: Porte = { termes: ["phénix"], exceptions: [{ fichier: "content/demo/lessons/intro.fr.md", terme: "phénix", raison: "le mot latin, cité comme étymologie" }] };
    expect(refus("Le phénix, en latin, c'est le lien.", p)).toEqual([]);
    expect(porteRefus({ "content/autre/lessons/a.fr.md": "Le phénix." }, p)).toHaveLength(1);
  });
  it("e-mails et téléphones français sont refusés, les adresses d'exemple non", () => {
    expect(refus("Écrire à quelquun@exemple-reel.fr.")).toHaveLength(1);
    expect(refus("Écrire à contact@example.com.")).toEqual([]);
    expect(refus("Appeler le 06 12 34 56 78.")).toHaveLength(1);
    expect(refus("Appeler le +33 6 12 34 56 78.")).toHaveLength(1);
  });
  it("le refus nomme le fichier, la ligne et le terme", () => {
    const [m] = refus("ligne une\nligne deux avec 192.168.1.21\n");
    expect(m).toContain("content/demo/lessons/intro.fr.md");
    expect(m).toContain(":2");
    expect(m).toContain("192.168.1.21");
  });
  it("les séparateurs Windows ne masquent pas une exception", () => {
    const p: Porte = { termes: ["phénix"], exceptions: [{ fichier: "content/demo/lessons/intro.fr.md", terme: "phénix", raison: "r" }] };
    expect(porteRefus({ "content\\demo\\lessons\\intro.fr.md": "Le phénix." }, p)).toEqual([]);
  });
});

describe("contenu public réel", () => {
  it("la porte ne refuse rien dans le contenu public d'aujourd'hui", () => {
    const textes = Object.fromEntries(Object.entries(
      import.meta.glob("../../content/**/*.{md,json}", { eager: true, query: "?raw", import: "default" }) as Record<string, string>,
    ).map(([k, v]) => [k.replace(/\\/g, "/"), v]));
    expect(Object.keys(textes).length).toBeGreaterThan(10);
    expect(porteRefus(textes, chargerPorte())).toEqual([]);
  });
});
