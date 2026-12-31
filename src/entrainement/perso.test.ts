import { describe, expect, it } from "vitest";
import { memoires, poids } from "./fraicheur";
import { FORMAT_QUESTIONS, lireQuestions, notionsPerso, QUESTIONS_MAX, questionPerso, reunirQuestions, seancePerso, tiragesPerso, type QuestionPerso } from "./perso";
import { graine } from "./hasard";
import { corriger } from "./seance";
import { surprise } from "./series";
import type { Reponse } from "./types";

// Des questions inventées : aucune ne vient d'un vrai entretien.
const Q = (id: string): QuestionPerso => ({ id, question: `Question inventée ${id} ?`, reponse: `Réponse ${id}.` });
const fichier = (questions: unknown, format = FORMAT_QUESTIONS) => JSON.stringify({ format, questions });

describe("les questions apportées par l'élève", () => {
  it("lit un fichier, même enregistré avec une marque d'ordre des octets", () => {
    expect(lireQuestions(`\uFEFF${fichier([{ ...Q("a"), theme: "taux" }])}`)).toEqual([{ ...Q("a"), theme: "taux" }]);
  });

  it("refuse un autre fichier et laisse de côté une entrée incomplète", () => {
    for (const t of ["", "{", "null", "[]", fichier([Q("a")], "academy.reponses/v1"), fichier("a")]) expect(lireQuestions(t)).toBeNull();
    expect(lireQuestions(fichier([null, { id: "x", question: "Sans réponse ?" }, { ...Q("b"), id: 3 }, Q("a")]))).toEqual([Q("a")]);
  });

  it("remplace une question rechargée et borne la liste", () => {
    const mieux = { ...Q("a"), reponse: "Mieux dit." };
    expect(reunirQuestions([Q("a"), Q("b")], [mieux])).toEqual([mieux, Q("b")]);
    expect(reunirQuestions([], Array.from({ length: QUESTIONS_MAX + 5 }, (_, i) => Q(`${i}`)))).toHaveLength(QUESTIONS_MAX);
  });

  it("ne se corrige pas toute seule", () => {
    expect(corriger(questionPerso(Q("a")), "n'importe quoi")).toBeNull();
  });

  it("pose d'abord la question jamais vue, puis la ratée, puis la sue", () => {
    const at = Date.parse("2027-01-10T10:00:00Z");
    const rep = (id: string, issue: Reponse["issue"]): Reponse =>
      ({ at: "2027-01-09T10:00:00Z", serie: "perso", type: `perso.${id}`, issue, ms: 1, cible: 1 });
    const p = poids(memoires([rep("sue", "juste"), rep("ratee", "faux")]), at);
    expect(seancePerso([Q("sue"), Q("ratee"), Q("neuve")], p, 2).map((q) => q.type)).toEqual(["perso.neuve", "perso.ratee"]);
  });

  it("forme un domaine de la fraîcheur et revient dans les surprises", () => {
    expect(notionsPerso([Q("a")])).toEqual([{ type: "perso.a", titre: "Question inventée a ?", domaine: "perso" }]);
    // Chaque domaine passe une fois avant de revenir : sans cours, il y en a neuf avec celui-ci.
    const tirer = surprise(graine(7), tiragesPerso([Q("a"), Q("b")]));
    expect(Array.from({ length: 9 }, () => tirer().serie).filter((s) => s === "perso")).toHaveLength(1);
  });
});
