import { useEffect, useRef, useState } from "react";
import type { DeskScene, SceneTones } from "./desk-scene/desk-scene";
import stillImage from "../assets/images/home/desk-scene-still-light.webp";

const ALT = "3D scene of Suman working at a desk beside a planning board, with a potted plant and a dog wagging its tail";

const ACTION =
  "sr-only focus-visible:not-sr-only focus-visible:pointer-events-auto focus-visible:rounded-full focus-visible:bg-brand focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:text-white";

/** Scene colours from the page palette: --scene-accent, --scene-note, --scene-blouse, --scene-dark. */
function sceneTones(element: HTMLElement): SceneTones | undefined {
  const styles = getComputedStyle(element);
  const read = (name: string) => styles.getPropertyValue(`--scene-${name}`).trim();
  const tones = { accent: read("accent"), note: read("note"), blouse: read("blouse"), dark: read("dark") };
  return Object.values(tones).every(Boolean) ? tones : undefined;
}

/**
 * Home page picture: a looping 3D scene drawn live in the browser with three.js.
 * The still first frame shows while the scene loads, and stays if it cannot run.
 * Clicking the character or chair makes her say hi, and clicking the dog makes it snooze.
 * The two buttons do the same for keyboard and screen reader users, and show only on focus.
 * The parent decides the size, so `className` must give it a height.
 */
export default function HeroScene({ className = "" }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const scene = useRef<DeskScene | null>(null);
  const [ready, setReady] = useState(false);

  // Preview builds only: draw the scene again when another palette is picked
  const [palette, setPalette] = useState(0);
  useEffect(() => {
    if (!import.meta.env.VITE_PALETTE_PICKER) return;
    const redraw = () => setPalette((n) => n + 1);
    window.addEventListener("palette-change", redraw);
    return () => window.removeEventListener("palette-change", redraw);
  }, []);

  useEffect(() => {
    const container = box.current;
    if (!container) return;
    let started = false;
    let gone = false;

    // The home page holds a desktop and a mobile layout. Only the one that is on screen starts the scene.
    const observer = new ResizeObserver(() => {
      if (started || container.clientWidth === 0) return;
      started = true;
      import("./desk-scene/desk-scene")
        .then(({ mountDeskScene }) => {
          if (!gone) scene.current = mountDeskScene(container, { theme: "light", tones: sceneTones(container), onReady: () => setReady(true), onError: () => setReady(false) });
        })
        .catch(() => setReady(false));
    });
    observer.observe(container);

    return () => {
      gone = true;
      observer.disconnect();
      scene.current?.();
      scene.current = null;
    };
  }, [palette]);

  return (
    <div className={`relative ${className}`}>
      <img
        src={stillImage}
        alt={ALT}
        data-no-skeleton
        className={`pointer-events-none absolute inset-0 size-full object-contain transition-opacity duration-300 ${ready ? "opacity-0" : ""}`}
      />
      <div ref={box} className="absolute inset-0 overflow-hidden" />
      {ready && (
        <div className="pointer-events-none absolute inset-x-0 bottom-2 z-10 flex justify-center">
          <button type="button" className={ACTION} onClick={() => scene.current?.sayHi()}>
            Say hi to Suman
          </button>
          <button type="button" className={ACTION} onClick={() => scene.current?.petDog()}>
            Pet the dog
          </button>
        </div>
      )}
    </div>
  );
}
