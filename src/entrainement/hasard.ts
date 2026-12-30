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

/** Un élément au hasard, avec d'autant plus de chances que son poids est grand. Les poids sont positifs. */
export function pese<T>(h: Hasard, liste: readonly T[], poids: (x: T) => number): T {
  const p = liste.map(poids);
  let reste = h() * p.reduce((a, b) => a + b, 0);
  return liste.find((_, i) => (reste -= p[i]) < 0) ?? liste[liste.length - 1];
}

export function melanger<T>(h: Hasard, liste: readonly T[]): T[] {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(h() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}
