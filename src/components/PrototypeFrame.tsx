import { useEffect, useRef, useState } from "react";

/*
 * Shows one HTML prototype page (from public/prototypes/) scaled to fit its box.
 * Pages are designed on a 1440 × 1024 canvas, so the box keeps that shape.
 * Usage: <PrototypeFrame page="study-planner/recovery-1-home-nudge.html" title="Recovery 1" />
 * interactive: let visitors click and scroll inside the page (off by default, so swiping a carousel still works).
 */
const DESIGN_W = 1440;
const DESIGN_H = 1024;

export default function PrototypeFrame({ page, title, interactive = false, className = "" }: { page: string; title: string; interactive?: boolean; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / DESIGN_W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={box}
      className={`relative w-full overflow-hidden rounded-2xl bg-[#faf8f5] shadow-sm ring-1 ring-ink/5 ${className}`}
      style={{ aspectRatio: `${DESIGN_W} / ${DESIGN_H}` }}
    >
      {!loaded && <div className="skeleton-shimmer-light absolute inset-0" aria-hidden="true" />}
      {scale > 0 && (
        <iframe
          src={`${import.meta.env.BASE_URL}prototypes/${page}`}
          title={title}
          loading="lazy"
          tabIndex={interactive ? 0 : -1}
          onLoad={() => setLoaded(true)}
          className={`absolute left-0 top-0 origin-top-left border-0 transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"} ${interactive ? "" : "pointer-events-none"}`}
          style={{ width: DESIGN_W, height: DESIGN_H, transform: `scale(${scale})` }}
        />
      )}
    </div>
  );
}
