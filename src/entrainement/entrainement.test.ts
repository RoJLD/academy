import { describe, expect, it, vi } from "vitest";
import { CATALOGUE, COURSES } from "../content/load";
import python from "./banque/python.json";
import sql from "./banque/sql.json";
import { tirerCalcul } from "./calcul";
import { graine } from "./hasard";
import { ecrire, fraction, lire } from "./nombres";
import { combinaisons, tirerProbabilite } from "./probabilites";
import { ajouter, bilan, corriger, GARDEES, oublis } from "./seance";
import { questionsDeCours, SERIES, suite, surprise, titres } from "./series";
import type { Question, Reponse } from "./types";

const tirer = (f: (h: () => number) => Question, combien = 3000) => {
  const h = graine(7);
  return Array.from({ length: combien }, () => f(h));
};
const nombre = (q: Question) => {
  if (q.reponse.genre !== "nombre") throw new Error("nombre attendu");
  return q.reponse;
};
const reponse = (type: string, issue: Reponse["issue"], ms = 1000): Reponse =>
  ({ at: "2026-12-29T10:00:00.000Z", serie: "calcul", type, issue, ms, cible: 5000 });

/** Le calcul posé dans l'énoncé, refait à part. */
function refaire(enonce: string): number {
  const s = enonce.replace(/ = \?|, à .*$| en nombre.*$/g, "").replace(/(\d) (?=\d)/g, "$1");
  const [a, b] = (s.match(/\d+/g) ?? []).map(Number);
  if (s.startsWith("√")) return Math.sqrt(a);
  if (s.includes("²")) return a ** 2;
  if (s.includes("% de")) return (a / 100) * b;
  if (s.includes("+")) return a + b;
  if (s.includes("−")) return a - b;
  if (s.includes("×")) return a * b;
  return a / b;
}

describe("lire et écrire un nombre", () => {
  it.each([["1 200", 1200], ["1\u202f200", 1200], ["0,5", 0.5], [".5", 0.5], ["1/6", 1 / 6], ["12 %", 0.12], ["−3", -3], ["3.", 3]])(
    "lit %s", (s, x) => expect(lire(s)).toBeCloseTo(x, 12));
  it.each(["", "abc", "1/0", "1/2/3", "1e3", "/2", "--1", "%"])("refuse %j", (s) => expect(lire(s)).toBeNull());
  it("écrit à la française et réduit les fractions", () => {
    expect([ecrire(2496), ecrire(-0.5), ecrire(1234567.25), fraction(6, 36), fraction(6, 3)])
      .toEqual(["2 496", "−0,5", "1 234 567,25", "1/6", "2"]);
  });
});

describe("les questions tirées", () => {
  it("le calcul posé donne bien la réponse attendue", () => {
    const vus = new Set<string>();
    for (const q of tirer(tirerCalcul)) {
      vus.add(q.type);
      expect(nombre(q).valeur, q.enonce).toBeCloseTo(refaire(q.enonce), 9);
    }
    expect(vus.size).toBe(7);
  });

  it("la réponse affichée est toujours acceptée, une autre non", () => {
    for (const q of [...tirer(tirerCalcul), ...tirer(tirerProbabilite)]) {
      const r = nombre(q);
      for (const ecrite of r.texte.split("≈").filter((t) => t.trim())) expect(corriger(q, ecrite), `${q.enonce} ${ecrite}`).toBe("juste");
      expect(corriger(q, String(r.valeur + 1)), q.enonce).toBe("faux");
    }
  });

  it("les probabilités restent entre 0 et 1", () => {
    for (const q of tirer(tirerProbabilite).filter((x) => x.enonce.includes("Probabilité"))) {
      expect(nombre(q).valeur).toBeGreaterThan(0);
      expect(nombre(q).valeur).toBeLessThan(1);
    }
  });

  it("dés, pièces et urnes : les formules valent l'énumération", () => {
    const vus = new Set<string>();
    const des = [1, 2, 3, 4, 5, 6];
    for (const q of tirer(tirerProbabilite)) {
      const [a, b, c, d] = (q.enonce.match(/\d+/g) ?? []).map(Number);
      let attendu: number | undefined;
      if (q.type === "proba.des") attendu = des.flatMap((x) => des.map((y) => x + y)).filter((s) => s === a).length / 36;
      if (q.type === "proba.esperance") attendu = des.filter((x) => x >= a).reduce((s, x) => s + x, 0) / 6;
      if (q.type === "proba.binomiale") {
        attendu = Array.from({ length: 2 ** a }, (_, m) => m.toString(2).replace(/0/g, "").length).filter((x) => x === b).length / 2 ** a;
      }
      if (q.type === "proba.sans-remise") {
        const urne = Array.from({ length: a + b }, (_, i) => i < a);
        const paires = urne.flatMap((x, i) => urne.flatMap((y, j) => (i === j ? [] : [x && y])));
        attendu = paires.filter(Boolean).length / paires.length;
      }
      if (q.type === "proba.bayes") attendu = a / b / (a / b + c / d);
      if (attendu === undefined) continue;
      vus.add(q.type);
      expect(nombre(q).valeur, q.enonce).toBeCloseTo(attendu, 12);
    }
    expect(vus.size).toBe(5);
    expect(combinaisons(6, 3)).toBe(20);
  });
});

describe("les séries", () => {
  const cours = questionsDeCours(COURSES, CATALOGUE.competences);
  const noms = titres(CATALOGUE.competences, COURSES);

  it("chaque fiche a quatre options différentes et une bonne réponse", () => {
    for (const f of [...python, ...sql.questions]) {
      expect(new Set(f.options).size, f.code).toBe(4);
      expect(f.options[f.correct], f.code).toBeTruthy();
    }
  });

  it("chaque question porte un libellé connu, une leçon et une compétence qui existent", () => {
    for (const s of SERIES) {
      const suivante = suite([s], graine(3), cours);
      for (let i = 0; i < 200; i++) {
        const q = suivante();
        expect(q.serie).toBe(s);
        expect(noms[q.type], q.type).toBe(q.titre);
        if (q.competence) expect(CATALOGUE.competences.some((c) => c.id === q.competence), q.competence).toBe(true);
        if (q.lecon) {
          const [c, l] = q.lecon.split("/");
          expect(COURSES.find((p) => p.manifest.id === c)?.manifest.lessons.some((x) => x.id === l), q.lecon).toBe(true);
        }
        if (q.reponse.genre === "choix") expect(corriger(q, q.reponse.correct)).toBe("juste");
      }
    }
  });

  it("une banque ne se répète pas avant d'avoir été vue en entier", () => {
    const suivante = suite(["python"], graine(1), cours);
    expect(new Set(python.map(() => suivante().code)).size).toBe(python.length);
  });

  it("les surprises passent par chaque domaine de chaque cours, sans en répéter un avant la fin du tour", () => {
    const tous = questionsDeCours(COURSES, CATALOGUE.competences, true);
    const deCours = new Set(tous.map((t) => t(() => 0).type));
    expect(deCours.size).toBeGreaterThan(new Set(cours.map((t) => t(() => 0).type)).size);
    const suivante = surprise(graine(5), tous);
    for (let tour = 0; tour < 3; tour++) {
      const qs = Array.from({ length: deCours.size + 8 }, suivante);
      expect(new Set(qs.filter((q) => q.serie === "cours").map((q) => q.type))).toEqual(deCours);
      expect(qs.filter((q) => q.serie !== "cours").map((q) => q.serie).sort()).toEqual(["calcul", "cpp", "probabilites", "python", "risque", "sql", "taux", "valorisation"]);
      for (const q of qs) expect(noms[q.type], q.type).toBe(q.titre);
    }
  });
});

describe("la séance", () => {
  it("une saisie illisible n'est pas une faute", () => {
    expect(corriger(tirer(tirerCalcul, 1)[0], "abc")).toBeNull();
  });

  it("le bilan met le plus fragile d'abord, une réponse juste mais lente comptant pour moitié", () => {
    const b = bilan([reponse("sur", "juste"), reponse("lent", "juste", 9000), reponse("rate", "faux"), reponse("rate", "passee", 3000)]);
    expect(b.map((l) => l.type)).toEqual(["rate", "lent", "sur"]);
    expect(b[0]).toEqual({ type: "rate", total: 2, justes: 0, lentes: 0, mediane: 2000 });
    expect(b[1].lentes).toBe(1);
  });

  it("un oubli : juste un jour, raté la dernière fois un autre jour", () => {
    const le = (jour: number, type: string, issue: Reponse["issue"]) => ({ ...reponse(type, issue), at: `2027-01-${jour}T10:00:00.000Z` });
    expect(oublis([
      le(11, "perdu", "juste"), le(10, "vieux", "juste"), le(12, "retrouve", "juste"), le(13, "jamais", "faux"),
      le(14, "retrouve", "faux"), le(15, "retrouve", "juste"), le(16, "meme-jour", "juste"), le(16, "meme-jour", "faux"),
      le(20, "perdu", "faux"), le(21, "vieux", "passee"),
    ])).toEqual([
      { type: "vieux", juste: "2027-01-10T10:00:00.000Z", rate: "2027-01-21T10:00:00.000Z" },
      { type: "perdu", juste: "2027-01-11T10:00:00.000Z", rate: "2027-01-20T10:00:00.000Z" },
    ]);
  });

  it("l'historique reste borné et garde les plus récentes", () => {
    const plein = Array.from({ length: GARDEES }, () => reponse("vieux", "juste"));
    const apres = ajouter(plein, reponse("neuf", "faux"));
    expect([apres.length, apres[GARDEES - 1].type]).toEqual([GARDEES, "neuf"]);
  });
});

it("un oubli juste après minuit compte pour un autre jour, à l'heure de l'appareil", () => {
  vi.stubEnv("TZ", "Europe/Paris");
  // 23 h 50 le 4 janvier et 0 h 10 le 5 à Paris : le même jour en heure universelle.
  const r = (at: string, issue: Reponse["issue"]) => ({ ...reponse("calcul.carre", issue), at });
  const o = oublis([r("2027-01-04T22:50:00.000Z", "juste"), r("2027-01-04T23:10:00.000Z", "faux")]);
  vi.unstubAllEnvs();
  expect(o).toHaveLength(1);
});
