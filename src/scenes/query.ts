/** Les réglages d'une scène dans l'adresse de son studio : un lien ouvre la scène dans l'état où on l'a laissée. */

/** Nom dans l'adresse et bornes : celles du curseur. */
export interface Range { name: string; min: number; max: number; step: number }

/** Une valeur absente, illisible, hors bornes ou entre deux crans rend le réglage de départ. */
export function readRange(query: URLSearchParams, { name, min, max, step }: Range, start: number): number {
  const text = query.get(name);
  const v = Number(text);
  return text?.trim() && v >= min && v <= max && (v - min) % step === 0 ? v : start;
}

/** Seuls les réglages qui diffèrent du départ sont écrits. */
export function writeQuery(pairs: [name: string, value: number | string, start: number | string][]): string {
  const query = new URLSearchParams();
  for (const [name, value, start] of pairs) if (value !== start) query.set(name, String(value));
  return query.toString();
}
