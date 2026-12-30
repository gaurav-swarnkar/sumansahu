import { useEffect, useRef, useState } from "react";
import stillImage from "../assets/images/home/desk-scene-still.png";

const ALT = "3D scene of Suman working at a desk beside a planning board, with a potted plant and a dog wagging its tail";

/**
 * Home page picture: a looping 3D scene drawn live in the browser with three.js.
 * The still first frame shows while the scene loads, and stays if it cannot run.
 * The parent decides the size, so `className` must give it a height.
 */
export default function HeroScene({ className = "" }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const container = box.current;
    if (!container) return;
    let stop: (() => void) | undefined;
    let started = false;
    let gone = false;

    // The home page holds a desktop and a mobile layout. Only the one that is on screen starts the scene.
    const observer = new ResizeObserver(() => {
      if (started || container.clientWidth === 0) return;
      started = true;
      import("./desk-scene/desk-scene")
        .then(({ mountDeskScene }) => {
          if (!gone) stop = mountDeskScene(container, { onReady: () => setReady(true), onError: () => setReady(false) });
        })
        .catch(() => setReady(false));
    });
    observer.observe(container);

    return () => {
      gone = true;
      observer.disconnect();
      stop?.();
    };
  }, []);

  return (
    <div role="img" aria-label={ALT} className={`relative ${className}`}>
      <img
        src={stillImage}
        alt=""
        className={`absolute inset-0 size-full object-contain transition-opacity duration-300 ${ready ? "opacity-0" : ""}`}
      />
      <div ref={box} className="absolute inset-0 overflow-hidden" />
    </div>
  );
}
