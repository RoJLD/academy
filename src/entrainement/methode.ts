import { etat, fraicheur, memoires } from "./fraicheur";
import { melanger, type Hasard } from "./hasard";
import type { Notion, Tirage } from "./series";
import type { Methode, Question, Reponse } from "./types";

/** Au-delà, en jours de solidité, une notion a été réussie au moins deux jours assez éloignés : elle peut être mélangée. */
export const SOLIDE = 5;

export type Raison = "jamais-reussie" | "ratee-deux-fois" | "fragile" | "solide";
export interface Conseil { methode: Methode; raison: Raison }

/** La méthode conseillée pour une notion, d'après ce qu'on y a répondu et rien d'autre.
 *
 *  Un exemple corrigé tant qu'on ne sait pas faire, des questions pour retenir ce qui est fragile, un mélange avec
 *  d'autres notions quand c'est solide. Les seuils sont une première estimation. */
export function conseil(reponses: Reponse[], type: string, maintenant: number): Conseil {
  const siennes = reponses.filter((r) => r.type === type);
  if (!siennes.some((r) => r.issue === "juste")) return { methode: "exemple", raison: "jamais-reussie" };
  if (siennes.length > 1 && siennes.slice(-2).every((r) => r.issue !== "juste")) return { methode: "exemple", raison: "ratee-deux-fois" };
  const m = memoires(siennes).get(type)!;
  return m.sue && m.solidite >= SOLIDE && etat(fraicheur(m, maintenant)) !== "rafraichir"
    ? { methode: "melange", raison: "solide" } : { methode: "questions", raison: "fragile" };
}

export interface Programme { exemple?: Question; questions: Question[] }

/** Nombre de questions à répondre, au plus : une petite banque en donne moins. */
export const LONGUEUR: Record<Methode, number> = { exemple: 3, questions: 5, melange: 6 };

const cle = (q: Question) => `${q.enonce}\n${q.code ?? ""}`;

/** `n` questions différentes au plus, sans celles de `vues`, qui est complété. */
function distinctes(h: Hasard, tirages: Tirage[], n: number, vues: Set<string>): Question[] {
  const prises: Question[] = [];
  // Un modèle se tire sans fin, une question de quiz une seule fois : quelques tours suffisent aux deux.
  for (let tour = 0; tour < 10 && prises.length < n; tour++) {
    for (const t of melanger(h, tirages)) {
      const q = t(h);
      if (prises.length === n || vues.has(cle(q))) continue;
      vues.add(cle(q));
      prises.push(q);
    }
  }
  return prises;
}

/** Les notions à mêler à celle-ci : déjà réussies et du même domaine, sinon réussies ailleurs, sinon du même domaine. */
function voisines(notion: Notion, toutes: Notion[], reponses: Reponse[]): Notion[] {
  const reussies = new Set(reponses.filter((r) => r.issue === "juste").map((r) => r.type));
  const autres = toutes.filter((n) => n.type !== notion.type && !n.epreuve);
  const proches = autres.filter((n) => n.domaine === notion.domaine);
  return [proches.filter((n) => reussies.has(n.type)), autres.filter((n) => reussies.has(n.type)), proches].find((l) => l.length) ?? [];
}

/** Les questions d'une séance sur une notion, selon la méthode. `exempleDabord` : un exemple corrigé ouvre chaque méthode. */
export function programme(
  h: Hasard, methode: Methode, notion: Notion, toutes: Notion[], tirages: Map<string, Tirage[]>, reponses: Reponse[], exempleDabord = false,
): Programme {
  const de = (n: Notion) => tirages.get(n.type) ?? [], vues = new Set<string>(), n = LONGUEUR[methode];
  const [exemple] = methode === "exemple" || exempleDabord ? distinctes(h, de(notion), 1, vues) : [];
  if (methode !== "melange") return { exemple, questions: distinctes(h, de(notion), n, vues) };
  const siennes = distinctes(h, de(notion), n / 2, vues);
  // Une question par voisine d'abord, pour varier autant que possible.
  const autres: Question[] = [];
  const l = melanger(h, voisines(notion, toutes, reponses));
  for (let i = 0; i < 10 * l.length && autres.length < siennes.length; i++) autres.push(...distinctes(h, de(l[i % l.length]), 1, vues));
  return { exemple, questions: siennes.flatMap((q, i) => (autres[i] ? [q, autres[i]] : [q])) };
}
