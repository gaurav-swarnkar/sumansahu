import { LOADER_MS } from "./pageReady";

/** Shortest time the opening screen stays, so the sentence can be read. */
const INTRO_MS = 2000;

/**
 * Takes away the opening screen (#intro in index.html) once the app has started.
 * Project pages and My Journey bring their own loader, so the opening screen covers
 * it for its whole run and visitors never see two loaders in a row.
 */
export default function endIntro() {
  const intro = document.getElementById("intro");
  if (!intro) return;
  const path = location.pathname.slice(import.meta.env.BASE_URL.length - 1);
  const hasLoader = /^\/(project\/|about)/.test(path);
  // counted from the moment it became visible, so a slow connection does not cut it short
  const shownAt = performance.getEntriesByType("paint")[0]?.startTime ?? performance.now();
  const wait = Math.max(shownAt + INTRO_MS - performance.now(), hasLoader ? LOADER_MS + 100 : 0);
  window.setTimeout(() => {
    intro.classList.add("done");
    window.setTimeout(() => intro.remove(), 600);
  }, wait);
}
