import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import ConnectButton from "../components/ConnectButton";
import HeroPortrait from "../components/HeroPortrait";
import { PurplePanelAmbient } from "../components/HeroAmbient";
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

/** The name, set as a plain wordmark in the top left corner. */
function Wordmark({ className = "" }: { className?: string }) {
  return <p className={`font-semibold leading-none tracking-tight text-ink ${className}`}>Suman Sahu</p>;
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
  const split = useSplitVariants();

  return (
    <section className="relative flex h-screen w-full flex-col overflow-hidden bg-night">
      {/* DESKTOP: copy on the left, portrait panel on the right */}
      <div className="relative z-10 hidden h-full w-full grid-cols-[1.5fr_1fr] lg:grid">
        <motion.div variants={split.left} className="relative flex flex-col justify-center pl-[74px] pr-16">
          <Wordmark className="absolute left-[74px] top-12 text-[26px]" />
          <Headline className="max-w-[900px] text-[clamp(24px,4vw,70px)] leading-tight" />
          <div className="mt-10 flex items-center gap-10">
            <PrimaryCta label="Project Stories" onClick={() => navigate("/projects")} className="h-16 w-[224px] text-[20px]" />
            <TertiaryCta label="My Journey" onClick={() => navigate("/about")} className="h-16 text-[20px]" />
          </div>
        </motion.div>

        {/* right image panel */}
        <motion.div variants={split.right}
          className="relative h-full w-full midnight-wash"
        >
          <div className="absolute right-0 top-0 h-full w-full midnight-wash" />
          <PurplePanelAmbient />
          <div className="absolute right-[21%] top-[7%] h-[86%] w-[80%] border-4 border-white" />
          <HeroPortrait className="absolute bottom-0 right-[24%] h-[100%] w-auto object-contain drop-shadow-2xl" />
        </motion.div>
      </div>

      <ConnectButton />

      {/* MOBILE: wordmark, headline and portrait stacked, actions fixed at the bottom */}
      <div className="relative z-10 flex h-full w-full flex-col lg:hidden">
        <motion.div variants={split.left} className="shrink-0 px-4 pb-4 pt-8">
          <Wordmark className="text-[22px]" />
          <Headline className="mt-[5vh] text-center text-[clamp(28px,9vw,44px)] leading-snug" />
        </motion.div>
        <motion.div variants={split.right} className="relative flex min-h-0 w-full flex-1 items-center justify-center pb-24">
          <HeroPortrait className="h-auto max-h-full w-full object-contain drop-shadow-2xl" />
        </motion.div>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-3 border-t border-ink/10 bg-surface p-4 lg:hidden">
        <PrimaryCta label="Project Stories" onClick={() => navigate("/projects")} className="h-[52px] flex-1 text-sm" />
        <TertiaryCta label="My Journey" onClick={() => navigate("/about")} className="h-[52px] flex-1 text-sm" />
      </div>
    </section>
  );
}
