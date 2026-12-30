import { useLayoutEffect } from "preact/hooks";

export function jump(day: number, meal: number) {
  document.getElementById(`meal-${day}-${meal}`)?.scrollIntoView({ block: "start" });
}

// Lo spazio da lasciare sopra il pasto su mobile dipende dall'altezza del riepilogo.
export function useInitialScroll(day: number, active: number) {
  useLayoutEffect(() => {
    const guide = document.querySelector<HTMLElement>(".guide")!;
    const root = document.documentElement;
    const measure = () => root.style.setProperty("--guide-height", guide.offsetHeight + "px");
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(guide);

    let cancelled = false;
    const cancel = () => {
      cancelled = true;
    };
    const align = () => {
      if (cancelled) return;
      if (active <= 0) window.scrollTo(0, 0);
      else jump(day, active);
    };
    window.addEventListener("touchstart", cancel);
    window.addEventListener("wheel", cancel);
    align();
    document.fonts.ready.then(align);
    return () => {
      cancel();
      observer.disconnect();
      window.removeEventListener("touchstart", cancel);
      window.removeEventListener("wheel", cancel);
      root.style.removeProperty("--guide-height");
    };
  }, [day]);
}
