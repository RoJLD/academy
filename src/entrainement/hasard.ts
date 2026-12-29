/** Un tirage reproductible à partir d'une graine (mulberry32) : les tests rejouent les mêmes questions. */
export type Hasard = () => number;

export function graine(n: number): Hasard {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Un entier entre a et b, bornes comprises. */
export const entier = (h: Hasard, a: number, b: number): number => a + Math.floor(h() * (b - a + 1));

export const parmi = <T,>(h: Hasard, liste: readonly T[]): T => liste[Math.floor(h() * liste.length)];

export function melanger<T>(h: Hasard, liste: readonly T[]): T[] {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(h() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}
