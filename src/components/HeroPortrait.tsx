import { useState } from "react";
import { useReducedMotion } from "motion/react";
import heroImage from "../assets/images/home/hero-portrait.png";
import heroVideo from "../assets/videos/home/hero-portrait.webm";

const ALT = "Suman S., product designer, seated in a lilac armchair beside a potted plant";

/**
 * Safari and every iPhone/iPad browser run on WebKit, which plays WebM
 * but ignores its transparency (the background turns black). They get the still image.
 */
function canPlayTransparentWebm() {
  if (typeof document === "undefined") return false;
  const ua = navigator.userAgent;
  const isWebKitOnly = /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg|Android/.test(ua);
  if (isWebKitOnly) return false;
  return document.createElement("video").canPlayType('video/webm; codecs="vp9"') !== "";
}

/**
 * Home page portrait: a short looping clip with a transparent background
 * (she breathes, blinks and smiles, her hair moves, the puppy wags its tail).
 * Falls back to the still image on Safari/iOS, when motion is reduced, or if the video fails.
 */
export default function HeroPortrait({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const [videoOk, setVideoOk] = useState(canPlayTransparentWebm);

  if (reduceMotion || !videoOk) {
    return <img src={heroImage} alt={ALT} className={className} />;
  }

  return (
    <video
      src={heroVideo}
      poster={heroImage}
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      role="img"
      aria-label={ALT}
      className={className}
      onError={() => setVideoOk(false)}
    />
  );
}
