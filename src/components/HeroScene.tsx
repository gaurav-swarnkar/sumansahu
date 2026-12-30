import { useEffect, useRef, useState } from "react";
import type { DeskScene } from "./desk-scene/desk-scene";
import stillImage from "../assets/images/home/desk-scene-still.webp";
import stillImageLight from "../assets/images/home/desk-scene-still-light.webp";

const ALT = "3D scene of Suman working at a desk beside a planning board, with a potted plant and a dog wagging its tail";

const ACTION =
  "sr-only focus-visible:not-sr-only focus-visible:pointer-events-auto focus-visible:rounded-full focus-visible:bg-brand focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:text-white";

/**
 * Home page picture: a looping 3D scene drawn live in the browser with three.js.
 * The still first frame shows while the scene loads, and stays if it cannot run.
 * Clicking the character or chair makes her say hi, and clicking the dog makes it snooze.
 * The two buttons do the same for keyboard and screen reader users, and show only on focus.
 * The parent decides the size, so `className` must give it a height.
 */
type Props = { className?: string; theme?: "dark" | "light" };

export default function HeroScene({ className = "", theme = "dark" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const scene = useRef<DeskScene | null>(null);
  const [ready, setReady] = useState(false);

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
          if (!gone) scene.current = mountDeskScene(container, { theme, onReady: () => setReady(true), onError: () => setReady(false) });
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
  }, [theme]);

  return (
    <div className={`relative ${className}`}>
      <img
        src={theme === "light" ? stillImageLight : stillImage}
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
