import { foods, type FoodId } from "../data/foods";

// Regione Friuli Venezia Giulia, tabella 12, p. 68. Gennaio = 1.
// https://www.regione.fvg.it/rafvg/export/sites/default/RAFVG/salute-sociale/promozione-salute-prevenzione/allegati/PubblicazioneRISTORAZIONEScolastica_170x240Br.pdf#page=36
const calendar: Partial<Record<FoodId, number[]>> = {
  albicocca: [6, 7],
  anguria: [7, 8],
  arancia: [1, 2, 3, 4, 5, 11, 12],
  cachi: [10, 11],
  ciliegia: [5, 6, 7],
  clementina: [1, 2, 11, 12],
  fico: [7, 8, 9],
  fragola: [4, 5, 6, 7, 8],
  kiwi: [1, 2, 3, 4, 5, 11, 12],
  mandarino: [1, 2, 3, 11, 12],
  mela: [1, 2, 3, 4, 5, 8, 9, 10, 11, 12],
  melone: [7, 8, 9],
  pera: [1, 2, 3, 4, 7, 8, 9, 10, 11, 12],
  pesca: [6, 7, 8, 9],
  susina: [6, 7, 8, 9],
  uva: [8, 9, 10],
};

// Frutti assenti dal calendario regionale (es. banana) sempre esclusi.
export function inSeason(id: FoodId, month: number): boolean {
  return foods[id].group !== "fruit" || calendar[id]?.includes(month) === true;
}
