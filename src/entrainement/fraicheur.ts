import type { Notion } from "./series";
import type { Reponse } from "./types";

/** Ce qui reste d'une notion : la chance estimée de répondre juste maintenant.
 *
 *  La courbe est celle de FSRS, version 4 : 1 / (1 + jours / (9 × solidité)). La solidité est le nombre de jours après
 *  lequel il reste 90 % de chances. Les réglages ci-dessous sont une première estimation, à corriger en comparant la
 *  fraîcheur annoncée aux réponses des séances surprises. */
export const DEPART = 2, GAIN = 1.5, PERTE = 3, PLANCHER = 1;
/** Après une erreur : la chance de tomber juste au hasard parmi quatre options. */
export const RATEE = 0.25;

export const FRAICHE = 0.9, TIEDE = 0.7;
export type Etat = "fraiche" | "tiede" | "rafraichir";
export const etat = (f: number): Etat => (f >= FRAICHE ? "fraiche" : f >= TIEDE ? "tiede" : "rafraichir");

export interface Memoire { solidite: number; at: number; sue: boolean }

const JOUR = 86_400_000;
const memeJour = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();

/** La mémoire après une réponse de plus. */
export function apres(m: Memoire | undefined, juste: boolean, at: number): Memoire {
  if (!m) return { solidite: DEPART, at, sue: juste };
  // Une seule perte par oubli : rater dix fois de suite ne dit rien de plus que rater une fois.
  if (!juste) return { solidite: m.sue ? Math.max(PLANCHER, m.solidite / PERTE) : m.solidite, at, sue: false };
  // Répéter le même jour rafraîchit sans consolider ; attendre au moins la solidité donne tout le gain.
  const attente = Math.max(0, at - m.at) / JOUR;
  const gain = m.sue && !memeJour(m.at, at) ? 1 + GAIN * Math.min(1, attente / m.solidite) : 1;
  return { solidite: m.solidite * gain, at, sue: true };
}

/** La mémoire de chaque type de question, à partir de toutes les réponses, dans l'ordre où elles ont été données. */
export function memoires(reponses: Reponse[]): Map<string, Memoire> {
  const m = new Map<string, Memoire>();
  for (const r of reponses) m.set(r.type, apres(m.get(r.type), r.issue === "juste", Date.parse(r.at)));
  return m;
}

export const fraicheur = (m: Memoire, maintenant: number): number =>
  m.sue ? 1 / (1 + Math.max(0, maintenant - m.at) / JOUR / (9 * m.solidite)) : RATEE;

/** Le poids d'une notion dans un tirage : ce qui n'a pas été mesuré d'abord, puis ce qui s'efface. Rien n'est exclu. */
export function poids(m: Map<string, Memoire>, maintenant: number): (type: string) => number {
  return (type) => {
    const x = m.get(type);
    return x ? Math.max(0.1, 1 - fraicheur(x, maintenant)) : 1;
  };
}

export interface Domaine {
  id: string;
  /** Moyenne des notions mesurées ; `null` si aucune ne l'est. */
  fraicheur: number | null;
  mesurees: number;
  total: number;
}

/** La fraîcheur de chaque domaine : les moins frais d'abord, ceux à mesurer à la fin. */
export function domaines(notions: Notion[], m: Map<string, Memoire>, maintenant: number): Domaine[] {
  const parDomaine = new Map<string, Notion[]>();
  // Les questions des épreuves n'entrent dans le compte qu'une fois rencontrées.
  for (const n of notions) {
    if (!n.epreuve || m.has(n.type)) parDomaine.set(n.domaine, [...(parDomaine.get(n.domaine) ?? []), n]);
  }
  return [...parDomaine].map(([id, ns]) => {
    const f = ns.flatMap((n) => { const x = m.get(n.type); return x ? [fraicheur(x, maintenant)] : []; });
    return { id, mesurees: f.length, total: ns.length, fraicheur: f.length ? f.reduce((a, b) => a + b, 0) / f.length : null };
  }).sort((a, b) => (a.fraicheur ?? 2) - (b.fraicheur ?? 2) || a.id.localeCompare(b.id));
}

/** Les notions à rafraîchir, la moins fraîche d'abord. */
export const aRafraichir = (notions: Notion[], m: Map<string, Memoire>, maintenant: number): (Notion & { fraicheur: number })[] =>
  notions.flatMap((n) => {
    const x = m.get(n.type), f = x ? fraicheur(x, maintenant) : 1;
    return etat(f) === "rafraichir" ? [{ ...n, fraicheur: f }] : [];
  }).sort((a, b) => a.fraicheur - b.fraicheur || a.type.localeCompare(b.type));
