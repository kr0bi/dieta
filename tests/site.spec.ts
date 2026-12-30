import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-30T11:00:00Z"));
  await page.goto("./");
});

async function checkWidth(page: Page) {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    .toBe(true);
}

test("Apre il pranzo di mercoledì e consente di consultare un altro giorno", async ({ page }) => {
  const current = page.locator(".meal.current");
  await expect(current).toHaveId("meal-2-2");
  await expect(current.locator("h2")).toContainText("Pranzo");
  await expect(current.locator("h2")).toBeInViewport({ ratio: 1 });
  await expect(current).toContainText("Sgombro al naturale");
  await checkWidth(page);

  await page.getByRole("button", { name: /Lunedì 28 dicembre/i }).click();
  await expect(page.locator("#meal-0-0")).toContainText("Kiwi");
  await expect(page.locator("#meal-0-2")).toContainText("Tonno al naturale");
  await expect(current).toHaveCount(0);
  await page.getByRole("button", { name: /Mercoledì 30 dicembre/i }).click();
  await expect(current).toHaveId("meal-2-2");
  await expect(current.locator("h2")).toBeInViewport({ ratio: 1 });
});

test("Una sostituzione modifica il pasto e le quantità da acquistare anche dopo il ricaricamento", async ({
  page,
}) => {
  const button = page.getByRole("button", { name: "Alternative per Riso integrale", exact: true });
  const dialog = page.getByRole("dialog");
  await button.click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await button.click();
  await dialog.locator(".option").filter({ hasText: "Riso basmati" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator(".meal.current")).toContainText("Riso basmati");

  await page.reload();
  await expect(page.locator(".meal.current")).toContainText("Riso basmati");
  await page.getByRole("link", { name: "Spesa", exact: true }).click();
  await expect(page.getByRole("checkbox", { name: /Riso integrale\s*150 g/ })).toHaveCount(1);
  await expect(page.getByRole("checkbox", { name: /Riso basmati\s*125 g/ })).toHaveCount(1);
  await page.getByRole("link", { name: "Giorno", exact: true }).click();
  await expect(page.locator(".meal.current")).toContainText("Riso basmati");
});

test("Le spunte della spesa si conservano fino alla conferma di azzeramento", async ({ page }) => {
  await page.getByRole("link", { name: "Spesa", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Lista della spesa" })).toBeVisible();
  await checkWidth(page);
  const eggs = page.getByRole("checkbox", { name: /^Uova\b/ });
  await eggs.check();
  await expect(eggs).toBeChecked();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "1");
  await page.reload();
  await expect(eggs).toBeChecked();

  await page.getByRole("button", { name: "Azzera spunte" }).click();
  await expect(eggs).toBeChecked();
  await page.getByRole("button", { name: "Conferma azzeramento" }).click();
  await expect(eggs).not.toBeChecked();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "0");
});

test("Il riepilogo distingue il piano dalle stime e la porzione può essere ripristinata", async ({
  page,
}) => {
  const summary = page.getByRole("button", { name: "Dettagli del piano e totale stimato" });
  await summary.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("2.014 kcal");
  const estimate = dialog.locator(".compare strong").last();
  const initial = await estimate.textContent();
  await dialog.getByRole("button", { name: "Chiudi" }).click();
  await page.getByRole("button", { name: "Alternative per Riso integrale", exact: true }).click();
  await dialog.locator(".option").filter({ hasText: "Riso basmati" }).click();
  await summary.click();
  await expect(estimate).not.toHaveText(initial!);
  await dialog.getByRole("button", { name: "Chiudi" }).click();
  await page.getByRole("button", { name: "Alternative per Riso basmati", exact: true }).click();
  await dialog.getByRole("button", { name: /Ripristina/ }).click();
  await expect(page.locator(".meal.current")).toContainText("Riso integrale");
  await summary.click();
  await expect(estimate).toHaveText(initial!);
});

test("Ogni giorno ha i sette blocchi previsti e i pulsanti per gli alimenti", async ({ page }) => {
  const days = page.getByRole("navigation", { name: "Giorni della settimana" }).getByRole("button");
  for (let i = 0; i < 7; i++) {
    await days.nth(i).click();
    await expect(days.nth(i)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".meal")).toHaveCount(7);
    const foods = page.locator(".ingredient");
    const count = await foods.count();
    expect(count).toBeGreaterThan(10);
    await expect(foods.locator(".swap")).toHaveCount(count);
    await expect(foods.locator(".macros")).toHaveCount(count);
    await checkWidth(page);
  }
});
