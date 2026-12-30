import { useLayoutEffect, useRef } from "preact/hooks";
import type { ComponentChildren } from "preact";
import { ChevronRight, X } from "lucide-preact";
import { foods, type FoodId } from "../data/foods";
import type { Portion } from "../data/plan";
import { alternatives, nutrients, type Nutrients } from "../domain/nutrition";
import { number, kcal, quantity } from "./format";

const calendarSource =
  "https://www.regione.fvg.it/rafvg/export/sites/default/RAFVG/salute-sociale/promozione-salute-prevenzione/allegati/PubblicazioneRISTORAZIONEScolastica_170x240Br.pdf#page=36";

function Macros({ values }: { values: Nutrients }) {
  return (
    <span class="macros">
      <span>
        <abbr title="Proteine">P</abbr> {number(values.protein)} g
      </span>
      <span>
        <abbr title="Carboidrati">C</abbr> {number(values.carbs)} g
      </span>
      <span>
        <abbr title="Grassi">G</abbr> {number(values.fat)} g
      </span>
    </span>
  );
}

export function FoodLine({ portion, note }: { portion: Portion; note?: string }) {
  const values = nutrients(portion);
  return (
    <span class="food">
      <span class="name">
        {foods[portion.id].name}
        {note && <small>{note}</small>}
      </span>
      <strong>{quantity(portion)}</strong>
      <span class="facts">
        {kcal(values.kcal)} <Macros values={values} />
      </span>
    </span>
  );
}

type Close = { close: () => void };
function Sheet({ title, children, close }: Close & { title: string; children: ComponentChildren }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div class="sheet">
        <header>
          <h2 id="modal-title">{title}</h2>
          <button class="close" aria-label="Chiudi" onClick={close}>
            <X size={21} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

interface SwapProps extends Close {
  month: number;
  original: Portion;
  base: Portion;
  selected: Portion;
  choose: (id?: FoodId) => void;
}

export function Swap({ month, original, base, selected, choose, close }: SwapProps) {
  const changed = selected.id !== base.id;
  const options = alternatives(base, month).filter((p) => p.id !== selected.id);
  if (changed) options.unshift(base);
  return (
    <Sheet title="Alternative" close={close}>
      <div class="selected">
        <FoodLine portion={selected} />
      </div>
      {original.id !== base.id && (
        <p>
          Nel piano erano indicati {quantity(original)} di {foods[original.id].name.toLowerCase()}. Qui
          trovi solo frutta di stagione.
        </p>
      )}
      <p>
        Porzioni con calorie e macro simili. Concorda le sostituzioni con il nutrizionista. La scelta
        aggiorna anche la spesa di questa settimana.
      </p>
      <ul class="options">
        {options.map((p) => (
          <li key={p.id}>
            <button class="option" onClick={() => choose(p.id === base.id ? undefined : p.id)}>
              <FoodLine portion={p} note={p.id === base.id ? "Ripristina" : undefined} />
              <ChevronRight size={19} />
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

export function Details({
  target,
  estimated,
  close,
}: Close & { target: Nutrients; estimated: Nutrients }) {
  return (
    <Sheet title="Totali della giornata" close={close}>
      <div class="compare">
        <h3>Piano assegnato</h3>
        <strong>{kcal(target.kcal)}</strong>
        <Macros values={target} />
        <h3>Menu stimato</h3>
        <strong>{kcal(estimated.kcal)}</strong>
        <Macros values={estimated} />
      </div>
      <p>
        Il totale del piano è quello assegnato dal nutrizionista. La stima somma gli alimenti
        visualizzati, comprese le sostituzioni e l’olio. Può variare in base alla marca e agli
        arrotondamenti.
      </p>
      <p>
        P = proteine, C = carboidrati, G = grassi. Valori per la parte edibile, dalle{" "}
        <a href="https://www.alimentinutrizione.it/tabelle-nutrizionali">tabelle CREA</a> e da etichette
        indicative.
      </p>
      <p>
        Un uovo corrisponde a 60 g, un cucchiaino di olio a 4 g e un vasetto di yogurt greco a 150 g.
      </p>
      <p>
        La frutta segue il <a href={calendarSource}>calendario del Friuli Venezia Giulia</a>. Concorda le
        sostituzioni con il nutrizionista.
      </p>
    </Sheet>
  );
}
