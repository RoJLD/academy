/** Une page HTML par cours et par leçon, avec son titre et son résumé.
 *
 * Le site est une seule page : sans ces fichiers, GitHub Pages répond « introuvable » (404) à toute adresse autre
 * que l'accueil, et un moteur de recherche n'en retient rien. Chaque page est index.html avec un autre en-tête.
 * `quant.html` est servi à l'adresse `/academy/quant`, sans redirection. Seul `content/`, public, est lu.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export const SITE = "https://robin-denis.com/academy/";

const fr = (t) => (typeof t === "string" ? t : t?.fr || t?.en || "");
const html = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const FIXES = [
  { chemin: "", titre: "Academy", description: "Cours interactifs en libre accès : finance quantitative, probabilités, statistiques, calcul mental, C++ et IA en entreprise, avec cartes de révision et quiz notés." },
  { chemin: "entrainement", titre: "Entraînement chronométré · Academy", description: "Calcul mental, probabilités, Python et SQL contre la montre, comme dans un test d'entretien quant." },
  { chemin: "besoins", titre: "Mes besoins · Academy", description: "Adapter le site à sa façon d'apprendre : sans chronomètre, un exemple d'abord, texte plus grand et aéré." },
  { chemin: "essai", titre: "Essayer et donner son avis · Academy", description: "Un quart d'heure pour découvrir Academy : deux minutes d'entraînement, une leçon et son quiz, puis un avis à envoyer soi-même." },
  { chemin: "studio/black-scholes", titre: "Studio Black-Scholes · Academy", description: "Le prix d'un call et ses sensibilités avec Black-Scholes : régler les paramètres et lire le même calcul en Python." },
  { chemin: "studio/couverture", titre: "Studio de couverture · Academy", description: "Couvrir un call vendu, chaque jour, chaque semaine ou jamais : l'erreur qui reste, les frais, et le même calcul en Python." },
  { chemin: "studio/monte-carlo", titre: "Studio Monte-Carlo · Academy", description: "Simuler le prix d'un call par Monte-Carlo, régler les paramètres et lire le même calcul en Python." },
];

/** Chaque adresse du site : les pages fixes, puis chaque cours et ses leçons publiées. */
export function pages(content) {
  const cours = readdirSync(content).sort().filter((d) => existsSync(join(content, d, "course.json")))
    .map((d) => JSON.parse(readFileSync(join(content, d, "course.json"), "utf-8")));
  return [...FIXES, ...cours.flatMap((c) => [
    { chemin: c.id, titre: `${fr(c.title)} · Academy`, description: fr(c.description) },
    ...c.lessons.filter((l) => l.status === "published")
      .map((l) => ({ chemin: `${c.id}/${l.id}`, titre: `${fr(l.title)} · Academy`, description: fr(l.summary) })),
  ])];
}

/** index.html avec le titre et le résumé d'une page. */
export function habiller(index, { chemin, titre, description }) {
  const t = html(titre), d = html(description), url = html(SITE + chemin);
  const tete = `<title>${t}</title>
    <meta name="description" content="${d}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${t}" />
    <meta property="og:description" content="${d}" />
    <meta property="og:url" content="${url}" />`;
  if (!/<title>[^<]*<\/title>/.test(index)) throw new Error("index.html : balise <title> absente");
  return index.replace(/<title>[^<]*<\/title>/, () => tete);
}

export const plan = (liste) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${liste.map((p) => `  <url><loc>${html(SITE + p.chemin)}</loc></url>`).join("\n")}
</urlset>
`;

/** Écrit les pages et sitemap.xml dans le site construit. */
export function ecrirePages(dist, content) {
  const index = readFileSync(join(dist, "index.html"), "utf-8"), liste = pages(content);
  for (const p of liste) {
    const f = join(dist, `${p.chemin || "index"}.html`);
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, habiller(index, p));
  }
  writeFileSync(join(dist, "sitemap.xml"), plan(liste));
}
