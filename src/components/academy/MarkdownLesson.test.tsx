import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MarkdownLesson } from "./MarkdownLesson";

const Demo = () => <div data-widget="demo">démo</div>;

describe("MarkdownLesson", () => {
  it("rend le markdown et insère le widget à sa ligne", () => {
    const html = renderToStaticMarkup(<MarkdownLesson source={"Avant **gras**\n::widget[Demo]\nAprès"} widgets={{ Demo }} />);
    expect(html).toContain("<strong>gras</strong>");
    expect(html.indexOf("Avant")).toBeLessThan(html.indexOf('data-widget="demo"'));
    expect(html.indexOf('data-widget="demo"')).toBeLessThan(html.indexOf("Après"));
  });
  it("n'interprète pas le HTML brut", () => {
    const html = renderToStaticMarkup(
      <MarkdownLesson source={'<script>alert(1)</script>\n\n<img src=x onerror="alert(1)">'} widgets={{}} />,
    );
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<img");
  });
  it("neutralise un lien javascript:", () => {
    const html = renderToStaticMarkup(<MarkdownLesson source={"[x](javascript:alert(1))"} widgets={{}} />);
    expect(html).not.toContain("javascript:");
  });
});
