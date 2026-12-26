import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";

type T = string | { fr?: string; en?: string };
const fr = (t: T) => (typeof t === "string" ? t : t.fr ?? t.en ?? "");
const quant = (f: string) =>
  JSON.parse(readFileSync(fileURLToPath(new URL(`../../content/quant/${f}`, import.meta.url)), "utf-8"));

test.beforeEach(async ({ page }) => {
  await page.goto("/academy/");
  await page.evaluate(() => localStorage.clear());
});

test("l'accueil liste les cours HMM et Quant", async ({ page }) => {
  await page.goto("/academy/");
  await expect(page.getByRole("heading", { name: "Modèles de Markov cachés" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Finance quantitative" })).toBeVisible();
});

test("une leçon HMM (composant) s'ouvre et signale qu'elle est en anglais", async ({ page }) => {
  await page.goto("/academy/hmm");
  await page.getByRole("link", { name: /Markov chains/i }).click();
  await expect(page).toHaveURL(/\/academy\/hmm\/lesson-2-markov-chains$/);
  await expect(page.getByRole("heading", { level: 1, name: /Markov chains/i })).toBeVisible();
  await expect(page.getByText("Contenu disponible en anglais seulement.")).toBeVisible();
});

test("une leçon Quant passe du français à l'anglais", async ({ page }) => {
  await page.goto("/academy/quant/bs-pricing");
  await expect(page.getByRole("heading", { level: 1, name: "Pricing Black-Scholes" })).toBeVisible();
  await page.getByRole("button", { name: "EN", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Black-Scholes Pricing" })).toBeVisible();
  await expect(page.getByRole("link", { name: "See the demo" })).toHaveAttribute("href", "https://robin-denis.com/demos/#bs");
});

test("la leçon HMM 16 affiche sa courbe et mène à la leçon 15", async ({ page }) => {
  await page.goto("/academy/hmm/lesson-16-model-validity");
  await expect(page.getByRole("img", { name: "EM log-likelihood by iteration" })).toBeVisible();
  await page.getByRole("link", { name: "Lesson 15", exact: true }).first().click();
  await expect(page).toHaveURL(/\/academy\/hmm\/lesson-15-choosing-emission$/);
  await expect(page.getByRole("heading", { level: 1, name: "Choosing the emission distribution" })).toBeVisible();
});

test("un quiz répondu juste donne 3 / 3", async ({ page }) => {
  const quiz = quant("quiz/bs-pricing.json");
  await page.goto("/academy/quant/bs-pricing");
  await page.getByRole("button", { name: "Quiz (3)" }).click();
  for (const [i, q] of quiz.questions.entries()) {
    // Le bloc de la question i : le parent de son énoncé numéroté.
    const bloc = page.getByText(`${i + 1}. ${fr(q.prompt)}`, { exact: true }).locator("xpath=..");
    await bloc.getByRole("button", { name: fr(q.options[q.correct]), exact: true }).click();
  }
  await page.getByRole("button", { name: "Valider le quiz" }).click();
  await expect(page.getByText("Score : 3 / 3")).toBeVisible();
});

test("une flashcard se retourne et compte comme vue", async ({ page }) => {
  const quiz = quant("quiz/bs-pricing.json");
  await page.goto("/academy/quant/bs-pricing");
  await expect(page.getByRole("button", { name: "Flashcards · 0/3 vues" })).toBeVisible();
  await page.getByRole("button", { name: /Cliquer pour révéler/ }).click();
  await expect(page.getByText(fr(quiz.flashcards[0].back))).toBeVisible();
  await expect(page.getByRole("button", { name: "Flashcards · 1/3 vues" })).toBeVisible();
});

test("la progression d'un cours ne déborde pas sur l'autre", async ({ page }) => {
  await page.goto("/academy/hmm/lesson-1-what-is-an-hmm");
  await page.getByRole("button", { name: "Marquer comme terminée" }).click();
  await expect(page.getByRole("button", { name: "✓ Terminée" })).toBeVisible();
  await page.goto("/academy/hmm");
  await expect(page.getByText(/Terminées\s*:\s*1\s*\//)).toBeVisible();
  await page.goto("/academy/quant");
  await expect(page.getByText(/Terminées\s*:\s*0\s*\//)).toBeVisible();
});

test("passer à la leçon suivante repart d'un bloc d'évaluation vierge", async ({ page }) => {
  await page.goto("/academy/quant/bs-pricing");
  await page.getByRole("button", { name: "Quiz (3)" }).click();
  await expect(page.getByRole("button", { name: "Valider le quiz" })).toBeVisible();
  // Le lien « suivante » est en bas de page : l'apprenant doit arriver en haut de la leçon suivante.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.getByRole("link", { name: /Simulation Monte-Carlo/ }).click();
  await expect(page).toHaveURL(/\/academy\/quant\/monte-carlo$/);
  await expect(page.getByRole("heading", { level: 1, name: "Simulation Monte-Carlo (GBM)" })).toBeInViewport();
  await expect(page.getByRole("button", { name: /Cliquer pour révéler/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Valider le quiz" })).toHaveCount(0);
});

test("un lien profond se recharge", async ({ page }) => {
  await page.goto("/academy/quant/monte-carlo");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Simulation Monte-Carlo (GBM)" })).toBeVisible();
});

test("le bouton du studio HMM reste caché", async ({ page }) => {
  // lesson-2 porte un presetTopologyYaml ; sans studioUrl, le lien ne doit pas s'afficher.
  await page.goto("/academy/hmm/lesson-2-markov-chains");
  await expect(page.getByRole("link", { name: /Open in HMM Studio/i })).toHaveCount(0);
});

test.describe("mode sombre (OS sombre, thème système)", () => {
  test.use({ colorScheme: "dark" });

  /** Contraste WCAG entre la couleur du texte et le fond effectif (premier ancêtre au fond opaque). */
  const contraste = (el: Element): number => {
    const rgba = (s: string) => (s.match(/[\d.]+/g) ?? []).map(Number);
    const lum = ([r, g, b]: number[]) => {
      const [R, G, B] = [r, g, b].map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
      return 0.2126 * R + 0.7152 * G + 0.0722 * B;
    };
    let bg = [255, 255, 255];
    for (let n: Element | null = el; n; n = n.parentElement) {
      const c = rgba(getComputedStyle(n).backgroundColor);
      if (c.length >= 3 && (c.length === 3 || c[3] > 0)) { bg = c; break; }
    }
    const fg = rgba(getComputedStyle(el).color);
    const [a, b] = [lum(fg), lum(bg)];
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };

  test("le texte d'une leçon Quant reste lisible", async ({ page }) => {
    await page.goto("/academy/quant/bs-pricing");
    await expect(page.locator("html")).toHaveClass(/dark/);
    const corps = page.locator(".lesson-content p").first();
    const recto = page.getByRole("button", { name: /Cliquer pour révéler/ }).locator("span").first();
    expect(await corps.evaluate(contraste), "corps markdown").toBeGreaterThanOrEqual(4.5);
    expect(await recto.evaluate(contraste), "recto de flashcard").toBeGreaterThanOrEqual(4.5);
    await page.getByRole("button", { name: "Quiz (3)" }).click();
    const enonce = page.getByText(/^1\. /).first();
    expect(await enonce.evaluate(contraste), "énoncé du quiz").toBeGreaterThanOrEqual(4.5);
  });

  // Le thème doit être posé AVANT le premier rendu, sans attendre React : sinon un OS sombre voit
  // d'abord le thème clair, puis une transition de couleurs pendant laquelle les titres des cartes
  // sont illisibles (contraste 1,65 mesuré, 9 échecs sur 25 du test suivant, 2026-10-14). Le script
  // de l'app est bloqué : seul le script en ligne d'index.html peut poser la classe.
  test("le thème sombre est posé avant que l'app ne démarre", async ({ page }) => {
    await page.route("**/academy/assets/*.js", (r) => r.abort());
    await page.goto("/academy/quant");
    await expect(page.locator("html")).toHaveClass(/dark/);
  });

  test("un choix « clair » enregistré l'emporte sur l'OS sombre dès le premier rendu", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("hmm-studio-theme", "light"));
    await page.route("**/academy/assets/*.js", (r) => r.abort());
    await page.goto("/academy/quant");
    await expect(page.locator("html")).not.toHaveClass(/dark/);
  });

  test("le titre d'une carte de leçon reste lisible", async ({ page }) => {
    await page.goto("/academy/quant");
    const titre = page.locator("h3").filter({ hasText: "Pricing Black-Scholes" }).first();
    expect(await titre.evaluate(contraste), "titre de carte").toBeGreaterThanOrEqual(4.5);
  });
});

test("404.html est une copie exacte d'index.html (repli GitHub Pages pour les liens profonds)", () => {
  // `vite preview` répond index.html à toute adresse : seul le contenu de dist/ prouve le repli.
  const dist = (f: string) => readFileSync(fileURLToPath(new URL(`../../dist/${f}`, import.meta.url)));
  expect(dist("404.html").equals(dist("index.html"))).toBe(true);
});

test("le build porte son README et .nojekyll (dépôt RoJLD/academy)", () => {
  const dist = (f: string) => fileURLToPath(new URL(`../../dist/${f}`, import.meta.url));
  expect(readFileSync(dist("README.md"), "utf-8")).toContain("RoJLD/academy");
  expect(existsSync(dist(".nojekyll"))).toBe(true);
});

/** Les réglages de la barre latérale (langue, thème) sont ancrés en bas d'un `flex-col`. Sans
 *  hauteur d'écran ni `sticky`, la barre s'étire sur toute la hauteur du DOCUMENT : sur un cours
 *  long, ses réglages partent sous le pli. Mesuré en ligne le 2026-10-15 :
 *  le cours `hmm` (14 leçons, 1 846 px) plaçait le sélecteur de langue à y = 1 746, tandis que
 *  `quant` (4 leçons, 800 px) le gardait visible — d'où l'impression de deux gabarits différents.
 *  Les boutons de thème ne portent qu'une icône : on les cible par leur `title`. */
for (const [cours, titre] of [["hmm", "long"], ["quant", "court"]] as const) {
  test(`les réglages de la barre latérale restent visibles sans défiler (cours ${titre})`, async ({ page }) => {
    await page.goto(`/academy/${cours}`);
    const hauteurPage = await page.evaluate(() => document.documentElement.scrollHeight);
    const hauteurVue = await page.evaluate(() => window.innerHeight);
    if (cours === "hmm") expect(hauteurPage, "le cours hmm doit dépasser l'écran, sinon le test ne prouve rien").toBeGreaterThan(hauteurVue);
    await expect(page.getByRole("button", { name: "FR", exact: true })).toBeInViewport();
    await expect(page.getByRole("button", { name: "EN", exact: true })).toBeInViewport();
    await expect(page.getByTitle("System")).toBeInViewport();
  });
}

test("« Suivante » ouvre la leçon suivante en haut de page", async ({ page }) => {
  await page.goto("/academy/hmm/lesson-1-what-is-an-hmm");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
  await page.getByRole("link", { name: /Markov chains.* →$/i }).click();
  const h1 = page.getByRole("heading", { level: 1, name: /Markov chains/i });
  await expect(h1).toBeVisible();
  await expect(h1).toBeInViewport();
});

test("l'accueil range les cours par catégorie", async ({ page }) => {
  await page.goto("/academy/");
  const collections = JSON.parse(
    readFileSync(fileURLToPath(new URL("../../content/_collections.json", import.meta.url)), "utf-8"),
  );
  for (const c of collections.collections ?? collections) {
    await expect(page.getByRole("heading", { name: fr(c.title), exact: true }).first()).toBeVisible();
  }
});

test("le build public ne montre ni cours privé ni bandeau privé", async ({ page }) => {
  await page.goto("/academy/");
  await expect(page.getByRole("heading", { name: "Modèles de Markov cachés" })).toBeVisible();
  await expect(page.getByTestId("banniere-privee")).toHaveCount(0);
  await page.goto("/academy/couverture-options");
  await expect(page.getByText("Couverture par options")).toHaveCount(0);
});
