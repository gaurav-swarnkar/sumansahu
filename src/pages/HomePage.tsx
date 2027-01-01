import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faComment } from "@fortawesome/free-solid-svg-icons";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { useState } from "react";
import { Link } from "react-router-dom";
import ContactPanel from "../components/ContactPanel";
import HeroScene from "../components/HeroScene";
import SiteMenu from "../components/SiteMenu";
import { pages } from "../data/seo";
import { usePageMeta } from "../lib/usePageMeta";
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
      className="group pointer-events-auto relative flex h-8 items-center gap-2 rounded-full border border-rose/35 px-3 text-[13px] font-medium leading-none text-ink lg:h-10 lg:px-4 lg:text-[15px] transition-colors duration-300 after:absolute after:-inset-1.5 hover:border-brand hover:bg-brand hover:text-white"
    >
      <motion.span
        aria-hidden="true"
        className="flex text-rose transition-colors duration-300 group-hover:text-white"
        animate={still ? undefined : { rotate: [0, -14, 11, -7, 0], scale: [1, 1.18, 1.12, 1.05, 1] }}
        transition={{ duration: 0.9, delay: 2, repeat: Infinity, repeatDelay: 4.5, ease: "easeInOut" }}
      >
        <FontAwesomeIcon icon={faComment} className="text-[13px] lg:text-[15px]" />
      </motion.span>
      Let's connect
    </button>
  );
}

function Headline({ className = "" }: { className?: string }) {
  return (
    <h1 className={`font-normal text-title ${className}`}>
      Designing Intelligent <span className="block font-bold text-title-strong">Product Experiences</span>
    </h1>
  );
}

/** Main action: filled pill. */
function PrimaryCta({ label, to, className = "" }: { label: string; to: string; className?: string }) {
  return (
    <Link
      to={to}
      className={`group flex items-center justify-center gap-2.5 rounded-full bg-brand font-medium leading-none tracking-tight text-white transition-colors duration-300 hover:bg-brand-600 ${className}`}
    >
      {label}
      <ArrowForward className="size-4 shrink-0 transition-transform duration-300 group-hover:-rotate-45" />
    </Link>
  );
}

/** Quiet action: text only, underlined on hover. */
function TertiaryCta({ label, to, className = "" }: { label: string; to: string; className?: string }) {
  return (
    <Link
      to={to}
      className={`group flex items-center justify-center gap-2 font-medium leading-none tracking-tight text-rose underline-offset-8 hover:underline ${className}`}
    >
      {label}
      <ArrowForward className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
    </Link>
  );
}

export default function HomePage() {
  usePageMeta(pages["/"], "/");
  const split = useSplitVariants();
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <section data-fit-screen className="relative flex h-dvh w-full flex-col overflow-hidden bg-page">
      {/* Top row: the name as a plain wordmark, and the contact button on the same line */}
      <motion.header
        variants={fade}
        className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 pt-5 lg:pl-[74px] lg:pr-16 lg:pt-10"
      >
        <p className="text-[17px] font-semibold leading-7 tracking-tight text-ink lg:text-[22px]">Suman Sahu</p>
        <div className="flex items-center gap-3">
          <ConnectPill onClick={() => setContactOpen(true)} />
          <SiteMenu />
        </div>
      </motion.header>

      {/* DESKTOP: copy on the left, 3D scene on the right */}
      <div className="relative z-10 hidden h-full w-full grid-cols-[1.08fr_1fr] lg:grid">
        <motion.div variants={split.left} className="relative flex flex-col justify-center pl-[74px]">
          <Headline className="max-w-[820px] text-[clamp(36px,3.55vw,72px)] leading-[1.15] tracking-tight" />
          <div className="mt-[clamp(28px,2vw,40px)] flex items-center gap-8">
            <PrimaryCta label="Project Stories" to="/projects" className="h-[clamp(48px,2.9vw,56px)] px-[clamp(22px,1.5vw,28px)] text-[clamp(16px,0.94vw,18px)]" />
            <TertiaryCta label="My Journey" to="/about" className="h-[clamp(48px,2.9vw,56px)] text-[clamp(16px,0.94vw,18px)]" />
          </div>
        </motion.div>

        {/* 3D scene, straight on the page background */}
        <motion.div variants={split.right} className="relative flex min-h-0 min-w-0 items-center justify-center py-10 pr-10">
          <HeroScene className="h-full max-h-[860px] w-full" />
        </motion.div>
      </div>

      <ContactPanel open={contactOpen} onClose={() => setContactOpen(false)} />

      {/* MOBILE: headline and 3D scene stacked, actions fixed at the bottom */}
      <div className="relative z-10 flex h-full w-full flex-col lg:hidden">
        <motion.div variants={split.left} className="shrink-0 px-4 pb-4 pt-[52px]">
          <Headline className="mt-[5vh] text-center text-[clamp(22px,6.8vw,34px)] leading-[1.15] tracking-tight" />
        </motion.div>
        <motion.div variants={split.right} className="relative flex min-h-0 w-full flex-1 items-center justify-center pb-24">
          <HeroScene className="h-full w-full" />
        </motion.div>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-3 border-t border-ink/10 bg-surface px-4 py-3 lg:hidden">
        <PrimaryCta label="Project Stories" to="/projects" className="h-11 flex-1 text-[13px]" />
        <TertiaryCta label="My Journey" to="/about" className="h-11 flex-1 text-[13px]" />
      </div>
    </section>
  );
}
