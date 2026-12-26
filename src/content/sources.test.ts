import { describe, expect, it } from "vitest";
import { SOURCES as PUBLIC_SOURCES } from "./sources.public";
import { SOURCES as PRIVATE_SOURCES } from "./sources.private";

describe("les deux jeux de sources", () => {
  it("le public ne cite aucun chemin de la racine privée", () => {
    const chemins = Object.keys({ ...PUBLIC_SOURCES.manifests, ...PUBLIC_SOURCES.bodies,
                                  ...PUBLIC_SOURCES.quizzes, ...PUBLIC_SOURCES.catalogue });
    expect(chemins.filter((p) => p.replace(/\\/g, "/").includes("/content-private/"))).toEqual([]);
  });
  it.skipIf(PRIVATE_SOURCES.canary === null)("le privé voit les deux racines", () => {
    const chemins = Object.keys({ ...PRIVATE_SOURCES.manifests, ...PRIVATE_SOURCES.catalogue })
      .map((p) => p.replace(/\\/g, "/"));
    expect(chemins.some((p) => p.includes("/content/"))).toBe(true);
    expect(chemins.some((p) => p.includes("/content-private/"))).toBe(true);
  });
  it.skipIf(PRIVATE_SOURCES.canary === null)("le canari ne vient qu'avec le privé", () => {
    expect(PUBLIC_SOURCES.canary).toBeNull();
    expect(PRIVATE_SOURCES.canary).toMatch(/^[0-9a-f]{32}$/);
  });
});
