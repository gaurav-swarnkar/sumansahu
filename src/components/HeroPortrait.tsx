import { useState } from "react";
import heroImage from "../assets/images/home/hero-portrait.png";
import heroVideo from "../assets/videos/home/hero-portrait.webm";

const ALT = "Suman S., product designer, seated in a lilac armchair beside a potted plant";

/**
 * Home page portrait: a short looping clip with a transparent background
 * (she breathes, blinks and smiles, her hair moves, the puppy wags its tail).
 * The still image is shown only if the video cannot be loaded.
 */
export default function HeroPortrait({ className }: { className?: string }) {
  const [videoOk, setVideoOk] = useState(true);

  if (!videoOk) {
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
