import { useEffect, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";

/*
 * Sideways scroller for wide diagrams (journey map, user flow).
 * Native scrollbars are hidden site-wide, so this adds a visible bar with a draggable thumb and ‹ › buttons,
 * plus click-and-drag on the content for mouse users (touch keeps its native swipe). Arrow keys work when focused.
 * Props: label (for screen readers), step (px per arrow click), id (links the bar to the content).
 */
export default function HScroll({ children, label, step = 400, id }: { children: ReactNode; label: string; step?: number; id: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState({ ratio: 1, pos: 0 }); // visible share, scroll position 0..1

  const sync = () => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setBar({ ratio: Math.min(1, el.clientWidth / el.scrollWidth), pos: max > 0 ? el.scrollLeft / max : 0 });
  };
  useEffect(() => {
    sync();
    const ro = new ResizeObserver(sync);
    if (scroller.current) {
      ro.observe(scroller.current);
      if (scroller.current.firstElementChild) ro.observe(scroller.current.firstElementChild);
    }
    return () => ro.disconnect();
  }, []);

  const drag = (e: RPointerEvent<HTMLElement>, perPx: () => number) => {
    const el = scroller.current;
    if (!el || (e.pointerType !== "mouse" && e.currentTarget === el)) return; // touch already scrolls natively
    if (e.currentTarget === el && (e.target as HTMLElement).closest("button, a, input, label")) return;
    const x0 = e.clientX, s0 = el.scrollLeft, k = perPx();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    document.body.style.userSelect = "none";
    const move = (ev: PointerEvent) => { el.scrollLeft = s0 + (ev.clientX - x0) * k; };
    const up = () => { target.removeEventListener("pointermove", move); document.body.style.userSelect = ""; };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", up, { once: true });
    target.addEventListener("pointercancel", up, { once: true });
  };
  const jump = (e: RPointerEvent<HTMLDivElement>) => {
    const el = scroller.current, t = track.current;
    if (!el || !t || e.target !== t) return;
    const r = t.getBoundingClientRect();
    el.scrollTo({ left: ((e.clientX - r.left) / r.width) * el.scrollWidth - el.clientWidth / 2, behavior: "smooth" });
  };
  const go = (dir: number) => scroller.current?.scrollBy({ left: dir * step, behavior: "smooth" });
  const btn = "grid size-8 shrink-0 place-items-center rounded-full bg-canvas text-brand-700 transition-colors hover:bg-lilac-100 disabled:opacity-35";

  return (
    <>
      <div ref={scroller} onScroll={sync} onPointerDown={(e) => drag(e, () => -1)} tabIndex={0} aria-label={`${label}, scrolls sideways`}
        className="hide-scrollbar -mx-4 cursor-grab overflow-x-auto px-4 pb-2 outline-none focus-visible:ring-2 focus-visible:ring-brand/40 active:cursor-grabbing sm:-mx-6 sm:px-6">
        <div id={id} className="w-max">{children}</div>
      </div>
      {bar.ratio < 1 && (
        <div className="mt-3 flex items-center gap-3">
          <button type="button" onClick={() => go(-1)} disabled={bar.pos <= 0.001} aria-label="Scroll back" className={btn}>‹</button>
          <div ref={track} onPointerDown={jump} className="relative h-2 flex-1 cursor-pointer rounded-full bg-canvas">
            <div role="scrollbar" aria-controls={id} aria-orientation="horizontal" aria-valuenow={Math.round(bar.pos * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={`${label} position`}
              onPointerDown={(e) => drag(e, () => (scroller.current && track.current ? scroller.current.scrollWidth / track.current.clientWidth : 1))}
              className="absolute inset-y-[-2px] cursor-grab touch-none rounded-full bg-brand/40 transition-colors hover:bg-brand/60 active:cursor-grabbing active:bg-brand/70"
              style={{ width: `${bar.ratio * 100}%`, left: `${bar.pos * (1 - bar.ratio) * 100}%` }} />
          </div>
          <button type="button" onClick={() => go(1)} disabled={bar.pos >= 0.999} aria-label="Scroll forward" className={btn}>›</button>
        </div>
      )}
    </>
  );
}
