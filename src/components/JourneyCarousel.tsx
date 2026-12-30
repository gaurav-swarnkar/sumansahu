import { useEffect, useState, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlay, faPause, faVolumeMute, faVolumeHigh } from "@fortawesome/free-solid-svg-icons";
import { journeyTimeline } from "../data/about";
import journey1 from "../assets/videos/about/journey-1.mp4";
import journey2 from "../assets/videos/about/journey-2.mp4";
import journey3 from "../assets/videos/about/journey-3.mp4";
import journey4 from "../assets/videos/about/journey-4.mp4";
import journey5 from "../assets/videos/about/journey-5.mp4";
import journey6 from "../assets/videos/about/journey-6.mp4";
import journey7 from "../assets/videos/about/journey-7.mp4";

// Journey videos (one per slide), in src/assets/videos/about/
const slides = [journey1, journey2, journey3, journey4, journey5, journey6, journey7];

const SLIDE_DURATION_MS = 6000;

function ArrowForward({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none">
      <path
        d="M16 25.333 14.133 23.4l6-6H6.667v-2.8H20.133l-6-6L16 6.667 25.333 16 16 25.333Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function JourneyCarousel() {
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Pause while the visitor is on another section of the page
  const rootRef = useRef<HTMLDivElement>(null);
  const [isOnScreen, setIsOnScreen] = useState(true);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const watch = new IntersectionObserver(([entry]) => setIsOnScreen(entry.isIntersecting), { threshold: 0.3 });
    watch.observe(root);
    return () => watch.disconnect();
  }, []);
  // The visitor's own choice, kept apart from the scroll and hover pauses
  const [isHovered, setIsHovered] = useState(false);
  const isRunning = isPlaying && isOnScreen && !isHovered;

  const goTo = (i: number) =>
    setIndex(((i % journeyTimeline.length) + journeyTimeline.length) % journeyTimeline.length);

  const slide = journeyTimeline[index];
  
  // Map videos to slides
  const videoSrc = slides[index] || slides[0]; // Fallback to first video

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % journeyTimeline.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [index, isRunning]);

  // Control video playback based on whether it should run and video readiness
  useEffect(() => {
    if (videoRef.current) {
      if (isRunning && isVideoReady) {
        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            // Playback failed, pause and wait for user interaction
            videoRef.current?.pause();
          });
        }
      } else {
        videoRef.current.pause();
      }
    }
  }, [isRunning, isVideoReady]);

  // Reset video ready state when video source changes
  useEffect(() => {
    setIsVideoReady(false);
  }, [videoSrc]);

  // Sync muted state with video element
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const handleVideoCanPlay = () => {
    setIsVideoReady(true);
  };

  const handleVideoLoadStart = () => {
    // Pause when loading starts
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  const handleVideoSeeking = () => {
    // Pause during seeking/buffering
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  return (
    <div ref={rootRef} className="relative h-full w-full overflow-hidden bg-white">
      {/* Video backdrop */}
      <video
        ref={videoRef}
        key={videoSrc}
        autoPlay
        loop
        playsInline
        preload="auto"
        muted={isMuted}
        onCanPlay={handleVideoCanPlay}
        onLoadStart={handleVideoLoadStart}
        onSeeking={handleVideoSeeking}
        className="absolute inset-0 h-full w-full object-cover object-[72%_50%] lg:object-center"
      >
        <source src={videoSrc} type="video/mp4" />
      </video>

      {/* scrims for text readability over video */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/70 to-transparent" />

      {/* Header: progress bars and controls inline */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-5 max-sm:flex-col max-sm:items-stretch sm:p-8 lg:px-[calc(80*var(--x))]">
        {/* story-style progress bars */}
        <div className="flex flex-1 gap-1.5">
          {journeyTimeline.map((stage, i) => (
            <div
              key={stage.id}
              className="h-[3px] flex-1 overflow-hidden rounded-full bg-ink/15"
            >
              {i === index && (
                <motion.div
                  key={isRunning ? "playing" : "paused"}
                  className="h-full bg-brand"
                  initial={{ width: "0%" }}
                  animate={{ width: isRunning ? "100%" : "35%" }}
                  transition={{
                    duration: isRunning ? SLIDE_DURATION_MS / 1000 : 0.2,
                    ease: "linear",
                  }}
                />
              )}
              {i < index && <div className="h-full w-full bg-brand" />}
            </div>
          ))}
        </div>

        {/* transport controls - larger and inline */}
        <div className="flex items-center justify-end gap-2 sm:gap-3">
          <button
            onClick={() => goTo(index - 1)}
            aria-label="Previous stage"
            className="flex size-12 items-center justify-center rounded-full bg-white/70 text-ink backdrop-blur-sm transition-colors hover:bg-white"
          >
            <ArrowForward className="size-5 rotate-180" />
          </button>
          <button
            onClick={() => setIsPlaying((playing) => !playing)}
            aria-label={isPlaying ? "Pause carousel" : "Play carousel"}
            className="flex size-12 items-center justify-center rounded-full bg-white/70 text-ink backdrop-blur-sm transition-colors hover:bg-white"
          >
            <FontAwesomeIcon icon={isPlaying ? faPause : faPlay} className="size-4" />
          </button>
          <button
            onClick={() => setIsMuted((muted) => !muted)}
            aria-label={isMuted ? "Unmute video" : "Mute video"}
            title={isMuted ? "🔊 Click to unmute audio" : "🔇 Click to mute audio"}
            className="flex size-12 items-center justify-center rounded-full bg-white/70 text-ink backdrop-blur-sm transition-colors hover:bg-white"
          >
            <FontAwesomeIcon icon={isMuted ? faVolumeMute : faVolumeHigh} className="size-4" />
          </button>
          <button
            onClick={() => goTo(index + 1)}
            aria-label="Next stage"
            className="flex size-12 items-center justify-center rounded-full bg-white/70 text-ink backdrop-blur-sm transition-colors hover:bg-white"
          >
            <ArrowForward className="size-5" />
          </button>
        </div>
      </div>

      {/* caption: year as title, one line beneath - at bottom */}
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="absolute inset-x-0 bottom-0 space-y-2 px-5 pb-8 sm:p-10 lg:px-[calc(80*var(--x))] lg:pb-[calc(76*var(--y))]"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div className="w-fit rounded-2xl bg-white/95 px-6 py-5 lg:px-[calc(32*var(--u))] lg:py-[calc(28*var(--u))]">
            <h3 className="lt-headline text-ink">
              {slide.year}
            </h3>
            <p className="lt-body mt-2 max-w-[34em] text-ink-soft">
              {slide.description}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>


    </div>
  );
}
