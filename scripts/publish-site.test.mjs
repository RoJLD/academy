import { expect, it } from "vitest";
import { etrangers } from "./publish-site.mjs";

it("seuls le site construit et ses quatre fichiers de racine sortent", () => {
  expect(etrangers(["index.html", "assets/a.js", "assets\\b.css", "README.md", ".nojekyll", "LICENSE.md", "NOTICE"])).toEqual([]);
  expect(etrangers(["assets/a.js.map", ".env", "sous/README.md", "sous/.cache/a.js", "data.json"]))
    .toEqual(["assets/a.js.map", ".env", "sous/README.md", "sous/.cache/a.js", "data.json"]);
});
