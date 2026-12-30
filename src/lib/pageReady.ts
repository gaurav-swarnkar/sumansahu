import { createContext, useContext, useEffect, useState } from "react";
import type { RefObject } from "react";

/** How long the project loader shows, and the longest it waits for slow first images. */
export const LOADER_MS = 2000;
const LOADER_MAX_MS = 4500;

/** False while the project loader covers the page, so opening animations can wait for it. */
export const PageReadyContext = createContext(true);
export const usePageReady = () => useContext(PageReadyContext);

/** Turns true after LOADER_MS, or a little later if the images at the top are still loading. */
export function useProjectLoader(contentRef: RefObject<HTMLElement | null>) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const start = Date.now();
    let timer = 0;
    const check = () => {
      const images = contentRef.current?.querySelector("section")?.querySelectorAll("img") ?? [];
      const loaded = Array.from(images).every((img) => img.complete || img.loading === "lazy");
      if (loaded || Date.now() - start >= LOADER_MAX_MS) setReady(true);
      else timer = window.setTimeout(check, 100);
    };
    timer = window.setTimeout(check, LOADER_MS);
    return () => window.clearTimeout(timer);
  }, [contentRef]);

  return ready;
}
