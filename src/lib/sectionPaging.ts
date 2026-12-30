import { animate } from "motion/react";
import { useEffect, useRef } from "react";
import type { RefObject } from "react";

const DURATION = 0.9; // seconds one glide takes
const DESKTOP_QUERY = "(min-width: 1024px)";

/**
 * Slide-by-slide scrolling for presentation case studies on desktop: one slight
 * scroll (or arrow key) glides to the next or previous section of the panel.
 * Returns `glideTo(index)`, which the side menu uses as well.
 */
export function useSectionPaging(
  panelRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  onSection: (index: number) => void,
) {
  const animation = useRef<ReturnType<typeof animate> | null>(null);
  const report = useRef(onSection);
  useEffect(() => {
    report.current = onSection;
  });

  const sections = () => Array.from(panelRef.current?.querySelectorAll<HTMLElement>("section[id]") ?? []);
  // Section tops in the panel's own scroll distance
  const topOf = (el: HTMLElement) => {
    const panel = panelRef.current!;
    return el.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop;
  };

  const glideTo = (index: number) => {
    const panel = panelRef.current;
    const target = sections()[index];
    if (!panel || !target) return;
    animation.current?.stop();
    report.current(index);
    const end = Math.min(topOf(target), panel.scrollHeight - panel.clientHeight);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      panel.scrollTop = end;
      return;
    }
    // Touch snapping would fight the glide, so it is off until the glide ends
    panel.style.scrollSnapType = "none";
    const finish = () => {
      panel.style.scrollSnapType = "";
      animation.current = null;
    };
    animation.current = animate(panel.scrollTop, end, {
      duration: DURATION,
      ease: [0.65, 0, 0.2, 1],
      onUpdate: (value) => {
        panel.scrollTop = value;
      },
      onComplete: finish,
      onStop: finish,
    });
  };

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !enabled) return;
    const desktop = window.matchMedia(DESKTOP_QUERY);

    /** Moves one section. False when the current one is taller than the screen and has more to show. */
    const step = (direction: 1 | -1) => {
      const list = sections();
      const tops = list.map(topOf);
      const y = panel.scrollTop;
      let current = 0;
      tops.forEach((top, i) => {
        if (top <= y + panel.clientHeight / 2) current = i;
      });
      const bottom = tops[current] + list[current].offsetHeight;
      const hasMore = direction === 1 ? bottom > y + panel.clientHeight + 4 : tops[current] < y - 4;
      if (hasMore && list[current].offsetHeight > panel.clientHeight + 4) return false;
      const next = Math.min(Math.max(current + direction, 0), list.length - 1);
      if (next !== current) glideTo(next);
      return true;
    };

    let lastTime = 0;
    let lastSize = 0;
    const onWheel = (e: WheelEvent) => {
      if (!desktop.matches || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const size = Math.abs(e.deltaY);
      const gap = e.timeStamp - lastTime;
      // A trackpad keeps sending ever smaller events after the fingers lift. Only a pause,
      // a stronger push, or steady mouse-wheel notches count as a new scroll.
      const isNew = gap > 150 || size > lastSize + 10 || (size === lastSize && size >= 80);
      lastTime = e.timeStamp;
      lastSize = size;
      if (animation.current || !isNew) {
        e.preventDefault();
        return;
      }
      if (size > 0 && step(e.deltaY > 0 ? 1 : -1)) e.preventDefault();
    };

    const onKey = (e: KeyboardEvent) => {
      if (!desktop.matches || e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, select, [contenteditable], [role=dialog]")) return;
      const space = e.key === " " && !target.closest("button, a");
      const down = e.key === "ArrowDown" || e.key === "PageDown" || (space && !e.shiftKey);
      const up = e.key === "ArrowUp" || e.key === "PageUp" || (space && e.shiftKey);
      const jump = e.key === "Home" ? 0 : e.key === "End" ? sections().length - 1 : -1;
      if (!down && !up && jump < 0) return;
      if (animation.current) e.preventDefault();
      else if (jump >= 0) {
        e.preventDefault();
        glideTo(jump);
      } else if (step(down ? 1 : -1)) e.preventDefault();
      else panel.scrollBy({ top: (down ? 1 : -1) * panel.clientHeight * 0.5, behavior: "smooth" });
    };

    panel.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      panel.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      animation.current?.stop();
    };
    // the helpers above only read refs, so they never go stale
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, panelRef]);

  return glideTo;
}
