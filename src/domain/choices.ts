import type { FoodId } from "../data/foods";
import type { Portion } from "../data/plan";
import { alternatives } from "./nutrition";

export type Choices = Record<string, FoodId>;
export const position = (day: number, meal: number, item: number) => [day, meal, item].join("-");

// Ricalcola sempre le quantità dall'alimento di partenza, anche dopo più cambi.
export function applyChoices(menu: Portion[][][], dates: Date[], choices: Choices) {
  return menu.map((meals, d) =>
    meals.map((items, m) =>
      items.map((base, i) => {
        const id = choices[position(d, m, i)];
        if (!id) return base;
        return alternatives(base, dates[d].getUTCMonth() + 1).find((p) => p.id === id) ?? base;
      }),
    ),
  );
}
