import type { Lang, Txt } from "./types";

/** Un texte non vide existe-t-il, dans au moins une langue ? */
export function hasText(v: unknown): boolean {
  if (typeof v === "string") return v.trim().length > 0;
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    return (["fr", "en"] as const).some((k) => typeof o[k] === "string" && (o[k] as string).trim().length > 0);
  }
  return false;
}

/** Texte dans la langue demandée ; à défaut l'autre langue, signalée par `fallback`.
 *  Une chaîne simple est dans la langue `base` du cours (si connue). */
export function pick(v: Txt, lang: Lang, base?: Lang): { text: string; fallback: boolean } {
  if (typeof v === "string") return { text: v, fallback: base !== undefined && base !== lang };
  const own = v[lang];
  if (typeof own === "string" && own.trim()) return { text: own, fallback: false };
  const alt = v[lang === "fr" ? "en" : "fr"];
  return { text: typeof alt === "string" ? alt : "", fallback: true };
}

export function tx(v: Txt, lang: Lang, base?: Lang): string {
  return pick(v, lang, base).text;
}
