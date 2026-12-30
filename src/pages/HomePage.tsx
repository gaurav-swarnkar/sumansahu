import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faComment } from "@fortawesome/free-solid-svg-icons";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ConnectButton from "../components/ConnectButton";
import HeroScene from "../components/HeroScene";
import { brightHome, useBrightColours } from "../lib/theme";
import { useSplitVariants } from "../lib/transitions";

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

const fade: Variants = {
  hidden: { opacity: 0, y: -8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.25 } },
};

/** Small contact button in the top row. Its bubble nods every few seconds. */
function ConnectPill({ onClick }: { onClick: () => void }) {
  const still = useReducedMotion();
  return (
    <button
      onClick={onClick}
      className="group pointer-events-auto relative flex h-8 items-center gap-2 rounded-full border border-rose/35 px-3 text-[13px] font-medium leading-none text-ink transition-colors duration-300 after:absolute after:-inset-1.5 hover:border-brand hover:bg-brand hover:text-white"
    >
      <motion.span
        aria-hidden="true"
        className="flex text-rose transition-colors duration-300 group-hover:text-white"
        animate={still ? undefined : { rotate: [0, -14, 11, -7, 0], scale: [1, 1.18, 1.12, 1.05, 1] }}
        transition={{ duration: 0.9, delay: 2, repeat: Infinity, repeatDelay: 4.5, ease: "easeInOut" }}
      >
        <FontAwesomeIcon icon={faComment} className="text-[13px]" />
      </motion.span>
      Let's connect
    </button>
  );
}

function Headline({ className = "" }: { className?: string }) {
  return (
    <h1 className={`font-semibold text-ink-soft ${className}`}>
      Designing Intelligent <span className="text-rose">Product Experiences</span>
    </h1>
  );
}

/** Main action: filled pill. */
function PrimaryCta({ label, onClick, className = "" }: { label: string; onClick: () => void; className?: string }) {
  return (
    <button
      onClick={onClick}
      className={`group flex items-center justify-center gap-4 rounded-full bg-brand font-medium leading-none tracking-tight text-white transition-colors duration-300 hover:bg-brand-600 ${className}`}
    >
      {label}
      <ArrowForward className="size-5 shrink-0 transition-transform duration-300 group-hover:-rotate-45" />
    </button>
  );
}

/** Quiet action: text only, underlined on hover. */
function TertiaryCta({ label, onClick, className = "" }: { label: string; onClick: () => void; className?: string }) {
  return (
    <button
      onClick={onClick}
      className={`group flex items-center justify-center gap-2 font-medium leading-none tracking-tight text-rose underline-offset-8 hover:underline ${className}`}
    >
      {label}
      <ArrowForward className="size-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
    </button>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  useBrightColours(brightHome);
  const split = useSplitVariants();
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <section className="relative flex h-screen w-full flex-col overflow-hidden bg-night">
      {/* Top row: the name as a plain wordmark, and the contact button on the same line */}
      <motion.header
        variants={fade}
        className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 pt-5 lg:pl-[74px] lg:pr-16 lg:pt-10"
      >
        <p className="text-[17px] font-semibold leading-7 tracking-tight text-ink lg:text-[20px]">Suman Sahu</p>
        <ConnectPill onClick={() => setContactOpen(true)} />
      </motion.header>

      {/* DESKTOP: copy on the left, 3D scene on the right */}
      <div className="relative z-10 hidden h-full w-full grid-cols-[1.08fr_1fr] lg:grid">
        <motion.div variants={split.left} className="relative flex flex-col justify-center pl-[74px]">
          <Headline className="max-w-[900px] text-[clamp(24px,4vw,70px)] leading-tight" />
          <div className="mt-10 flex items-center gap-10">
            <PrimaryCta label="Project Stories" onClick={() => navigate("/projects")} className="h-16 w-[224px] text-[20px]" />
            <TertiaryCta label="My Journey" onClick={() => navigate("/about")} className="h-16 text-[20px]" />
          </div>
        </motion.div>

        {/* 3D scene, straight on the page background */}
        <motion.div variants={split.right} className="relative flex min-h-0 min-w-0 items-center justify-center py-10 pr-10">
          <HeroScene theme={brightHome ? "light" : "dark"} className="h-full max-h-[860px] w-full" />
        </motion.div>
      </div>

      <ConnectButton hotspot={false} desktopButton={false} mobileButton={false} open={contactOpen} onOpenChange={setContactOpen} />

      {/* MOBILE: headline and 3D scene stacked, actions fixed at the bottom */}
      <div className="relative z-10 flex h-full w-full flex-col lg:hidden">
        <motion.div variants={split.left} className="shrink-0 px-4 pb-4 pt-[52px]">
          <Headline className="mt-[5vh] text-center text-[clamp(28px,9vw,44px)] leading-snug" />
        </motion.div>
        <motion.div variants={split.right} className="relative flex min-h-0 w-full flex-1 items-center justify-center pb-24">
          <HeroScene theme={brightHome ? "light" : "dark"} className="h-full w-full" />
        </motion.div>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-3 border-t border-ink/10 bg-surface p-4 lg:hidden">
        <PrimaryCta label="Project Stories" onClick={() => navigate("/projects")} className="h-[52px] flex-1 text-sm" />
        <TertiaryCta label="My Journey" onClick={() => navigate("/about")} className="h-[52px] flex-1 text-sm" />
      </div>
    </section>
  );
}
