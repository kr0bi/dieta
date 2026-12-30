export type Theme = "light" | "dark";

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function setTheme(theme: Theme): void {
  window.dispatchEvent(new CustomEvent("dieta:settheme", { detail: theme }));
}

export function subscribeTheme(listener: (theme: Theme) => void): () => void {
  const update = () => listener(currentTheme());
  window.addEventListener("dieta:themechange", update);
  update();
  return () => window.removeEventListener("dieta:themechange", update);
}
