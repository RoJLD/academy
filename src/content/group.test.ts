import { describe, expect, it } from "vitest";
import { groupByCollection } from "./group";
import type { CoursePack } from "./types";

const cours = (id: string, collection?: string) => ({ dir: id, manifest: { id, collection } }) as unknown as CoursePack;
const col = (id: string) => ({ id, title: id, description: id });

describe("groupByCollection", () => {
  it("suit l'ordre du catalogue et tait les collections vides", () => {
    const g = groupByCollection([cours("a", "y"), cours("b", "x"), cours("c", "y")], [col("x"), col("vide"), col("y")]);
    expect(g.map((x) => [x.collection?.id, x.courses.map((c) => c.dir)])).toEqual([["x", ["b"]], ["y", ["a", "c"]]]);
  });
  it("garde un cours sans collection ou à collection inconnue dans le dernier groupe", () => {
    const g = groupByCollection([cours("a"), cours("b", "zzz"), cours("c", "x")], [col("x")]);
    expect(g[g.length - 1]).toMatchObject({ collection: null });
    expect(g[g.length - 1].courses.map((c) => c.dir)).toEqual(["a", "b"]);
  });
});
