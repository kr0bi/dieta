import { aisles, foods, type FoodId } from "../data/foods";
import { plan, type Portion } from "../data/plan";
import { seasonal } from "./nutrition";

export const schedule = [
  { title: "Colazione", time: "07:00" },
  { title: "Metà mattina", time: "10:30" },
  { title: "Pranzo", time: "12:45" },
  { title: "Merenda", time: "16:00" },
  { title: "Cena", time: "19:00" },
  { title: "Spuntino serale", time: "21:30" },
  { title: "Nell’arco della giornata", time: "" },
];

const italy = new Intl.DateTimeFormat("it-IT", {
  timeZone: "Europe/Rome",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  hourCycle: "h23",
});

export function calendar(now: Date) {
  const values = italy.formatToParts(now).map(({ type, value }) => [type, Number(value)]);
  const { year, month, day, hour, minute } = Object.fromEntries(values);
  // Date civili a mezzogiorno UTC per attraversare senza salti i cambi d'ora.
  const at = (offset: number) => new Date(Date.UTC(year, month - 1, day + offset, 12));
  const today = (at(0).getUTCDay() + 6) % 7;
  const dates = plan.map((_, i) => at(i - today));
  let active = 0;
  let closest = Infinity;
  schedule.forEach(({ time }, index) => {
    if (!time) return;
    const [h, m] = time.split(":").map(Number);
    const distance = Math.abs((hour - h) * 60 + minute - m);
    if (distance <= closest) {
      closest = distance;
      active = index;
    }
  });
  return { today, active, dates };
}

export function weekMenu(dates: Date[]) {
  return plan.map(({ meals }, i) =>
    meals.map((meal) => meal.map((item) => seasonal(item, dates[i].getUTCMonth() + 1))),
  );
}

export function groceries(menu: Portion[][][]) {
  const quantities = new Map<FoodId, number>();
  for (const { id, amount } of menu.flat(2)) {
    quantities.set(id, (quantities.get(id) ?? 0) + amount);
  }
  const lines = Array.from(quantities, ([id, amount]) => ({ id, amount }));
  return aisles
    .map((aisle) => ({
      aisle,
      items: lines
        .filter((p) => foods[p.id].aisle === aisle)
        .sort((a, b) => foods[a.id].name.localeCompare(foods[b.id].name, "it")),
    }))
    .filter((group) => group.items.length > 0);
}
