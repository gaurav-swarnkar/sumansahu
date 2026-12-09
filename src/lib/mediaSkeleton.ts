/*
 * Site-wide skeleton for images and videos.
 * Every <img> and <video> on the page gets the `media-skeleton` class (a soft shimmer, see src/styles/index.css)
 * until it has loaded, then fades in. Works for media added later too (route changes, carousels, lazy images).
 * Opt out on one element with data-no-skeleton. Already-cached media is left alone, so nothing flashes.
 * Started once from src/main.tsx.
 */

const CLASS = "media-skeleton";

function isReady(el: HTMLImageElement | HTMLVideoElement) {
  if (el instanceof HTMLImageElement) return el.complete && el.naturalWidth > 0;
  return el.readyState >= 2; // HAVE_CURRENT_DATA: first frame is available
}

function done(el: Element) {
  el.classList.remove(CLASS);
  el.classList.add("media-ready");
}

function watch(el: HTMLImageElement | HTMLVideoElement) {
  if ((el as HTMLElement).dataset.noSkeleton !== undefined || (el as HTMLElement).dataset.skeletonWatched) return;
  (el as HTMLElement).dataset.skeletonWatched = "1";
  if (isReady(el)) return;
  el.classList.add(CLASS);
  const finish = () => done(el);
  if (el instanceof HTMLImageElement) {
    el.addEventListener("load", finish, { once: true });
    el.addEventListener("error", finish, { once: true });
  } else {
    el.addEventListener("loadeddata", finish, { once: true });
    el.addEventListener("error", finish, { once: true });
  }
}

function scan(root: ParentNode) {
  root.querySelectorAll<HTMLImageElement | HTMLVideoElement>("img, video").forEach(watch);
}

export default function startMediaSkeleton() {
  if (typeof window === "undefined" || !("MutationObserver" in window)) return;
  scan(document);
  new MutationObserver((records) => {
    for (const r of records) {
      r.addedNodes.forEach((n) => {
        if (n instanceof HTMLImageElement || n instanceof HTMLVideoElement) watch(n);
        else if (n instanceof Element) scan(n);
      });
      // src swapped on an existing element (e.g. carousel): show the skeleton again
      if (r.type === "attributes" && (r.target instanceof HTMLImageElement || r.target instanceof HTMLVideoElement)) {
        delete (r.target as HTMLElement).dataset.skeletonWatched;
        r.target.classList.remove("media-ready");
        watch(r.target);
      }
    }
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
}
