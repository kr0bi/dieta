import assert from "node:assert/strict";
import { test } from "node:test";
import { aisles, foods } from "../src/data/foods";
import { plan, type Portion } from "../src/data/plan";
import { inSeason } from "../src/domain/season";
import { calendar, groceries, weekMenu } from "../src/domain/week";

test("A mezzanotte italiana si passa alla settimana successiva, anche a cavallo dell'anno", () => {
  const sunday = calendar(new Date("2026-12-27T22:59:59Z"));
  const monday = calendar(new Date("2026-12-27T23:00:00Z"));
  assert.equal(sunday.today, 6);
  assert.equal(monday.today, 0);
  assert.deepEqual(
    monday.dates.map((date) => date.toISOString()),
    [
      "2026-12-28T12:00:00.000Z",
      "2026-12-29T12:00:00.000Z",
      "2026-12-30T12:00:00.000Z",
      "2026-12-31T12:00:00.000Z",
      "2027-01-01T12:00:00.000Z",
      "2027-01-02T12:00:00.000Z",
      "2027-01-03T12:00:00.000Z",
    ],
  );
});

test("Il fuso italiano tiene conto dell'ora legale e di quella solare", () => {
  assert.equal(calendar(new Date("2026-03-29T22:30:00Z")).today, 0);
  assert.equal(calendar(new Date("2026-10-25T22:30:00Z")).today, 6);
});

test("Si apre il pasto più vicino, a parità di distanza quello successivo", () => {
  const cases = [
    ["00:01", 0],
    ["08:44", 0],
    ["08:45", 1],
    ["11:37", 1],
    ["11:38", 2],
    ["14:22", 2],
    ["14:23", 3],
    ["17:29", 3],
    ["17:30", 4],
    ["20:14", 4],
    ["20:15", 5],
    ["23:59", 5],
  ] as const;
  for (const [time, expected] of cases) {
    const { active, today } = calendar(new Date(`2026-12-30T${time}:00+01:00`));
    assert.equal(today, 2, time);
    assert.equal(active, expected, time);
  }
  assert.equal(calendar(new Date("2026-07-01T06:45:00Z")).active, 1);
});

test("La frutta segue il mese del singolo giorno senza cambiare il piano di partenza", () => {
  const base = structuredClone(plan);
  const { dates } = calendar(new Date("2027-05-31T09:00:00Z"));
  const menu = weekMenu(dates);
  assert.equal(menu.length, 7);
  assert.ok(menu[0][0].some(({ id }) => id === "kiwi"));
  assert.ok(!menu[4][0].some(({ id }) => id === "kiwi"));
  menu.forEach((day, i) => {
    assert.equal(day.length, 7);
    day.forEach((meal, j) => {
      assert.equal(meal.length, base[i].meals[j].length);
      meal.forEach((portion, k) => {
        const original = base[i].meals[j][k];
        if (foods[original.id].group === "fruit") {
          assert.equal(foods[portion.id].group, "fruit");
          assert.ok(inSeason(portion.id, i === 0 ? 5 : 6));
        } else {
          assert.deepEqual(portion, original);
        }
      });
    });
  });
  assert.deepEqual(plan, base);
});

test("La spesa riunisce i doppioni, salta i reparti vuoti e rispetta il percorso", () => {
  const menu: Portion[][][] = [
    [[{ id: "olio", amount: 5 }], [{ id: "kiwi", amount: 90 }]],
    [
      [
        { id: "kiwi", amount: 70 },
        { id: "uovo", amount: 2 },
      ],
    ],
  ];
  const before = structuredClone(menu);
  const groups = groceries(menu);
  const expected = new Set([foods.olio.aisle, foods.kiwi.aisle, foods.uovo.aisle]);
  assert.deepEqual(
    groups.map(({ aisle }) => aisle),
    aisles.filter((aisle) => expected.has(aisle)),
  );
  for (const { aisle, items } of groups) {
    assert.ok(items.length > 0);
    for (const item of items) assert.equal(foods[item.id].aisle, aisle);
  }
  const rows = groups.flatMap(({ items }) => items);
  assert.equal(rows.length, 3);
  assert.deepEqual(Object.fromEntries(rows.map(({ id, amount }) => [id, amount])), {
    olio: 5,
    kiwi: 160,
    uovo: 2,
  });
  assert.deepEqual(menu, before);
});

test("Le quantità della spesa settimanale coincidono con quelle del piano, salvo la frutta di stagione", () => {
  const { dates } = calendar(new Date("2026-12-30T12:00:00Z"));
  const menu = weekMenu(dates);
  const items = groceries(menu).flatMap(({ items }) => items);
  const amounts = Object.fromEntries(items.map(({ id, amount }) => [id, amount]));
  assert.equal(items.length, Object.keys(amounts).length);
  assert.equal(amounts.uovo, 14);
  assert.equal(amounts.olio, 35);
  assert.equal(amounts.integrale, 230);
  assert.equal(amounts.crude, 2600);
  assert.equal(amounts.cotte, 400);
  assert.equal(amounts.greco, 825);
  assert.equal(amounts.grecoDelattosato, 825);
  assert.equal(amounts.merluzzo, 540);
  assert.equal(amounts.banana, undefined);
  for (const portion of menu.flat(2)) assert.ok(amounts[portion.id] >= portion.amount);
});
