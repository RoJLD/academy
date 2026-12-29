import { readFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { aRefaire, empreinte } from "./videos.mjs";

it("une vidéo est à refaire quand sa démo change, pas quand les fins de ligne changent", () => {
  const d = mkdtempSync(join(tmpdir(), "academy-videos-"));
  try {
    writeFileSync(join(d, "a.ts"), "un\ndeux\n");
    const registre = { demo: { filme: ["a.ts"], empreinte: empreinte(["a.ts"], d) } };
    writeFileSync(join(d, "a.ts"), "un\r\ndeux\r\n");
    expect(aRefaire(registre, d)).toEqual([]);
    writeFileSync(join(d, "a.ts"), "un\ntrois\n");
    expect(aRefaire(registre, d)).toEqual(["demo"]);
  } finally {
    rmSync(d, { recursive: true, force: true });
  }
});

it("chaque vidéo du registre nomme des fichiers qui existent", () => {
  const registre = JSON.parse(readFileSync(new URL("./videos.json", import.meta.url), "utf-8"));
  for (const [nom, v] of Object.entries(registre)) expect(empreinte(v.filme), nom).toMatch(/^[0-9a-f]{16}$/);
});
