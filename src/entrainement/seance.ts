import { lire } from "./nombres";
import type { Issue, Question, Reponse } from "./types";

/** `null` : la saisie n'est pas un nombre, on ne la compte pas comme une faute. */
export function corriger(q: Question, saisie: string | number): Issue | null {
  if (q.reponse.genre === "choix") return saisie === q.reponse.correct ? "juste" : "faux";
  // Une question ouverte ne se corrige pas ici : c'est l'élève qui dit s'il savait.
  if (q.reponse.genre === "libre") return null;
  const { valeur, ecart, pourcent } = q.reponse;
  const x = lire(pourcent ? String(saisie).replace("%", "") : String(saisie));
  if (x === null) return null;
  return Math.abs(x - valeur) <= ecart + 1e-9 * Math.max(1, Math.abs(valeur)) ? "juste" : "faux";
}

export interface Ligne { type: string; total: number; justes: number; lentes: number; mediane: number }

function mediane(l: number[]): number {
  const t = [...l].sort((a, b) => a - b), m = t.length >> 1;
  return t.length % 2 ? t[m] : (t[m - 1] + t[m]) / 2;
}

/** Part de réponses justes, une juste trop lente comptant pour moitié. */
const solidite = (l: Ligne) => (l.justes - l.lentes / 2) / l.total;

/** Par type de question : justes, justes au-delà du temps visé, temps médian. Le plus fragile d'abord. */
export function bilan(reponses: Reponse[]): Ligne[] {
  const parType = new Map<string, Reponse[]>();
  for (const r of reponses) parType.set(r.type, [...(parType.get(r.type) ?? []), r]);
  return [...parType].map(([type, rs]) => ({
    type, total: rs.length,
    justes: rs.filter((r) => r.issue === "juste").length,
    lentes: rs.filter((r) => r.issue === "juste" && r.ms > r.cible).length,
    mediane: mediane(rs.map((r) => r.ms)),
  })).sort((a, b) => solidite(a) - solidite(b) || b.total - a.total || a.type.localeCompare(b.type));
}

export interface Oubli { type: string; juste: string; rate: string }

/** Le jour à l'heure de l'appareil : 23 h 50 et 0 h 10 sont deux jours, même quand l'heure universelle dit un seul. */
const memeJour = (a: string, b: string) => new Date(a).toDateString() === new Date(b).toDateString();

/** Les types réussis un jour, puis ratés ou passés la dernière fois, un autre jour. Le plus ancien succès d'abord. */
export function oublis(reponses: Reponse[]): Oubli[] {
  const derniere = new Map<string, Reponse>(), reussite = new Map<string, string>();
  for (const r of reponses) {
    derniere.set(r.type, r);
    if (r.issue === "juste") reussite.set(r.type, r.at);
  }
  return [...derniere.values()].flatMap((r) => {
    const juste = reussite.get(r.type);
    if (r.issue === "juste" || !juste || memeJour(juste, r.at)) return [];
    return [{ type: r.type, juste, rate: r.at }];
  }).sort((a, b) => a.juste.localeCompare(b.juste));
}

/** Au-delà, les plus anciennes réponses s'effacent : le stockage du navigateur est petit. */
export const GARDEES = 5000;

export const ajouter = (avant: Reponse[], r: Reponse): Reponse[] => [...avant, r].slice(-GARDEES);
