import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";

/** Chaque page du site, ouverte à la taille d'un téléphone. La liste vient de `content/` : un cours ou
 *  une leçon ajoutés sont contrôlés sans toucher à ce fichier. */
const CONTENT = fileURLToPath(new URL("../../content/", import.meta.url));
const COURS = readdirSync(CONTENT)
  .filter((d) => existsSync(`${CONTENT}${d}/course.json`))
  .map((d) => JSON.parse(readFileSync(`${CONTENT}${d}/course.json`, "utf-8")) as {
    id: string; lessons: { id: string; status: string }[];
  });

/** 360 px : un petit téléphone Android ; 390 px : un iPhone, et la largeur de la sonde de hub-apps. */
const TAILLES = [{ width: 360, height: 740 }, { width: 390, height: 844 }];
const STUDIOS = ["monte-carlo", "black-scholes", "couverture"];
/** Côté d'une cible tactile, le même que dans le kit des apps (`--ui-target`). */
const CIBLE = 44;

/** Ce qui gêne la lecture sur la page ouverte : liste vide si tout va bien. */
function defauts(page: Page): Promise<string[]> {
  return page.evaluate((cible) => {
    const out: string[] = [];
    const vue = document.documentElement.clientWidth;
    const nom = (e: Element) => `<${e.tagName.toLowerCase()}> « ${(e.textContent ?? "").trim().slice(0, 40)} »`;
    const main = document.querySelector("main")!;
    const cs = getComputedStyle(main);
    const texte = main.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (texte < vue * 0.85) out.push(`le texte n'a que ${Math.round(texte)} px sur ${vue}`);
    if (document.documentElement.scrollWidth > vue) {
      out.push(`la page défile de côté : ${document.documentElement.scrollWidth} px sur ${vue}`);
    }

    // Un bloc plus large que l'écran est admis s'il défile dans son propre cadre (code, treillis).
    const defile = (e: Element): boolean => {
      for (let n = e.parentElement; n && n !== main; n = n.parentElement) {
        if (["auto", "scroll"].includes(getComputedStyle(n).overflowX)) return true;
      }
      return false;
    };
    for (const e of main.querySelectorAll("*")) {
      if (e.closest("svg") && e.tagName !== "svg") continue;
      const r = e.getBoundingClientRect();
      if (r.width > 0 && r.right > vue + 1 && !defile(e)) out.push(`${nom(e)} sort de l'écran de ${Math.round(r.right - vue)} px`);
    }
    // Les liens au fil d'une phrase gardent leur taille (WCAG 2.5.8 les excepte).
    for (const e of document.querySelectorAll("button, input, aside a, main a")) {
      if (e.matches("p a, li a")) continue;
      // Une case dans son libellé se touche par tout le libellé.
      const r = (e.closest("label") ?? e).getBoundingClientRect();
      if (r.width > 0 && (r.height < cible - 0.5 || r.width < cible - 0.5)) {
        out.push(`${nom(e)} : cible de ${Math.round(r.width)} x ${Math.round(r.height)} px`);
      }
    }
    return out;
  }, CIBLE);
}

for (const viewport of TAILLES) {
  test.describe(`téléphone, ${viewport.width} px`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });

    test("l'accueil tient dans l'écran", async ({ page }) => {
      await page.goto("/academy/");
      await expect(page.locator("main h2").first()).toBeVisible();
      expect(await defauts(page)).toEqual([]);
    });

    test("mes besoins tient dans l'écran", async ({ page }) => {
      await page.goto("/academy/besoins");
      await expect(page.locator("main h2")).toBeVisible();
      expect(await defauts(page)).toEqual([]);
    });

    test("l'essai et l'avis tiennent dans l'écran", async ({ page }) => {
      await page.goto("/academy/essai");
      await expect(page.locator("main h2")).toBeVisible();
      expect(await defauts(page)).toEqual([]);
    });

    test("en texte plus grand, rien ne sort de l'écran", async ({ page }) => {
      test.setTimeout(120_000);
      await page.addInitScript(() => localStorage.setItem("academia-besoins", '{"state":{"coches":["texte-aere"]},"version":1}'));
      const lecons = COURS.flatMap((c) => [c.id, ...c.lessons.filter((l) => l.status === "published").map((l) => `${c.id}/${l.id}`)]);
      for (const adresse of ["", "besoins", "essai", "entrainement", ...STUDIOS.map((s) => `studio/${s}`), ...lecons]) {
        await page.goto(`/academy/${adresse}`);
        await expect(page.locator("main :is(h1, h2)").first()).toBeVisible();
        await expect(page.locator("html")).toHaveClass(/aere/);
        expect.soft(await defauts(page), adresse).toEqual([]);
      }
    });

    for (const studio of STUDIOS) {
      test(`le studio ${studio} tient dans l'écran`, async ({ page }) => {
        await page.goto(`/academy/studio/${studio}`);
        await expect(page.locator("main h1")).toBeVisible();
        expect(await defauts(page)).toEqual([]);
      });
    }

    for (const c of COURS) {
      test(`${c.id} : le cours et ses leçons tiennent dans l'écran`, async ({ page }) => {
        test.setTimeout(90_000);
        await page.goto(`/academy/${c.id}`);
        await expect(page.locator("main h2").first()).toBeVisible();
        expect.soft(await defauts(page), c.id).toEqual([]);
        for (const l of c.lessons.filter((x) => x.status === "published")) {
          await page.goto(`/academy/${c.id}/${l.id}`);
          await expect(page.locator("main h1")).toBeInViewport();
          // Sans cette attente, une leçon chargée à part serait mesurée vide.
          await expect(page.getByText("Chargement de la leçon…")).toHaveCount(0);
          expect.soft(await defauts(page), `${c.id}/${l.id}`).toEqual([]);
          const quiz = page.getByRole("button", { name: /^Quiz \(/ });
          if (await quiz.count()) {
            await quiz.click();
            expect.soft(await defauts(page), `${c.id}/${l.id}, quiz`).toEqual([]);
          }
        }
      });
    }
  });
}

test.describe("le menu sur téléphone", () => {
  test.use({ viewport: TAILLES[0], hasTouch: true, isMobile: true });

  test("s'ouvre, montre chaque cours et les réglages, puis se ferme sur un choix", async ({ page }) => {
    await page.goto("/academy/");
    const menu = page.getByRole("button", { name: "Menu" });
    const nav = page.getByRole("navigation");
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(nav).toBeHidden();
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await expect(nav.getByRole("link")).toHaveCount(COURS.length + 1);
    const en = page.getByRole("button", { name: "EN", exact: true });
    await en.scrollIntoViewIfNeeded();
    await expect(en).toBeInViewport();
    expect(await defauts(page)).toEqual([]);
    await nav.getByRole("link", { name: "Finance quantitative" }).click();
    await expect(page).toHaveURL(/\/academy\/quant$/);
    await expect(nav).toBeHidden();
  });

  test("se ferme avec Échap et rend le focus à son bouton", async ({ page }) => {
    await page.goto("/academy/");
    const menu = page.getByRole("button", { name: "Menu" });
    await menu.click();
    await page.getByRole("navigation").getByRole("link").first().focus();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("navigation")).toBeHidden();
    await expect(menu).toBeFocused();
  });
});

test.describe("sur ordinateur", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("la barre latérale reste ouverte, sans bouton de menu", async ({ page }) => {
    await page.goto("/academy/quant");
    await expect(page.getByRole("navigation")).toBeVisible();
    await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
    expect((await page.locator("aside").boundingBox())!.width).toBe(224);
  });
});
