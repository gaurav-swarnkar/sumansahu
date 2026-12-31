import { useEffect } from "react";
import { SITE_URL, type PageMeta } from "../data/seo";

// Copies of the site on other addresses (the preview) stay out of search engines
const isCopy = import.meta.env.BASE_URL !== "/";

function setMeta(key: "name" | "property", id: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${key}="${id}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(key, id);
    document.head.append(el);
  }
  el.content = content;
}

/** Keeps the tab title and the search tags right while visitors move between pages. */
export function usePageMeta(meta: Pick<PageMeta, "title" | "description" | "noindex"> | undefined, path: string) {
  const { title, description, noindex } = meta ?? {};
  useEffect(() => {
    if (!title) return;
    const url = SITE_URL + path;
    document.title = title;
    setMeta("name", "description", description ?? "");
    setMeta("name", "robots", noindex || isCopy ? "noindex" : "index, follow, max-image-preview:large");
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description ?? "");
    setMeta("property", "og:url", url);
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }
    canonical.href = url;
  }, [title, description, noindex, path]);
}
