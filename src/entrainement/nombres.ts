const pgcd = (a: number, b: number): number => (b ? pgcd(b, a % b) : Math.abs(a));

/** La fraction réduite, « 1/6 », ou l'entier. */
export function fraction(n: number, d: number): string {
  const g = pgcd(n, d) || 1;
  return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`;
}

/** Écriture française : espace entre les milliers, virgule décimale, vrai signe moins. */
export function ecrire(x: number, decimales = 4): string {
  const [e, d] = String(Number(Math.abs(x).toFixed(decimales))).split(".");
  return (x < 0 ? "−" : "") + e.replace(/\B(?=(\d{3})+$)/g, " ") + (d ? `,${d}` : "");
}

const SIMPLE = /^[+-]?(\d+(\.\d*)?|\.\d+)$/;

/** Lit « 1 200 », « 0,5 », « 1/6 », « 12 % ». `null` si ce n'est pas un nombre. */
export function lire(saisie: string): number | null {
  let s = saisie.replace(/\s/g, "").replace(/[−–]/g, "-").replace(/,/g, ".");
  const pourcent = s.endsWith("%");
  if (pourcent) s = s.slice(0, -1);
  const morceaux = s.split("/");
  if (morceaux.length > 2 || !morceaux.every((m) => SIMPLE.test(m))) return null;
  const [n, d = 1] = morceaux.map(Number);
  if (d === 0) return null;
  return n / d / (pourcent ? 100 : 1);
}
