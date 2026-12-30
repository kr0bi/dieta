export const aisles = [
  "Frutta",
  "Verdura",
  "Pane",
  "Macelleria",
  "Pescheria",
  "Uova e banco frigo",
  "Pasta, riso e legumi",
  "Conserve",
  "Oli e condimenti",
  "Colazione e snack",
  "Integratori",
] as const;

export interface Food {
  name: string;
  aisle: (typeof aisles)[number];
  group: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  unit?: string;
  gramsPerUnit?: number;
}

// Stime per 100 g di parte edibile dal catalogo di partenza, integrate con
// le tabelle CREA (https://www.alimentinutrizione.it/tabelle-nutrizionali)
// e le etichette di prodotti rappresentativi per i confezionati.
function food(
  name: string,
  aisle: Food["aisle"],
  group: string,
  [kcal, protein, carbs, fat]: [kcal: number, protein: number, carbs: number, fat: number],
  measure?: { unit: string; gramsPerUnit: number },
): Food {
  return { name, aisle, group, kcal, protein, carbs, fat, ...measure };
}

export const foods = {
  // Frutta fresca CREA. Il calendario regionale si applica al gruppo fruit.
  albicocca: food("Albicocche", "Frutta", "fruit", [42, 0.4, 9.8, 0.1]),
  anguria: food("Anguria", "Frutta", "fruit", [16, 0.4, 3.7, 0]),
  arancia: food("Arance", "Frutta", "fruit", [37, 0.7, 7.8, 0.2]),
  banana: food("Banane", "Frutta", "fruit", [76, 1.2, 17.4, 0.3]),
  cachi: food("Cachi", "Frutta", "fruit", [70, 0.6, 16, 0.3]),
  ciliegia: food("Ciliegie", "Frutta", "fruit", [48, 0.8, 11, 0.1]),
  clementina: food("Clementine", "Frutta", "fruit", [40, 0.9, 8.7, 0.1]),
  fico: food("Fichi", "Frutta", "fruit", [63, 0.9, 14.2, 0.2]),
  fragola: food("Fragole", "Frutta", "fruit", [30, 0.9, 5.3, 0.4]),
  kiwi: food("Kiwi", "Frutta", "fruit", [48, 1.2, 9, 0.6]),
  mandarino: food("Mandarini", "Frutta", "fruit", [76, 0.9, 17.6, 0.3]),
  mela: food("Mele", "Frutta", "fruit", [57, 0.3, 13.7, 0.1]),
  melone: food("Melone", "Frutta", "fruit", [34, 0.8, 7.4, 0.2]),
  pera: food("Pere", "Frutta", "fruit", [43, 0.3, 8.8, 0.1]),
  pesca: food("Pesche", "Frutta", "fruit", [30, 0.8, 6.1, 0.1]),
  susina: food("Susine", "Frutta", "fruit", [45, 0.5, 10.5, 0.1]),
  uva: food("Uva", "Frutta", "fruit", [64, 0.5, 15.6, 0.1]),

  crude: food("Misto di verdure crude", "Verdura", "vegetable", [22, 1.5, 3.5, 0.2]),
  cotte: food("Misto di verdure cotte", "Verdura", "vegetable", [25, 1.5, 4, 0.3]),
  peperoni: food("Peperoni", "Verdura", "vegetable", [22, 0.9, 4.2, 0.3]),
  zucchine: food("Zucchine", "Verdura", "vegetable", [11, 1.3, 1.4, 0.1]),
  pomodori: food("Pomodori da insalata", "Verdura", "vegetable", [19, 1.2, 2.8, 0.2]),
  lattuga: food("Lattuga", "Verdura", "vegetable", [22, 1.8, 2.2, 0.4]),
  zucca: food("Zucca", "Verdura", "vegetable", [18, 1.1, 3.5, 0.1]),
  patate: food("Patate", "Verdura", "starch", [85, 2.1, 18, 0.1]),
  pane: food("Pane integrale", "Pane", "bread", [224, 7.5, 48.5, 1.3]),
  paneSegale: food("Pane di segale", "Pane", "bread", [228, 8.3, 45.4, 1.7]),
  paneBianco: food("Pane bianco", "Pane", "bread", [268, 8.1, 59.5, 0.5]),

  pollo: food("Petto di pollo", "Macelleria", "lean", [100, 23.3, 0, 0.8]),
  tacchino: food("Petto di tacchino", "Macelleria", "lean", [107, 24, 0, 1.2]),
  manzo: food("Manzo magro", "Macelleria", "medium", [116, 21.5, 0, 2.4]),
  vitello: food("Filetto di vitello", "Macelleria", "medium", [107, 20.7, 0, 2.7]),
  maiale: food("Bistecca di maiale", "Macelleria", "medium", [147, 21, 0, 7]),
  costata: food("Costata di manzo", "Macelleria", "medium", [140, 21.3, 0, 6.1]),
  anatra: food("Anatra", "Macelleria", "medium", [159, 21.4, 0, 8.2]),
  hamburger: food("Hamburger di manzo", "Macelleria", "fatty", [186, 19, 0, 12]),
  merluzzo: food("Merluzzo o nasello", "Pescheria", "lean", [71, 17, 0, 0.3]),
  trota: food("Trota", "Pescheria", "medium", [105, 18, 0, 3.5]),
  orata: food("Filetti di orata", "Pescheria", "medium", [121, 20.7, 1, 3.8]),
  salmone: food("Salmone fresco", "Pescheria", "fatty", [185, 18.4, 1, 12]),
  sgombroFresco: food("Sgombro fresco", "Pescheria", "fatty", [170, 17, 0.5, 11.1]),

  uovo: food("Uova", "Uova e banco frigo", "eggs", [128, 12.4, 0, 8.7], {
    unit: "uovo",
    gramsPerUnit: 60,
  }),
  quaglia: food("Uova di quaglia", "Uova e banco frigo", "eggs", [173, 13, 0.26, 13]),
  tofu: food("Tofu al naturale", "Uova e banco frigo", "eggs", [122, 12, 0.5, 7.1]),
  greco: food("Yogurt greco 0%", "Uova e banco frigo", "yogurt", [54, 9, 4, 0.2]),
  grecoDelattosato: food(
    "Yogurt greco 0% delattosato",
    "Uova e banco frigo",
    "lactoseFreeYogurt",
    [54, 9, 4, 0.2],
  ),
  skyr: food("Skyr bianco", "Uova e banco frigo", "yogurt", [53, 9.2, 3.5, 0.2]),
  skyrDelattosato: food(
    "Skyr bianco delattosato",
    "Uova e banco frigo",
    "lactoseFreeYogurt",
    [62, 11, 4, 0.2],
  ),
  yogurt: food(
    "Yogurt parzialmente scremato delattosato",
    "Uova e banco frigo",
    "milk",
    [44, 3.4, 3.8, 1.7],
  ),
  latte: food(
    "Latte parzialmente scremato delattosato",
    "Uova e banco frigo",
    "milk",
    [46, 3.5, 5, 1.5],
  ),
  kefir: food("Kefir bianco delattosato", "Uova e banco frigo", "milk", [43, 3.4, 4, 1.5]),
  budino: food("Budino proteico", "Uova e banco frigo", "pudding", [76, 10, 5.5, 1.5]),
  mousse: food("Mousse proteica alla vaniglia", "Uova e banco frigo", "pudding", [81, 10.1, 5, 2.3]),
  parmigiano: food("Parmigiano Reggiano", "Uova e banco frigo", "cheese", [397, 32.4, 0, 29.7]),
  grana: food("Grana Padano", "Uova e banco frigo", "cheese", [392, 33.9, 0, 28.5]),

  pasta: food("Pasta integrale", "Pasta, riso e legumi", "starch", [324, 13.4, 66.2, 2.5]),
  riso: food("Riso", "Pasta, riso e legumi", "starch", [332, 6.7, 80.4, 0.4]),
  integrale: food("Riso integrale", "Pasta, riso e legumi", "starch", [337, 7.5, 77.4, 1.9]),
  basmati: food("Riso basmati", "Pasta, riso e legumi", "starch", [351, 7.6, 79, 0.6]),
  couscous: food("Couscous", "Pasta, riso e legumi", "starch", [361, 13.7, 76.5, 1.1]),
  farro: food("Farro perlato", "Pasta, riso e legumi", "starch", [353, 14.6, 69.3, 2.4]),
  polenta: food("Polenta a fette", "Pasta, riso e legumi", "starch", [75, 1.7, 16.8, 0.1]),
  ceci: food("Ceci secchi", "Pasta, riso e legumi", "pulse", [343, 20.9, 46.9, 6.3]),
  farinaCeci: food("Farina di ceci", "Pasta, riso e legumi", "pulse", [316, 21, 47, 6.3]),
  piselli: food("Piselli secchi", "Pasta, riso e legumi", "pulse", [317, 21.7, 48.2, 2]),
  lenticchie: food("Lenticchie secche", "Pasta, riso e legumi", "pulse", [319, 22.7, 51.1, 1]),
  mais: food("Mais in scatola", "Conserve", "starch", [98, 2.9, 19.6, 1.2]),
  tonno: food("Tonno al naturale", "Conserve", "lean", [103, 25.1, 0, 0.3]),
  sgombro: food("Sgombro al naturale", "Conserve", "medium", [127, 25, 0, 3]),

  olio: food("Olio extravergine di oliva", "Oli e condimenti", "oil", [899, 0, 0, 99.9], {
    unit: "cucchiaino",
    gramsPerUnit: 4,
  }),
  olioGirasole: food("Olio di girasole", "Oli e condimenti", "oil", [899, 0, 0, 99.9]),
  olioArachidi: food("Olio di arachidi", "Oli e condimenti", "oil", [899, 0, 0, 99.9]),

  fiocchi: food("Fiocchi di mais", "Colazione e snack", "breakfast", [361, 6.6, 87.4, 0.7]),
  risoSoffiato: food("Riso soffiato integrale", "Colazione e snack", "breakfast", [381, 7.5, 80, 2.8]),
  fiocchiIntegrali: food(
    "Fiocchi integrali di frumento e riso",
    "Colazione e snack",
    "breakfast",
    [363, 12, 73, 3.2],
  ),
  chia: food("Semi di chia", "Colazione e snack", "seeds", [486, 16.5, 7.7, 30.7]),
  lino: food("Semi di lino", "Colazione e snack", "seeds", [514, 18, 1.6, 42]),
  burroArachidi: food("Burro di arachidi cremoso", "Colazione e snack", "nuts", [588, 25, 12, 50]),
  cremaAnacardi: food("Crema di anacardi", "Colazione e snack", "nuts", [587, 18, 23, 49]),
  arachidi: food("Arachidi tostate", "Colazione e snack", "nuts", [598, 29, 8.5, 50]),
  anacardi: food("Anacardi", "Colazione e snack", "nuts", [586, 15, 30, 46]),
  cioccolato: food("Cioccolato fondente", "Colazione e snack", "chocolate", [545, 6.6, 49.7, 33.6]),
  cioccolatoLatte: food("Cioccolato al latte", "Colazione e snack", "chocolate", [552, 7.3, 50.5, 36.3]),
  proteine: food("Proteine idrolizzate o isolate", "Integratori", "powder", [370, 90, 1.5, 0.5]),
  proteineSoia: food("Proteine isolate di soia", "Integratori", "powder", [382, 90, 1.4, 1.5]),
} as const satisfies Record<string, Food>;

export type FoodId = keyof typeof foods;
