import { useLayoutEffect } from "react";

/**
 * The home page also has a bright version, shown when the address ends in ?theme=light.
 * It is read once, on arrival, so it stays while the visitor moves between pages.
 */
export const brightHome = new URLSearchParams(window.location.search).get("theme") === "light";

/** Puts the bright colours (`.theme-light` in styles/index.css) on the whole page while it is shown. */
export function useBrightColours(on: boolean) {
  useLayoutEffect(() => {
    if (!on) return;
    const root = document.documentElement;
    root.classList.add("theme-light");
    return () => root.classList.remove("theme-light");
  }, [on]);
}
