import { describe, expect, it } from "vitest";
import { exerciseErrors, exercises, splitWidgets, widgetNames } from "./markdown";

describe("splitWidgets", () => {
  it("découpe le markdown autour des lignes ::widget[Nom]", () => {
    const md = "Intro\n\n::widget[Trellis]\n\nSuite\n::widget[Simplex]";
    expect(splitWidgets(md)).toEqual([
      { kind: "md", text: "Intro\n" },
      { kind: "widget", name: "Trellis" },
      { kind: "md", text: "\nSuite" },
      { kind: "widget", name: "Simplex" },
    ]);
    expect(widgetNames(md)).toEqual(["Trellis", "Simplex"]);
  });
  it("une directive dans une phrase n'est pas un widget", () => {
    expect(widgetNames("voir ::widget[X] ici")).toEqual([]);
  });
  it("accepte les fins de ligne CRLF", () => {
    expect(widgetNames("a\r\n::widget[X]\r\nb")).toEqual(["X"]);
  });
});

describe("exercices", () => {
  const bloc = (nom: string, code: string) => "```python " + nom + "\n" + code + "\n```\n";
  const complet = bloc("exercice", "a = 1") + "\n" + bloc("tests", "::widget[X]") + bloc("solution", "a = 2");

  it("trois blocs qui se suivent font un exercice, à sa place dans la leçon", () => {
    expect(splitWidgets("Avant\n" + complet + "Après")).toEqual([
      { kind: "md", text: "Avant" },
      { kind: "exercise", starter: "a = 1", tests: "::widget[X]", solution: "a = 2" },
      { kind: "md", text: "Après" },
    ]);
    expect(exerciseErrors(complet + complet)).toEqual([]);
    expect(exercises(complet + complet)).toHaveLength(2);
  });
  it("un bloc python ordinaire reste du texte", () => {
    const md = "```python\nx = 1\n```";
    expect(splitWidgets(md)).toEqual([{ kind: "md", text: md }]);
  });
  it("dit ce qui manque, est mal placé, vide ou jamais fermé", () => {
    expect(exerciseErrors(bloc("exercice", "a"))[0]).toContain("sans bloc « python tests »");
    expect(exerciseErrors(bloc("exercice", "a") + "texte\n" + bloc("tests", "t") + bloc("solution", "s"))[0]).toContain("sans bloc « python tests »");
    expect(exerciseErrors(bloc("exercice", "a") + bloc("tests", "t"))[0]).toContain("sans bloc « python solution »");
    expect(exerciseErrors(bloc("solution", "s"))[0]).toContain("hors d'un exercice");
    expect(exerciseErrors(bloc("exercice", " ") + bloc("tests", "t") + bloc("solution", "s"))[0]).toContain("vide");
    expect(exerciseErrors("```python exercice\na")[0]).toContain("jamais fermé");
  });
});
