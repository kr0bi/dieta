import { Moon, Sun } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { currentTheme, setTheme, subscribeTheme } from "./theme";

export default function ThemeToggle() {
  const [theme, updateTheme] = useState(currentTheme);
  useEffect(() => subscribeTheme(updateTheme), []);

  const dark = theme === "dark";
  const label = dark ? "Attiva tema giorno" : "Attiva tema notte";
  const Icon = dark ? Sun : Moon;

  return (
    <button
      type="button"
      class="theme-toggle"
      aria-label={label}
      title={label}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      <Icon aria-hidden="true" size={21} />
    </button>
  );
}
