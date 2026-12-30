import type { FoodId } from "./foods";

export interface Portion {
  id: FoodId;
  amount: number;
  recipe?: string;
}

export interface Day {
  /** Apporti assegnati dal piano, indipendenti dalle stime per ingrediente. */
  target: { kcal: number; protein: number; carbs: number; fat: number };
  meals: Portion[][];
}

function portion(id: FoodId, amount: number, recipe?: string): Portion {
  return recipe ? { id, amount, recipe } : { id, amount };
}

function dailyExtras(): Portion[][] {
  return [[portion("cioccolato", 10)], [portion("olio", 5)]];
}

// Dal lunedì alla domenica. Gli yogurt greci sono espressi in grammi (1 vasetto = 150 g).
export const plan: Day[] = [
  {
    target: { kcal: 1970, protein: 181, carbs: 210, fat: 45 },
    meals: [
      [portion("pane", 20), portion("uovo", 2), portion("kiwi", 90)],
      [portion("greco", 225), portion("mela", 100)],
      [portion("integrale", 90), portion("mais", 100), portion("tonno", 180), portion("crude", 200)],
      [portion("grecoDelattosato", 150), portion("banana", 100)],
      [portion("polenta", 300), portion("pollo", 250), portion("crude", 200)],
      ...dailyExtras(),
    ],
  },
  {
    target: { kcal: 1971, protein: 171, carbs: 198, fat: 55 },
    meals: [
      [portion("grecoDelattosato", 225), portion("fiocchi", 20), portion("mandarino", 50)],
      [portion("proteine", 30), portion("banana", 50), portion("burroArachidi", 10)],
      [
        portion("pasta", 120, "Pasta integrale con le verdure"),
        portion("cotte", 110, "Pasta integrale con le verdure"),
        portion("salmone", 100),
        portion("crude", 200),
      ],
      [portion("mela", 100), portion("parmigiano", 20)],
      [portion("piselli", 40), portion("tacchino", 250), portion("patate", 100), portion("crude", 200)],
      ...dailyExtras(),
    ],
  },
  {
    target: { kcal: 2014, protein: 167, carbs: 213, fat: 55 },
    meals: [
      [portion("uovo", 2), portion("pane", 20), portion("pera", 100)],
      [portion("budino", 200), portion("mela", 100)],
      [portion("integrale", 80), portion("mais", 100), portion("sgombro", 200), portion("crude", 200)],
      [portion("grecoDelattosato", 225), portion("banana", 100)],
      [portion("trota", 250), portion("cotte", 200), portion("patate", 250)],
      ...dailyExtras(),
    ],
  },
  {
    target: { kcal: 1980, protein: 162, carbs: 172, fat: 72 },
    meals: [
      [portion("yogurt", 125), portion("chia", 25), portion("banana", 100)],
      [portion("proteine", 30), portion("burroArachidi", 10), portion("mandarino", 50)],
      [portion("integrale", 60), portion("manzo", 250), portion("crude", 200)],
      [portion("mandarino", 50), portion("greco", 225)],
      [
        portion("ceci", 60, "Passato di ceci"),
        portion("uovo", 3),
        portion("crude", 200),
        portion("pane", 20),
      ],
      ...dailyExtras(),
    ],
  },
  {
    target: { kcal: 1998, protein: 169, carbs: 183, fat: 66 },
    meals: [
      [portion("uovo", 2), portion("kiwi", 90), portion("pane", 30)],
      [portion("budino", 200), portion("cremaAnacardi", 10), portion("mandarino", 50)],
      [portion("couscous", 60), portion("merluzzo", 300), portion("crude", 200)],
      [portion("grecoDelattosato", 225), portion("banana", 100)],
      [
        portion("basmati", 50),
        portion("hamburger", 180),
        portion("peperoni", 150),
        portion("crude", 200),
      ],
      ...dailyExtras(),
    ],
  },
  {
    target: { kcal: 2063, protein: 147, carbs: 200, fat: 75 },
    meals: [
      [portion("latte", 200), portion("fiocchi", 30), portion("kiwi", 90)],
      [portion("greco", 225), portion("mela", 100)],
      [
        portion("riso", 90, "Riso con le verdure"),
        portion("cotte", 90, "Riso con le verdure"),
        portion("maiale", 250),
        portion("crude", 200),
      ],
      [portion("arancia", 140), portion("parmigiano", 30)],
      [
        portion("lenticchie", 60, "Passato di lenticchie"),
        portion("uovo", 3, "Frittata con zucchine"),
        portion("zucchine", 150, "Frittata con zucchine"),
        portion("crude", 200),
      ],
      ...dailyExtras(),
    ],
  },
  {
    target: { kcal: 1944, protein: 180, carbs: 181, fat: 55 },
    meals: [
      [portion("uovo", 2), portion("pane", 30), portion("kiwi", 90)],
      [portion("budino", 200), portion("banana", 100)],
      [portion("polenta", 400), portion("manzo", 250), portion("crude", 200)],
      [portion("pera", 150), portion("greco", 150)],
      [portion("piselli", 80), portion("merluzzo", 240), portion("crude", 200)],
      ...dailyExtras(),
    ],
  },
];
