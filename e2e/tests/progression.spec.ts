import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";

test("la progression s'emporte dans un fichier et se reprend dans un autre navigateur", async ({ page, browser }) => {
  await page.goto("/academy/probabilites/bayes");
  await page.getByRole("button", { name: "Marquer comme terminée" }).click();
  await page.goto("/academy/");
  const attente = page.waitForEvent("download");
  await page.getByRole("button", { name: "Sauvegarder", exact: true }).click();
  const fichier = await (await attente).path();

  const autre = await (await browser.newContext({ baseURL: "http://localhost:4173" })).newPage();
  await autre.goto("/academy/cpp/classes");
  await autre.getByRole("button", { name: "Marquer comme terminée" }).click();
  await autre.goto("/academy/");
  const champ = autre.locator('input[type="file"]');
  await champ.setInputFiles({ name: "photo.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(autre.getByText("Ce fichier n'est pas une sauvegarde d'Academy.", { exact: false })).toBeVisible();
  await champ.setInputFiles(fichier);
  await expect(autre.getByText("Tu as maintenant 2 leçons terminées et 0 réponse d'entraînement.", { exact: false })).toBeVisible();
  await autre.reload();
  await expect(autre.getByRole("link", { name: /Probabilités pour les entretiens.*Terminées\s*:\s*1\/4/ })).toBeVisible();
  await expect(autre.getByRole("link", { name: /C\+\+ pour quant développeur.*Terminées\s*:\s*1\/7/ })).toBeVisible();
});

test("l'accueil propose de reprendre la dernière leçon, puis la suivante", async ({ page }) => {
  await page.goto("/academy/");
  const reprendre = page.getByRole("link", { name: /^Reprendre/ });
  await expect(reprendre).toHaveCount(0);
  await page.goto("/academy/quant/bs-pricing");
  await expect(page).toHaveTitle("Pricing Black-Scholes · Academy");
  await page.getByRole("link", { name: "Academy", exact: true }).click();
  await expect(page).toHaveTitle("Academy");
  await expect(reprendre).toContainText("Pricing Black-Scholes");
  await reprendre.click();
  await page.getByRole("button", { name: "Marquer comme terminée" }).click();
  await page.getByRole("link", { name: "Academy", exact: true }).click();
  await expect(reprendre).toContainText("Simulation Monte-Carlo");
});

test("les options d'un quiz changent de place à chaque essai, et la correction ne tient pas qu'à la couleur", async ({ page }) => {
  // Un hasard fixé : les ordres comparés sont toujours les mêmes.
  await page.addInitScript(() => { let a = 7; Math.random = () => (a = (a * 16807) % 2147483647) / 2147483647; });
  const quiz = JSON.parse(readFileSync(fileURLToPath(new URL("../../content/probabilites/quiz/bayes.json", import.meta.url)), "utf-8"));
  await page.goto("/academy/probabilites/bayes");
  await page.getByRole("button", { name: /^Quiz \(/ }).click();
  const bloc = (i: number) => page.getByText(`${i + 1}. ${quiz.questions[i].prompt}`, { exact: true }).locator("xpath=..");
  const ordres = async () => (await Promise.all(quiz.questions.map((_: unknown, i: number) => bloc(i).getByRole("button").allTextContents()))).flat();
  const premier = await ordres();
  expect([...premier].sort()).toEqual(quiz.questions.flatMap((q: { options: string[] }) => q.options).sort());
  for (const [i, q] of quiz.questions.entries()) {
    const choisi = i === 0 ? q.options[(q.correct + 1) % q.options.length] : q.options[q.correct];
    await bloc(i).getByRole("button", { name: choisi, exact: true }).click();
  }
  await page.getByRole("button", { name: "Valider le quiz" }).click();
  const n = quiz.questions.length;
  await expect(page.getByText(`Score : ${n - 1} / ${n}`)).toBeVisible();
  await expect(page.getByRole("img", { name: "Ta réponse, fausse" })).toHaveCount(1);
  await expect(page.getByRole("img", { name: "Bonne réponse" })).toHaveCount(n);
  await page.getByRole("button", { name: "Recommencer" }).click();
  expect(await ordres()).not.toEqual(premier);
});

test("un navigateur qui refuse le stockage affiche quand même le site", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new DOMException("refusé", "SecurityError"); } }));
  await page.goto("/academy/probabilites/bayes");
  await page.getByRole("button", { name: "Marquer comme terminée" }).click();
  await expect(page.getByRole("button", { name: "✓ Terminée" })).toBeVisible();
});

test("une leçon dont le fichier a disparu du site le dit, et le reste marche", async ({ page }) => {
  await page.route("**/assets/lesson-4-viterbi*.js", (r) => r.fulfill({ status: 404, body: "" }));
  await page.goto("/academy/hmm/lesson-4-viterbi");
  await expect(page.getByRole("alert")).toContainText("Cette page n'a pas pu s'afficher");
  await expect(page.getByRole("button", { name: "Recharger" })).toBeVisible();
  await page.getByRole("link", { name: "Probabilités pour les entretiens" }).click();
  await expect(page.getByRole("heading", { name: "Bayes sans se tromper" })).toBeVisible();
});

test("chaque adresse a son titre et son résumé dans le fichier servi, avant tout script", async ({ page }) => {
  const bayes = await (await page.request.get("/academy/probabilites/bayes")).text();
  expect(bayes).toContain("<title>Bayes sans se tromper · Academy</title>");
  expect(bayes).toContain('<link rel="canonical" href="https://robin-denis.com/academy/probabilites/bayes" />');
  expect(await (await page.request.get("/academy/probabilites")).text()).toContain("<title>Probabilités pour les entretiens · Academy</title>");
});
