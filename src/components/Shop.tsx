import { RotateCcw } from "lucide-preact";
import { useLayoutEffect, useState } from "preact/hooks";
import { foods } from "../data/foods";
import type { Portion } from "../data/plan";
import { groceries } from "../domain/week";
import { dateText, quantity, number } from "./format";

interface Props {
  menu: Portion[][][];
  dates: Date[];
  checked: Record<string, number>;
  onChange: (checked: Record<string, number>) => void;
}

export default function Shop({ menu, dates, checked, onChange }: Props) {
  useLayoutEffect(() => window.scrollTo(0, 0), []);
  const [confirm, setConfirm] = useState(false);
  const groups = groceries(menu);
  const items = groups.flatMap((group) => group.items);
  const done = ({ id, amount }: Portion) => checked[id] === amount;
  const count = items.filter(done).length;
  const label = (date: Date) => dateText(date, { day: "numeric", month: "short" });
  function toggle(item: Portion) {
    setConfirm(false);
    const next = { ...checked };
    if (done(item)) delete next[item.id];
    else next[item.id] = item.amount;
    onChange(next);
  }
  return (
    <main class="wrap shop">
      <div class="shop-head">
        <h1>Lista della spesa</h1>
        <p>
          {label(dates[0])} – {label(dates[6])}
        </p>
        <div class="progress-label">
          <span aria-live="polite">
            <b>{count}</b> di {items.length} presi
          </span>
          {count > 0 && (
            <button
              class="text-btn"
              onClick={() => {
                if (confirm) onChange({});
                setConfirm(!confirm);
              }}
            >
              <RotateCcw size={15} />
              {confirm ? "Conferma azzeramento" : "Azzera spunte"}
            </button>
          )}
        </div>
        <progress aria-label="Spesa completata" value={count} max={items.length} />
      </div>
      <div class="departments">
        {groups.map(({ aisle, items }) => (
          <section key={aisle} class="panel">
            <h2>
              {aisle}
              <small>
                {items.filter(done).length} / {items.length}
              </small>
            </h2>
            <ul>
              {items.map((item) => (
                <li key={item.id}>
                  <label>
                    <input type="checkbox" checked={done(item)} onChange={() => toggle(item)} />
                    <span>{foods[item.id].name}</span>
                    <strong>
                      {quantity(item)}
                      {item.id === "olio" && <small>{item.amount * foods.olio.gramsPerUnit!} g</small>}
                      {(item.id === "greco" || item.id === "grecoDelattosato") && (
                        <small>
                          {number(item.amount / 150)} {item.amount === 150 ? "vasetto" : "vasetti"}
                        </small>
                      )}
                    </strong>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
