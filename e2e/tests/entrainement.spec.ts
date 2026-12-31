import { expect, test, type Page } from "@playwright/test";

const SERIES = ["Calcul mental", "Probabilités", "Maths d'entretien (quiz des cours)", "Python", "SQL", "C++", "Produits de taux", "Valorisation d'options", "Mesure du risque"];

/** Ne garde que la série nommée, puis commence. */
async function commencer(page: Page, serie: string) {
  for (const s of SERIES) await page.getByLabel(s, { exact: true }).setChecked(s === serie);
  await page.getByRole("button", { name: "Commencer" }).click();
}

test.beforeEach(async ({ page }) => {
  // Les Chrome récents rendent une promesse ; celui des tests, plus ancien, non. Un effet qui la rendait à React vidait la page.
  await page.addInitScript(() => {
    const defiler = window.scrollTo.bind(window) as (...a: unknown[]) => void;
    window.scrollTo = ((...a: unknown[]) => { defiler(...a); return Promise.resolve(); }) as typeof window.scrollTo;
  });
  await page.goto("/academy/");
  await page.getByRole("link", { name: /Entraînement chronométré/ }).click();
  await expect(page).toHaveURL(/\/academy\/entrainement$/);
});

test("une séance de calcul se corrige, et l'historique reste après un rechargement", async ({ page }) => {
  await commencer(page, "Calcul mental");
  const champ = page.getByLabel("Ta réponse");
  await expect(champ).toBeFocused();
  await champ.fill("abc");
  await champ.press("Enter");
  await expect(page.getByRole("alert")).toBeVisible();
  await champ.fill("-1");
  await champ.press("Enter");
  await expect(page.getByText("Question 2")).toBeVisible();
  await expect(champ).toHaveValue("");
  await expect(champ).toBeFocused();
  await page.getByRole("button", { name: "Passer" }).click();
  await page.getByRole("button", { name: "Terminer maintenant" }).click();
  await expect(page.getByText("0 / 2 justes")).toBeVisible();
  await expect(page.getByText("Ta réponse : -1")).toBeVisible();
  await expect(page.getByText("Ta réponse : passée")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Toutes tes séances" })).toBeVisible();
  await page.getByRole("button", { name: "EN", exact: true }).click();
  await expect(page.getByRole("button", { name: "Start" })).toBeVisible();
});

test("le temps écoulé termine la séance", async ({ page }) => {
  await page.clock.install();
  await commencer(page, "SQL");
  await expect(page.getByRole("timer")).toHaveText(/^(5:00|4:5\d)$/);
  await expect(page.getByText("Que renvoie cette requête ?")).toBeVisible();
  await page.clock.fastForward(5 * 60_000 + 500);
  await expect(page.getByText("Aucune réponse donnée.")).toBeVisible();
});

test("les réponses s'enregistrent dans un fichier", async ({ page }) => {
  await commencer(page, "Python");
  await page.getByRole("button", { name: "Passer" }).click();
  await page.getByRole("button", { name: "Terminer maintenant" }).click();
  await page.getByRole("button", { name: "Nouvelle séance" }).click();
  const attente = page.waitForEvent("download");
  await page.getByRole("button", { name: "Enregistrer mes réponses" }).click();
  let texte = "";
  for await (const bout of await (await attente).createReadStream()) texte += bout;
  const fichier = JSON.parse(texte);
  expect(fichier.format).toBe("academy.reponses/v1");
  expect(fichier.reponses).toHaveLength(1);
  expect(fichier.reponses[0]).toMatchObject({ serie: "python", issue: "passee" });
});

test("cinq questions surprises, sans chrono, et un oubli montré après quelques jours", async ({ page }) => {
  await page.evaluate(() => {
    const r = { serie: "calcul", type: "calcul.carre", ms: 5000, cible: 12000 };
    const reponses = [{ ...r, at: "2027-01-04T10:00:00.000Z", issue: "juste" }, { ...r, at: "2027-01-12T10:00:00.000Z", issue: "faux" }];
    localStorage.setItem("academia-entrainement", JSON.stringify({ state: { reponses }, version: 1 }));
  });
  await page.reload();
  await expect(page.getByText("Carrés : juste le 4 janvier, raté le 12 janvier")).toBeVisible();
  await page.getByRole("button", { name: "Surprends-moi" }).click();
  for (let i = 1; i <= 5; i++) {
    await expect(page.getByText(`Question ${i} / 5`)).toBeVisible();
    await expect(page.getByRole("timer")).toHaveCount(0);
    await page.getByRole("button", { name: "Passer" }).click();
  }
  await expect(page.getByText("0 / 5 justes")).toBeVisible();
  const gardees = await page.evaluate(() => JSON.parse(localStorage.getItem("academia-entrainement")!).state.reponses);
  expect(gardees.slice(2).map((r: { surprise?: boolean }) => r.surprise)).toEqual([true, true, true, true, true]);
});

test("la fraîcheur part de rien, baisse avec le temps et propose quoi rafraîchir", async ({ page }) => {
  await expect(page.getByText("Rien n'est encore mesuré.", { exact: false })).toBeVisible();
  await page.evaluate(() => {
    const r = { serie: "calcul", issue: "juste", ms: 5000, cible: 12000 };
    const ilYa = (jours: number) => new Date(Date.now() - jours * 86_400_000).toISOString();
    const reponses = [{ ...r, type: "calcul.carre", at: ilYa(30) }, { ...r, serie: "python", type: "python.liste", at: ilYa(0) }];
    localStorage.setItem("academia-entrainement", JSON.stringify({ state: { reponses, epreuves: [] }, version: 1 }));
  });
  await page.reload();
  // Réussie une fois, il y a 30 jours : 1 / (1 + 30 / 18) = 37,5 %.
  await expect(page.getByRole("row", { name: /^Calcul mental 3[78]\s%, à rafraîchir 1\/8$/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /^Python 100\s%, fraîche 1\/5$/ })).toBeVisible();
  await expect(page.getByText(/À mesurer : .*Finance quantitative/)).toBeVisible();
  await expect(page.getByText(/Calcul mental · pas encore de grade · fraîcheur 3[78]\s%/)).toBeVisible();
  await page.getByRole("listitem").filter({ hasText: "Carrés" }).getByRole("link", { name: "Revoir la leçon" }).click();
  await expect(page).toHaveURL(/\/academy\/calcul-mental\/produits-et-carres$/);
});

test("un grade acquis reste après une épreuve manquée", async ({ page }) => {
  await page.evaluate(() => {
    const e = { expertise: "calcul", palier: 2, justes: 17, total: 20 };
    const epreuves = [{ ...e, at: "2026-12-01T10:00:00.000Z" }, { ...e, at: "2026-12-03T10:00:00.000Z" }];
    localStorage.setItem("academia-entrainement", JSON.stringify({ state: { reponses: [], epreuves }, version: 1 }));
  });
  await page.reload();
  await expect(page.getByText("Calcul mental · Junior")).toBeVisible();
  await expect(page.getByText("Probabilités · pas encore de grade")).toBeVisible();
  await expect(page.getByText("Quant développeur, pricing et risque · pas encore de grade")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Passer l'épreuve/ })).toHaveCount(6);
  // Le palier suivant est proposé.
  await expect(page.getByLabel("Grade visé, Calcul mental")).toHaveValue("3");
  await page.getByRole("button", { name: "Passer l'épreuve, Calcul mental" }).click();
  await expect(page.getByRole("timer")).toBeVisible();
  for (let i = 1; i <= 20; i++) {
    await expect(page.getByText(`Question ${i} / 20`)).toBeVisible();
    await page.getByRole("button", { name: "Passer", exact: true }).click();
  }
  await expect(page.getByRole("status")).toContainText("Calcul mental, Confirmé : épreuve manquée. 0/20.");
  await page.getByRole("button", { name: "Nouvelle séance" }).click();
  await expect(page.getByText("Calcul mental · Junior")).toBeVisible();
});

test("une notion neuve part d'un exemple, et chaque réponse est corrigée aussitôt", async ({ page }) => {
  await page.getByLabel("Notion", { exact: true }).selectOption({ label: "Carrés" });
  const methode = page.getByRole("combobox", { name: "Méthode" });
  await expect(methode).toHaveValue("exemple");
  await expect(page.getByText("Tu n'as pas encore réussi cette notion", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Travailler cette notion" }).click();
  await expect(page.getByRole("heading", { name: "Un exemple corrigé" })).toBeVisible();
  await expect(page.getByText("Bonne réponse : ")).toBeVisible();
  await expect(page.getByRole("button", { name: "À moi" })).toBeFocused();
  await page.keyboard.press("Enter");
  const champ = page.getByLabel("Ta réponse");
  for (let i = 1; i <= 3; i++) {
    await expect(page.getByText(`Question ${i} / 3`)).toBeVisible();
    await expect(champ).toBeFocused();
    const a = Number(/^(\d+)²/.exec((await page.getByText(/^\d+² = \?$/).textContent())!)![1]);
    await champ.fill(String(i === 2 ? 1 : a * a));
    await champ.press("Enter");
    await expect(page.getByRole("status")).toContainText(i === 2 ? "Pas encore." : "C'est juste.");
    await expect(page.getByRole("status")).toContainText("Bonne réponse : ");
    await expect(page.getByRole("button", { name: "Continuer" })).toBeFocused();
    await page.keyboard.press("Enter");
  }
  await expect(page.getByText("2 / 3 justes")).toBeVisible();
  const gardees = await page.evaluate(() => JSON.parse(localStorage.getItem("academia-entrainement")!).state.reponses);
  expect(gardees.map((r: { methode?: string }) => r.methode)).toEqual(["exemple", "exemple", "exemple"]);
  // Réussie une fois : la méthode conseillée change, et on peut en prendre une autre.
  await page.getByRole("button", { name: "Nouvelle séance" }).click();
  await page.getByLabel("Notion", { exact: true }).selectOption({ label: "Carrés" });
  await expect(methode).toHaveValue("questions");
  await methode.selectOption("melange");
  await page.getByRole("button", { name: "Travailler cette notion" }).click();
  await expect(page.getByText("Question 1 / 6")).toBeVisible();
});

test.describe("sur un téléphone de 360 px", () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });

  test("chaque écran tient en largeur et ses boutons font au moins 44 px", async ({ page }) => {
    const controler = async (ecran: string) => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth), ecran).toBeLessThanOrEqual(360);
      for (const b of await page.locator("main button, main label, main form input").all()) {
        expect((await b.boundingBox())!.height, `${ecran} : ${await b.textContent()}`).toBeGreaterThanOrEqual(43.5);
      }
    };
    await controler("choix");
    for (const s of SERIES) {
      await commencer(page, s);
      await controler(s);
      await page.getByRole("button", { name: "Passer" }).click();
      await page.getByRole("button", { name: "Terminer maintenant" }).click();
      await controler(`bilan ${s}`);
      await page.getByRole("button", { name: "Nouvelle séance" }).click();
    }
    await controler("historique");
    await page.getByRole("button", { name: "Travailler cette notion" }).click();
    await controler("exemple");
    await page.getByRole("button", { name: "À moi" }).click();
    await page.getByRole("button", { name: "Passer" }).click();
    await controler("correction immédiate");
  });
});

test("des questions apportées par l'élève deviennent des exercices et restent dans le navigateur", async ({ page }) => {
  const charger = (contenu: string) => page.getByLabel("Charger un fichier de questions")
    .setInputFiles({ name: "mes-questions.json", mimeType: "application/json", buffer: Buffer.from(contenu) });
  await charger("{}");
  await expect(page.getByText("Ce fichier ne contient pas de questions lisibles")).toBeVisible();
  // Des questions inventées.
  await charger(JSON.stringify({ format: "academy.questions/v1", questions: [
    { id: "a", question: "Que mesure la duration ?", reponse: "La sensibilité du prix au taux." },
    { id: "b", question: "Que mesure le gamma ?", reponse: "La variation du delta." },
  ] }));
  await expect(page.getByText("Questions lues : 2.")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "M'exercer" }).click();
  await expect(page.getByText("Que mesure la duration ?")).toBeVisible();
  await expect(page.getByText("La sensibilité du prix au taux.")).toBeHidden();
  await page.getByRole("button", { name: "Voir la réponse" }).click();
  await expect(page.getByText("La sensibilité du prix au taux.")).toBeVisible();
  await page.getByRole("button", { name: "Je savais" }).click();
  await page.getByRole("button", { name: "Voir la réponse" }).click();
  await page.getByRole("button", { name: "Pas encore" }).click();
  await expect(page.getByText("1 / 2 justes")).toBeVisible();
  await page.getByRole("button", { name: "Nouvelle séance" }).click();
  await expect(page.getByText("Que mesure le gamma ? (Mes questions d'entretien)")).toBeVisible();
  page.on("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Retirer mes questions" }).click();
  await expect(page.getByRole("button", { name: "M'exercer" })).toBeHidden();
});
