import type { Lang } from "./content/types";

/** Ce que la personne accepte qu'on fasse de son avis. Sans choix de sa part, il n'est pas cité. */
export type Citation = "non" | "anonyme" | "prenom";
export interface Avis { bloque: string; utile: string; manque: string; citation: Citation }

export const AVIS_VIDE: Avis = { bloque: "", utile: "", manque: "", citation: "non" };

export const QUESTIONS_AVIS: Record<"bloque" | "utile" | "manque", Record<Lang, string>> = {
  bloque: { fr: "Où as-tu bloqué, ou décroché ?", en: "Where did you get stuck, or lose interest?" },
  utile: { fr: "Qu'est-ce qui t'a servi ?", en: "What was useful to you?" },
  manque: { fr: "Que faudrait-il pour que tu reviennes ?", en: "What would make you come back?" },
};

export const CITATIONS: Record<Citation, Record<Lang, string>> = {
  non: { fr: "Non, garde-le pour toi", en: "No, keep it to yourself" },
  anonyme: { fr: "Oui, sans mon nom", en: "Yes, without my name" },
  prenom: { fr: "Oui, avec mon prénom", en: "Yes, with my first name" },
};

export const CITER = { fr: "Mon avis peut-il être cité ?", en: "May my feedback be quoted?" } as const;

export const estVide = (a: Avis) => !(a.bloque.trim() || a.utile.trim() || a.manque.trim());

/** Le message à envoyer : seulement ce que la personne a écrit et choisi, rien de sa progression. */
export function texteAvis(a: Avis, lang: Lang): string {
  const reponses = (["bloque", "utile", "manque"] as const).filter((q) => a[q].trim())
    .map((q) => `${QUESTIONS_AVIS[q][lang]}\n${a[q].trim()}`);
  return [lang === "fr" ? "Mon avis sur Academy" : "My feedback on Academy", ...reponses, `${CITER[lang]}\n${CITATIONS[a.citation][lang]}`].join("\n\n");
}
