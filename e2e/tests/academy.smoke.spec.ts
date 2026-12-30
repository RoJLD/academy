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

test.describe("leçon Monte-Carlo", () => {
  test("la démo répond aux réglages", async ({ page }) => {
    await page.goto("/academy/quant/monte-carlo");
    const demo = page.locator('[data-scene="monte-carlo"]');
    const exact = demo.locator("dd").nth(1);
    await expect(exact).toHaveText("9,41");
    await demo.getByLabel(/Volatilité/).fill("40");
    await expect(exact).toHaveText("17,14");
    await demo.getByRole("slider", { name: /Trajectoires/ }).fill("0");
    await expect(demo.locator("svg path")).toHaveCount(10);
    const avant = await demo.locator("dd").first().textContent();
    await demo.getByRole("button", { name: "Nouveau tirage" }).click();
    await expect(demo.locator("dd").first()).not.toHaveText(avant!);
  });

  test("l'exercice s'exécute dans la page, sans contacter un autre serveur", async ({ page }) => {
    test.setTimeout(120_000);
    const ailleurs: string[] = [];
    page.on("request", (r) => { if (!/^(http:\/\/localhost:4173|data:|blob:)/.test(r.url())) ailleurs.push(r.url()); });
    await page.goto("/academy/quant/monte-carlo");
    const zone = page.getByRole("textbox", { name: "Ton code Python" });

    await page.getByRole("button", { name: "Exécuter" }).click();
    await expect(page.getByText("0 / 4 tests réussis")).toBeVisible({ timeout: 90_000 });
    await expect(page.getByText("Ta fonction ne rend rien").first()).toBeVisible();

    const lecon = readFileSync(fileURLToPath(new URL("../../content/quant/lessons/monte-carlo.fr.md", import.meta.url)), "utf-8");
    await zone.fill(/```python solution\r?\n([\s\S]*?)\r?\n```/.exec(lecon)![1]);
    await page.getByRole("button", { name: "Exécuter" }).click();
    await expect(page.getByText("4 / 4 tests réussis")).toBeVisible({ timeout: 60_000 });

    // Une boucle sans fin ne bloque ni la page ni la suite.
    await zone.fill("while True:\n    pass");
    await page.getByRole("button", { name: "Exécuter" }).click();
    await expect(page.getByText("Exécution…")).toBeVisible();
    await page.getByRole("button", { name: "Arrêter" }).click();
    await expect(page.getByText("Arrêté.")).toBeVisible();
    await zone.fill("print(1 / 0)");
    await page.getByRole("button", { name: "Exécuter" }).click();
    await expect(page.getByText("ZeroDivisionError")).toBeVisible({ timeout: 60_000 });
    expect(ailleurs).toEqual([]);
  });

  test("la vidéo ne se charge qu'au clic, et son texte se lit", async ({ page }) => {
    const demandes: string[] = [];
    page.on("request", (r) => { if (r.url().endsWith(".mp4")) demandes.push(r.url()); });
    await page.goto("/academy/quant/monte-carlo");
    const video = page.locator("video");
    await expect(video).toBeVisible();
    expect(demandes).toEqual([]);
    const affiche = await video.getAttribute("poster");
    expect((await page.request.get(affiche!)).headers()["content-type"]).toBe("image/jpeg");
    await page.getByText("Lire le texte de la vidéo").click();
    await expect(page.getByText("Avec cent fois plus de tirages, la marge d'erreur est divisée par dix.")).toBeVisible();
    // Chromium de Playwright ne lit pas le H.264 : on vérifie que lancer la lecture demande bien le fichier.
    await video.evaluate((v: HTMLVideoElement) => { v.play().catch(() => {}); });
    await expect.poll(() => demandes.length).toBeGreaterThan(0);
    const film = await page.request.get(demandes[0]);
    expect(film.headers()["content-type"]).toBe("video/mp4");
    expect((await film.body()).length).toBeGreaterThan(1_000_000);
  });

  test("Entrée garde l'indentation, Échap puis Tab sort de la zone", async ({ page }) => {
    await page.goto("/academy/quant/monte-carlo");
    const zone = page.getByRole("textbox", { name: "Ton code Python" });
    await zone.fill("");
    await zone.pressSequentially("for i in x:\nprint(i)");
    await expect(zone).toHaveValue("for i in x:\n    print(i)");
    await zone.press("Escape");
    await zone.press("Tab");
    await expect(zone).not.toBeFocused();
    await expect(zone).toHaveValue("for i in x:\n    print(i)");
  });
});

test.describe("studio Monte-Carlo", () => {
  test("s'ouvre depuis la leçon avec ses réglages, qui restent dans l'adresse", async ({ page }) => {
    await page.goto("/academy/quant/monte-carlo");
    await page.getByRole("slider", { name: /Volatilité/ }).fill("40");
    await page.getByRole("link", { name: "Ouvrir en grand, avec le code" }).click();
    await expect(page).toHaveURL(/\/academy\/studio\/monte-carlo\?volatilite=40$/);
    await expect(page.locator('[data-scene="monte-carlo"] dd').nth(1)).toHaveText("17,14");
    await page.getByRole("slider", { name: /Prix d'exercice/ }).fill("120");
    await page.reload();
    await expect(page.getByRole("slider", { name: /Prix d'exercice/ })).toHaveValue("120");
    await expect(page.getByRole("textbox", { name: "Ton code Python" })).toHaveValue(/K = 120 [\s\S]*sigma = 0\.40 /);
  });

  test("le code suit les réglages, s'exécute, puis se détache quand on le change", async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto("/academy/studio/monte-carlo?trajectoires=100000");
    const zone = page.getByRole("textbox", { name: "Ton code Python" });
    await page.getByRole("button", { name: "Exécuter" }).click();
    await expect(page.locator("pre").filter({ hasText: /Prix simulé : 9\.[234]\d ± 0\.09/ })).toBeVisible({ timeout: 90_000 });
    await zone.fill("print('à moi')");
    await page.getByRole("slider", { name: /Volatilité/ }).fill("50");
    await expect(zone).toHaveValue("print('à moi')");
    await page.getByRole("button", { name: "Reprendre les réglages de la démo" }).click();
    await expect(zone).toHaveValue(/sigma = 0\.50 /);
  });
});

test.describe("leçon et studio Black-Scholes", () => {
  test("la démo suit l'action, le temps et le choix call ou put", async ({ page }) => {
    await page.goto("/academy/quant/bs-pricing");
    const demo = page.locator('[data-scene="black-scholes"]');
    const chiffre = (nom: RegExp) => demo.locator("div").filter({ has: page.locator("dt", { hasText: nom }) }).last().locator("dd");
    await expect(chiffre(/^Prix de l'option$/)).toHaveText("9,41");
    await expect(chiffre(/^Delta/)).toHaveText("0,599");
    await demo.getByRole("slider", { name: /Temps restant/ }).fill("1");
    await expect(chiffre(/^Prix de l'option$/)).toHaveText("2,43");
    await demo.getByRole("slider", { name: /Temps restant/ }).fill("12");
    const courbe = demo.locator('[data-curve="price"]');
    const avant = await courbe.getAttribute("d");
    await demo.getByRole("button", { name: "Put" }).click();
    await expect(chiffre(/^Prix de l'option$/)).toHaveText("6,46");
    await expect(chiffre(/^Delta/)).toHaveText("-0,401");
    expect(await courbe.getAttribute("d")).not.toBe(avant);
  });

  test("le studio s'ouvre dans le même état, et son code donne le même prix", async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto("/academy/quant/bs-pricing");
    const demo = page.locator('[data-scene="black-scholes"]');
    await demo.getByRole("button", { name: "Put" }).click();
    await demo.getByRole("slider", { name: /Volatilité/ }).fill("40");
    await demo.getByRole("link", { name: "Ouvrir en grand, avec le code" }).click();
    await expect(page).toHaveURL(/\/academy\/studio\/black-scholes\?option=put&volatilite=40$/);
    await expect(page.getByRole("button", { name: "Put" })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Exécuter" }).click();
    await expect(page.locator("pre").filter({ hasText: "Prix du put : 14.18" })).toBeVisible({ timeout: 90_000 });
  });
});

test("un lien profond se recharge", async ({ page }) => {
  await page.goto("/academy/quant/monte-carlo");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Simulation Monte-Carlo (GBM)" })).toBeVisible();
});

test.describe("leçon et studio de couverture", () => {
  test("ajuster plus souvent réduit l'erreur, une action plus agitée fait perdre", async ({ page }) => {
    await page.goto("/academy/quant/hedging");
    const demo = page.locator('[data-scene="hedging"]');
    const chiffre = async (nom: string) => {
      const texte = await demo.locator("div").filter({ has: page.locator("dt", { hasText: nom }) }).last().locator("dd").textContent();
      return Number(texte!.replace(",", ".").replace(/[^\d.-]/g, ""));
    };
    await expect(demo.locator("rect")).toHaveCount(32);
    const semaine = await chiffre("Erreur de couverture");
    await demo.getByRole("button", { name: "chaque jour" }).click();
    await expect.poll(() => chiffre("Erreur de couverture")).toBeLessThan(0.6 * semaine);
    await demo.getByRole("slider", { name: /Frais/ }).fill("20");
    await expect.poll(() => chiffre("Frais payés")).toBeGreaterThan(0.5);
    await demo.getByRole("slider", { name: /Volatilité réalisée/ }).fill("30");
    await expect.poll(() => chiffre("Résultat moyen")).toBeLessThan(-2);
  });

  test("le studio s'ouvre dans le même état, et son code s'exécute", async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto("/academy/quant/hedging");
    const demo = page.locator('[data-scene="hedging"]');
    await demo.getByRole("button", { name: "chaque mois" }).click();
    await demo.getByRole("link", { name: "Ouvrir en grand, avec le code" }).click();
    await expect(page).toHaveURL(/\/academy\/studio\/couverture\?rythme=21$/);
    await expect(page.getByRole("button", { name: "chaque mois" })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Exécuter" }).click();
    await expect(page.locator("pre").filter({ hasText: /Erreur de couverture : [12]\.\d\d/ })).toBeVisible({ timeout: 90_000 });
  });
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

  test("la correction d'un quiz et les liens restent lisibles", async ({ page }) => {
    await page.goto("/academy/quant/bs-pricing");
    const lien = page.getByRole("link", { name: "← Retour au cours" });
    expect(await lien.evaluate(contraste), "lien").toBeGreaterThanOrEqual(4.5);
    await page.getByRole("button", { name: "Quiz (3)" }).click();
    for (let i = 1; i <= 3; i++) {
      await page.getByText(new RegExp(`^${i}\\. `)).locator("xpath=..").getByRole("button").first().click();
    }
    await page.getByRole("button", { name: "Valider le quiz" }).click();
    for (const marque of await page.getByRole("img", { name: /^(Bonne réponse|Ta réponse, fausse)$/ }).all()) {
      expect(await marque.evaluate(contraste), "option corrigée").toBeGreaterThanOrEqual(4.5);
    }
    await expect(page.getByRole("img", { name: "Bonne réponse" })).toHaveCount(3);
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
    await expect(page.getByTitle("Système")).toBeInViewport();
  });
}

test("« Suivante » ouvre la leçon suivante en haut de page", async ({ page }) => {
  await page.goto("/academy/hmm/lesson-1-what-is-an-hmm");
  // Le corps de la leçon arrive après son titre : avant lui, la page est trop courte pour défiler.
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("Chargement de la leçon…")).toHaveCount(0);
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
