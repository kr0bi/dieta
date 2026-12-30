import type { Portion } from "../data/plan";
import { foods, type Food } from "../data/foods";

const decimals = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1, useGrouping: "always" });
export const number = (value: number) => decimals.format(value);
export const kcal = (value: number) => number(Math.round(value)) + " kcal";
export const dateText = (date: Date, options: Intl.DateTimeFormatOptions) =>
  date.toLocaleDateString("it-IT", { timeZone: "UTC", ...options });

export function quantity({ id, amount }: Portion) {
  const food: Food = foods[id];
  if (food.gramsPerUnit) {
    const unit =
      id === "uovo" ? (amount === 1 ? "uovo" : "uova") : amount === 1 ? "cucchiaino" : "cucchiaini";
    return number(amount) + " " + unit;
  }
  return number(amount) + " g";
}
