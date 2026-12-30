import assert from "node:assert/strict";
import { test } from "node:test";
import { aisles, foods, type Food, type FoodId } from "../src/data/foods";
import { plan, type Portion } from "../src/data/plan";
import { alternatives, nutrients, seasonal, total } from "../src/domain/nutrition";
import { inSeason } from "../src/domain/season";

test("Apporti assegnati dal lunedì alla domenica, in kcal e grammi", () => {
  assert.deepEqual(
    plan.map(({ target: { kcal, protein, carbs, fat } }) => [kcal, protein, carbs, fat]),
    [
      [1970, 181, 210, 45],
      [1971, 171, 198, 55],
      [2014, 167, 213, 55],
      [1980, 162, 172, 72],
      [1998, 169, 183, 66],
      [2063, 147, 200, 75],
      [1944, 180, 181, 55],
    ],
  );
});

// Pagine 6–12. I vasetti da 150 g e 125 g sono già convertiti in grammi.
const menu: Partial<Record<FoodId, number>>[][] = [
  [
    { pane: 20, uovo: 2, kiwi: 90 },
    { greco: 225, mela: 100 },
    { integrale: 90, mais: 100, tonno: 180, crude: 200 },
    { grecoDelattosato: 150, banana: 100 },
    { polenta: 300, pollo: 250, crude: 200 },
  ],
  [
    { grecoDelattosato: 225, fiocchi: 20, mandarino: 50 },
    { proteine: 30, banana: 50, burroArachidi: 10 },
    { pasta: 120, cotte: 110, salmone: 100, crude: 200 },
    { mela: 100, parmigiano: 20 },
    { piselli: 40, tacchino: 250, patate: 100, crude: 200 },
  ],
  [
    { uovo: 2, pane: 20, pera: 100 },
    { budino: 200, mela: 100 },
    { integrale: 80, mais: 100, sgombro: 200, crude: 200 },
    { grecoDelattosato: 225, banana: 100 },
    { trota: 250, cotte: 200, patate: 250 },
  ],
  [
    { yogurt: 125, chia: 25, banana: 100 },
    { proteine: 30, burroArachidi: 10, mandarino: 50 },
    { integrale: 60, manzo: 250, crude: 200 },
    { mandarino: 50, greco: 225 },
    { ceci: 60, uovo: 3, crude: 200, pane: 20 },
  ],
  [
    { uovo: 2, kiwi: 90, pane: 30 },
    { budino: 200, cremaAnacardi: 10, mandarino: 50 },
    { couscous: 60, merluzzo: 300, crude: 200 },
    { grecoDelattosato: 225, banana: 100 },
    { basmati: 50, hamburger: 180, peperoni: 150, crude: 200 },
  ],
  [
    { latte: 200, fiocchi: 30, kiwi: 90 },
    { greco: 225, mela: 100 },
    { riso: 90, cotte: 90, maiale: 250, crude: 200 },
    { arancia: 140, parmigiano: 30 },
    { lenticchie: 60, uovo: 3, zucchine: 150, crude: 200 },
  ],
  [
    { uovo: 2, pane: 30, kiwi: 90 },
    { budino: 200, banana: 100 },
    { polenta: 400, manzo: 250, crude: 200 },
    { pera: 150, greco: 150 },
    { piselli: 80, merluzzo: 240, crude: 200 },
  ],
];

menu.forEach((day, index) => {
  test(`Giorno ${index + 1}, alimenti e quantità di ciascun pasto`, () => {
    const expected = [...day, { cioccolato: 10 }, { olio: 5 }];
    const { meals } = plan[index];
    assert.equal(meals.length, expected.length);
    meals.forEach((meal, i) => {
      assert.equal(meal.length, Object.keys(expected[i]).length);
      assert.deepEqual(Object.fromEntries(meal.map(({ id, amount }) => [id, amount])), expected[i]);
    });
  });
});

test("Il totale usa il peso edibile per uova e cucchiaini e i grammi per il pane", () => {
  const values = total([
    { id: "uovo", amount: 2 },
    { id: "olio", amount: 5 },
    { id: "pane", amount: 20 },
  ]);
  for (const key of ["kcal", "protein", "carbs", "fat"] as const) {
    const expected = (120 * foods.uovo[key] + 20 * foods.olio[key] + 20 * foods.pane[key]) / 100;
    assert.ok(Math.abs(values[key] - expected) < 1e-8, key);
  }
});

test("Ogni alimento ha un reparto e valori per 100 g validi", () => {
  for (const item of Object.values<Food>(foods)) {
    assert.ok(aisles.includes(item.aisle), item.name);
    assert.ok(item.kcal > 0 && item.protein >= 0 && item.carbs >= 0 && item.fat >= 0, item.name);
    if (item.unit) assert.ok(item.gramsPerUnit && item.gramsPerUnit > 0, item.name);
  }
});

test("Il calendario distingue la frutta invernale da quella estiva", () => {
  assert.ok(inSeason("mandarino", 12));
  assert.ok(!inSeason("mandarino", 7));
  assert.ok(inSeason("pesca", 7));
  assert.ok(!inSeason("pesca", 12));
});

function checkSwap(original: Portion, replacement: Portion, month: number) {
  const context = `Mese ${month}, ${original.id} × ${original.amount} → ${replacement.id} × ${replacement.amount}`;
  assert.ok(replacement.amount > 0, context);
  assert.notEqual(replacement.id, original.id, context);
  assert.equal(foods[replacement.id].group, foods[original.id].group, context);
  if (foods[replacement.id].group === "fruit") assert.ok(inSeason(replacement.id, month), context);

  const before = nutrients(original);
  const after = nutrients(replacement);
  assert.ok(Math.abs(after.kcal - before.kcal) <= before.kcal * 0.05 + 1e-8, context);
  for (const key of ["protein", "carbs", "fat"] as const) {
    const tolerance = Math.max(key === "fat" ? 2.5 : 3, before[key] * 0.25);
    assert.ok(Math.abs(after[key] - before[key]) <= tolerance + 1e-8, `${context}, ${key}`);
  }
}

for (let month = 1; month <= 12; month++) {
  test(`Mese ${month}, frutta di stagione e alternative per ogni porzione del menù`, () => {
    for (const original of plan.flatMap((day) => day.meals.flat())) {
      const shown = seasonal(original, month);
      if (foods[original.id].group === "fruit" && !inSeason(original.id, month)) {
        checkSwap(original, shown, month);
      } else {
        assert.deepEqual(shown, original);
      }

      const choices = alternatives(shown, month);
      assert.ok(choices.length, `Nessuna alternativa per ${shown.id} × ${shown.amount}`);
      assert.equal(new Set(choices.map((item) => item.id)).size, choices.length);
      for (const item of choices) checkSwap(shown, item, month);
    }
  });
}
