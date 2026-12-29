import { expect, it } from "vitest";
import { etrangers } from "./publish-site.mjs";

it("seuls le site construit et ses quatre fichiers de racine sortent", () => {
  expect(etrangers(["index.html", "assets/a.js", "assets\\b.css", "README.md", ".nojekyll", "LICENSE.md", "NOTICE"])).toEqual([]);
  expect(etrangers(["assets/a.js.map", ".env", "sous/README.md", "sous/.cache/a.js", "data.json"]))
    .toEqual(["assets/a.js.map", ".env", "sous/README.md", "sous/.cache/a.js", "data.json"]);
});

it("le Python des exercices sort, et lui seul parmi les .mjs, .wasm, .zip et .json", () => {
  expect(etrangers(["pyodide-314.0.8/pyodide.mjs", "pyodide-314.0.8\\pyodide.asm.wasm", "pyodide-314.0.8/python_stdlib.zip"])).toEqual([]);
  const refuses = ["pyodide-314.0.8/notes.json", "pyodide-314.0.8/x/pyodide.mjs", "a/pyodide-314.0.8/pyodide.mjs", "pyodide.mjs", "assets/python_stdlib.zip"];
  expect(etrangers(refuses)).toEqual(refuses);
});
