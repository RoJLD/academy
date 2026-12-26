import { describe, expect, it } from "vitest";
import { splitWidgets, widgetNames } from "./markdown";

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
