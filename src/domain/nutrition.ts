import { foods, type Food, type FoodId } from "../data/foods";
import type { Portion } from "../data/plan";
import { inSeason } from "./season";

export type Nutrients = Pick<Food, "kcal" | "protein" | "carbs" | "fat">;

export function nutrients({ id, amount }: Portion): Nutrients {
  const food: Food = foods[id];
  const factor = (amount * (food.gramsPerUnit ?? 1)) / 100;
  return {
    kcal: food.kcal * factor,
    protein: food.protein * factor,
    carbs: food.carbs * factor,
    fat: food.fat * factor,
  };
}

export function total(portions: Portion[]): Nutrients {
  const sum = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  for (const portion of portions) {
    const n = nutrients(portion);
    sum.kcal += n.kcal;
    sum.protein += n.protein;
    sum.carbs += n.carbs;
    sum.fat += n.fat;
  }
  return sum;
}

const foodIds = Object.keys(foods) as FoodId[];

function equivalentPortion(id: FoodId, kcal: number): Portion {
  const food: Food = foods[id];
  const grams = (100 * kcal) / food.kcal;
  if (food.gramsPerUnit) {
    return { id, amount: Math.round(grams / food.gramsPerUnit) };
  }

  // Preferisci multipli di 5 g se l'arrotondamento incide meno del 2,5%.
  const rounded = Math.round(grams / 5) * 5;
  const amount = Math.abs(rounded - grams) < grams * 0.025 ? rounded : Math.round(grams);
  return { id, amount };
}

export function alternatives(portion: Portion, month: number): Portion[] {
  const target = nutrients(portion);
  const group = foods[portion.id].group;
  const matches: { portion: Portion; score: number }[] = [];

  for (const id of foodIds) {
    if (id === portion.id || foods[id].group !== group || !inSeason(id, month)) continue;
    const candidate = equivalentPortion(id, target.kcal);
    const n = nutrients(candidate);
    const kcal = Math.abs(n.kcal - target.kcal);
    const protein = Math.abs(n.protein - target.protein);
    const carbs = Math.abs(n.carbs - target.carbs);
    const fat = Math.abs(n.fat - target.fat);

    // Per i macro presenti in tracce conta lo scarto in grammi.
    if (
      kcal > target.kcal * 0.05 ||
      protein > Math.max(3, target.protein * 0.25) ||
      carbs > Math.max(3, target.carbs * 0.25) ||
      fat > Math.max(2.5, target.fat * 0.25)
    )
      continue;

    // Confronta gli scarti dei macro nella stessa unità (kcal).
    const score = kcal + 4 * (protein + carbs) + 9 * fat;
    matches.push({ portion: candidate, score });
  }

  return matches.sort((a, b) => a.score - b.score).map((match) => match.portion);
}

export function seasonal(portion: Portion, month: number): Portion {
  if (inSeason(portion.id, month)) return portion;
  const [replacement] = alternatives(portion, month);
  if (!replacement) throw new Error(`Nessuna alternativa per ${portion.id} nel mese ${month}`);
  return replacement;
}
