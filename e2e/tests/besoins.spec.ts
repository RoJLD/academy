import { expect, test, type Page } from "@playwright/test";

/** Coche un besoin depuis le menu, puis va à l'entraînement. */
async function cocher(page: Page, besoin: string) {
  await page.goto("/academy/");
  await page.getByRole("link", { name: "Mes besoins" }).click();
  await expect(page).toHaveURL(/\/academy\/besoins$/);
  await page.getByRole("checkbox", { name: besoin }).check();
  await page.reload();
  await expect(page.getByRole("checkbox", { name: besoin })).toBeChecked();
  await page.getByRole("link", { name: "Aller à l'entraînement" }).click();
}

test("sans chronomètre : un nombre de questions, aucun temps montré, sauf à l'épreuve", async ({ page }) => {
  await cocher(page, "Pas de chronomètre");
  await expect(page.getByRole("heading", { name: "Entraînement", exact: true })).toBeVisible();
  await expect(page.getByText("L'épreuve garde sa limite de temps")).toBeVisible();
  await page.getByRole("radio", { name: "5", exact: true }).check();
  await page.getByRole("button", { name: "Commencer", exact: true }).click();
  for (let i = 1; i <= 5; i++) {
    await expect(page.getByText(`Question ${i}`)).toBeVisible();
    await expect(page.getByRole("timer")).toHaveCount(0);
    await page.getByRole("button", { name: "Passer" }).click();
  }
  await expect(page.getByText("0 / 5 justes")).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "Type" }).first()).toBeVisible();
  await expect(page.getByRole("columnheader", { name: /temps|lentes/i })).toHaveCount(0);

  await page.goto("/academy/besoins");
  await page.getByRole("checkbox", { name: "Pas de chronomètre" }).uncheck();
  await page.getByRole("link", { name: "Aller à l'entraînement" }).click();
  await page.getByRole("button", { name: "Commencer", exact: true }).click();
  await expect(page.getByRole("timer")).toBeVisible();
});

test("un exemple d'abord, même avec la méthode des questions", async ({ page }) => {
  await cocher(page, "Un exemple d'abord");
  await page.getByLabel("Méthode").selectOption("questions");
  await expect(page.getByText("Un exemple corrigé ouvre la séance, selon tes besoins.")).toBeVisible();
  await page.getByRole("button", { name: "Travailler cette notion" }).click();
  await expect(page.getByText("Bonne réponse : ")).toBeVisible();
  await expect(page.getByRole("button", { name: "Passer" })).toHaveCount(0);
});

test("texte plus grand : dès le premier rendu, et rien ne reste une fois décoché", async ({ page }) => {
  const taille = () => page.evaluate(() => parseFloat(getComputedStyle(document.querySelector("main p")!).fontSize));
  await page.goto("/academy/besoins");
  const avant = await taille();
  await page.getByRole("checkbox", { name: /Texte plus grand/ }).check();
  await expect.poll(taille).toBeGreaterThan(avant * 1.15);
  // Sans le programme de la page, seul le script d'index.html pose la classe.
  await page.route(/\/assets\/.*\.js$/, (r) => r.abort());
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/aere/);
  await page.unroute(/\/assets\/.*\.js$/);
  await page.reload();
  await page.getByRole("checkbox", { name: /Texte plus grand/ }).uncheck();
  await expect.poll(taille).toBe(avant);
});
