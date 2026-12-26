/** Porte des cours publics : ce qui ne doit jamais sortir dans `content/`.
 *
 *  Appliquée par les tests seulement : ni la porte ni `_porte.json` ne sont embarqués dans une
 *  page. Chaque refus nomme le fichier, la ligne et le terme ; une exception se déclare dans
 *  `_porte.json`, jamais dans le contenu.
 */
export interface Porte {
  termes: string[];
  /** Expressions régulières refusées, en plus des règles générales ci-dessous. */
  motifs?: { quoi: string; re: string }[];
  exceptions: { fichier: string; terme: string; raison: string }[];
}

const norm = (p: string) => p.replace(/\\/g, "/").replace(/^.*?\/content\//, "content/");

// Plages de documentation (RFC 5737) + boucle locale + adresse nulle : admises.
const IP_OK = [/^192\.0\.2\.\d{1,3}$/, /^198\.51\.100\.\d{1,3}$/, /^203\.0\.113\.\d{1,3}$/,
               /^127\.0\.0\.1$/, /^0\.0\.0\.0$/];
const DOMAINES_OK = ["example.com", "example.org", "example.net"];

const REGLES: { quoi: string; re: RegExp; admis?: (v: string) => boolean }[] = [
  { quoi: "adresse IP", re: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g, admis: (v) => IP_OK.some((r) => r.test(v)) },
  { quoi: "adresse e-mail", re: /\b[\w.%+-]+@[\w.-]+\.[a-z]{2,}\b/gi, admis: (v) => DOMAINES_OK.some((d) => v.toLowerCase().endsWith(`@${d}`)) },
  { quoi: "numéro de téléphone", re: /(?:\+33[ .-]?|\b0)[1-9](?:[ .-]?\d{2}){4}\b/g },
];

export function porteRefus(textes: Record<string, string>, porte: Porte): string[] {
  const refus: string[] = [];
  const exceptions = new Set((porte.exceptions ?? []).map((e) => `${norm(e.fichier)}\u0000${e.terme.toLowerCase()}`));
  const termes = (porte.termes ?? []).map((t) => ({
    t, re: new RegExp(`(?<![\\w-])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`, "gi"),
  }));
  const motifs = (porte.motifs ?? []).map((m) => ({ quoi: m.quoi, re: new RegExp(m.re, "gu"), admis: undefined }));
  for (const [cheminBrut, texte] of Object.entries(textes)) {
    const chemin = norm(cheminBrut);
    const lignes = texte.split(/\r?\n/);
    lignes.forEach((ligne, i) => {
      const dire = (quoi: string, valeur: string) => {
        if (exceptions.has(`${chemin}\u0000${valeur.toLowerCase()}`)) return;
        refus.push(`${chemin}:${i + 1} : ${quoi} ${JSON.stringify(valeur)} — interdit dans un cours public`);
      };
      for (const { quoi, re, admis } of [...REGLES, ...motifs]) {
        for (const m of ligne.matchAll(re)) {
          const valeur = m[0].trim().replace(/^["'(`]/, "");
          if (admis && admis(valeur)) continue;
          dire(quoi, valeur);
        }
      }
      for (const { t, re } of termes) {
        for (const m of ligne.matchAll(re)) dire("terme privé", m[0] === t ? t : m[0]);
      }
    });
  }
  return refus;
}
