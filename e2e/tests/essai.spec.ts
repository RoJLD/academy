import { expect, test } from "@playwright/test";

test("un avis se copie en entier, et rien n'est envoyé", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/academy/");
  await page.getByRole("link", { name: "Essayer et donner son avis" }).click();
  await expect(page).toHaveURL(/\/academy\/essai$/);
  const copier = page.getByRole("button", { name: "Copier mon avis" });
  await expect(copier).toBeDisabled();
  const requetes: string[] = [];
  page.on("request", (r) => requetes.push(r.url()));
  await page.getByLabel("Où as-tu bloqué, ou décroché ?").fill("La deuxième question");
  await page.getByRole("radio", { name: "Oui, sans mon nom" }).check();
  await copier.click();
  await expect(page.getByText("Copié.")).toBeVisible();
  const colle = await page.evaluate(() => navigator.clipboard.readText());
  expect(colle).toContain("La deuxième question");
  expect(colle).toContain("Oui, sans mon nom");
  expect(requetes).toEqual([]);
});

test("si la copie est refusée, le texte s'affiche", async ({ page }) => {
  await page.addInitScript(() => { navigator.clipboard.writeText = () => Promise.reject(new Error("refus")); });
  await page.goto("/academy/essai");
  await page.getByLabel("Qu'est-ce qui t'a servi ?").fill("Bayes");
  await page.getByRole("button", { name: "Copier mon avis" }).click();
  await expect(page.getByRole("textbox", { name: "Donner mon avis" })).toHaveValue(/Bayes/);
});

test("chaque lien du parcours mène à une vraie page", async ({ page }) => {
  for (const nom of [/Deux minutes/, /Bayes sans se tromper/, /Le prix d'une option/, /Un premier programme/]) {
    await page.goto("/academy/essai");
    await page.locator("main ol").getByRole("link", { name: nom }).click();
    await expect(page).not.toHaveURL(/\/essai$|\/academy\/$/);
    await expect(page.locator("main :is(h1, h2)").first()).toBeVisible();
    await expect(page.getByText("Introuvable")).toHaveCount(0);
  }
});
