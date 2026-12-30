import { expect, it } from "vitest";
import { getCourse } from "./load";
import { aReprendre, enOrdre } from "./ordre";

it("on reprend la dernière leçon ouverte, ou la prochaine à faire", () => {
  const m = getCourse("probabilites")!.manifest;
  const [a, b, c, d] = enOrdre(m).map((l) => l.id);
  expect(aReprendre(m, b, [])?.id).toBe(b);
  expect(aReprendre(m, b, [b])?.id).toBe(c);
  expect(aReprendre(m, d, [d])?.id).toBe(a);
  expect(aReprendre(m, b, [a, b, c, d])).toBeNull();
  expect(aReprendre(m, "disparue", [])).toBeNull();
});
