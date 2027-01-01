import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import PrototypeShowcase from "../../components/PrototypeShowcase";
import { Deck, Reveal, Slide, gutter } from "../../components/slides";
import { projectBackgrounds } from "../../data/projectThemes";
import { usePageReady } from "../../lib/pageReady";
import coverWeek from "../../assets/images/projects/study-planner/sections/cover-week.webp";
import student1 from "../../assets/images/projects/study-planner/sections/student-1.webp";
import student2 from "../../assets/images/projects/study-planner/sections/student-2.webp";
import student3 from "../../assets/images/projects/study-planner/sections/student-3.webp";
import overplanning1 from "../../assets/images/projects/study-planner/sections/solution/overplanning-1.webp";
import overplanning2 from "../../assets/images/projects/study-planner/sections/solution/overplanning-2.webp";
import overplanning3 from "../../assets/images/projects/study-planner/sections/solution/overplanning-3.webp";
import fit1 from "../../assets/images/projects/study-planner/sections/solution/plan-action-fit-1.webp";
import fit2 from "../../assets/images/projects/study-planner/sections/solution/plan-action-fit-2.webp";
import fit3 from "../../assets/images/projects/study-planner/sections/solution/plan-action-fit-3.webp";
import flexibility1 from "../../assets/images/projects/study-planner/sections/solution/flexibility-1.webp";
import flexibility2 from "../../assets/images/projects/study-planner/sections/solution/flexibility-2.webp";
import flexibility3 from "../../assets/images/projects/study-planner/sections/solution/flexibility-3.webp";
import recovery1 from "../../assets/images/projects/study-planner/sections/solution/recovery-1.webp";
import recovery2 from "../../assets/images/projects/study-planner/sections/solution/recovery-2.webp";
import recovery3 from "../../assets/images/projects/study-planner/sections/solution/recovery-3.webp";
import momentum1 from "../../assets/images/projects/study-planner/sections/solution/momentum-1.webp";
import momentum2 from "../../assets/images/projects/study-planner/sections/solution/momentum-2.webp";

/*
 * 01 · Study Planner as a short presentation: 13 slides, one idea each.
 * Slide ids match the menu in src/data/projects.ts. Slide layout, sizing and text
 * styles: src/components/slides.tsx. The long page it replaced is StudyPlannerV2.tsx,
 * at /project/study-planner?v=2.
 */

const EASE = [0.22, 1, 0.36, 1] as const;
const padding = `py-12 lg:py-[calc(76*var(--y))] ${gutter}`;
const bigNumber = "font-lt-display font-bold leading-none tracking-[-0.035em]";

/* ---------- 01 · Cover ---------- */

function Cover() {
  // hold the opening animation until the loader has gone
  const ready = usePageReady();
  return (
    <Slide id="overview" label="Overview" className="banner-colors text-white">
      <div aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: projectBackgrounds["study-planner"] }} />
      <div className={`relative flex flex-col pb-10 pt-10 lg:min-h-[calc(810*var(--y))] lg:py-[calc(76*var(--y))] ${gutter}`}>
        <p className="lt-label">Personalized AI Study Planner</p>
        <h1 className="lt-headline mt-4 lg:mt-[calc(20*var(--y))] lg:max-w-[calc(700*var(--u))]">Study plans students actually follow.</h1>
        <p className="lt-lead mt-4 max-w-[26em] text-white/85 lg:mt-[calc(18*var(--y))]">An AI study buddy that fits exam prep into a student's real week.</p>
        <motion.img
          src={coverWeek}
          alt="Notsi, the study buddy, moving two missed sessions to free slots in the student's week"
          data-no-skeleton
          className="my-8 aspect-[1372/720] w-full lg:absolute lg:bottom-[calc(52*var(--y))] lg:right-[calc(56*var(--x))] lg:my-0 lg:w-[calc(880*var(--u))]"
          initial={{ opacity: 0, y: 40 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.9, delay: 0.25, ease: EASE }}
        />
        <p className="lt-label lg:mt-auto">
          Suman Sahu
          <br />
          Product Designer | Polynomial.ai
          <br />
          For Notesight
        </p>
      </div>
    </Slide>
  );
}

/* ---------- 02 · The problem ---------- */

const problems = [
  { value: "1 in 10", text: "students were still learning on Day\u00a07" },
  { value: "<3 min", text: "average session time by Day\u00a07" },
  { value: "97%", text: "came back only when prompted" },
];

function Problem() {
  return (
    <Slide id="the-problem" label="The problem">
      <div className={`flex flex-col gap-10 lg:min-h-[calc(810*var(--y))] lg:justify-between ${padding}`}>
        <Reveal>
          <h2 className="lt-headline lg:max-w-[calc(900*var(--u))]">Having a study plan didn't mean following it.</h2>
        </Reveal>
        <div className="grid gap-8 min-[672px]:grid-cols-3 lg:gap-[calc(40*var(--x))]">
          {problems.map((item, i) => (
            <Reveal key={item.value} delay={i * 0.1} className="border-t-2 border-brand pt-5 lg:pt-[calc(24*var(--y))]">
              <p className={`${bigNumber} text-[length:max(calc(48*var(--m)),calc(96*var(--u)))] text-ink`}>{item.value}</p>
              <p className="lt-lead mt-3 text-ink-soft lg:mt-[calc(18*var(--y))] lg:max-w-[calc(300*var(--u))]">{item.text}</p>
            </Reveal>
          ))}
        </div>
        <Reveal className="flex flex-wrap items-baseline gap-x-4 gap-y-1 rounded-2xl bg-cream px-6 py-5 lg:px-[calc(32*var(--x))] lg:py-[calc(26*var(--y))]">
          <p className="lt-label text-brand">The goal</p>
          <p className="lt-subtitle text-ink">Lift Day-7 retention from 10% to 25%.</p>
        </Reveal>
      </div>
    </Slide>
  );
}

/* ---------- 03 · The students ---------- */

const students = [
  { name: "The Overwhelmed Planner", quote: "I know I need to study, but I don't know how to fit everything in.", image: student1, alt: "Student leaning on one hand beside a tall pile of textbooks" },
  { name: "The Inconsistent Learner", quote: "I start with motivation, but I can't keep the routine going.", image: student2, alt: "Tired student writing in a notebook next to a note that says I'll start tomorrow" },
  { name: "The Goal-Driven Achiever", quote: "I know where I want to go. Help me get there efficiently.", image: student3, alt: "Smiling student at a laptop next to a note that says big goals" },
];

function Students() {
  return (
    <Slide id="the-students" label="The students">
      <div className={`flex flex-col gap-8 lg:min-h-[calc(810*var(--y))] lg:justify-between ${padding} lg:pb-0`}>
        <Reveal>
          <h2 className="lt-headline">Different goals, same struggle.</h2>
        </Reveal>
        <div className="grid gap-10 min-[672px]:grid-cols-3 min-[672px]:gap-6 lg:gap-[calc(40*var(--x))]">
          {students.map((s, i) => (
            <Reveal key={s.name} delay={i * 0.1} className="flex flex-col">
              <p className="font-lt-display text-[length:max(calc(22*var(--m)),calc(36*var(--u)))] font-semibold leading-[1.2] tracking-[-0.015em] text-ink lg:min-h-[calc(188*var(--u))]">“{s.quote}”</p>
              <p className="lt-label mt-3 text-brand lg:mt-0">{s.name}</p>
              {/* the pictures have empty space at the top, so only the lower part shows */}
              <img src={s.image} alt={s.alt} loading="lazy" className="mt-2 aspect-[600/440] w-full object-cover object-bottom lg:mt-[calc(8*var(--y))]" />
            </Reveal>
          ))}
        </div>
      </div>
    </Slide>
  );
}

/* ---------- 04 · Planning habits ---------- */

const habits = [
  { share: 45, name: "Plan what fits, then adapt", outcome: "Stayed the longest" },
  { share: 33, name: "Juggle several subjects at once", outcome: "Steady engagement" },
  { share: 22, name: "Plan far ahead", outcome: "Dropped off more" },
];

function Habits() {
  return (
    <Slide id="planning-habits" label="Planning habits" className="bg-cream text-ink">
      <div className={`flex flex-col gap-10 lg:min-h-[calc(810*var(--y))] lg:justify-between ${padding}`}>
        <Reveal>
          <h2 className="lt-headline lg:max-w-[calc(900*var(--u))]">Students who planned realistically stayed longer.</h2>
        </Reveal>
        <div className="grid gap-8 lg:gap-[calc(38*var(--y))]">
          {habits.map((h, i) => (
            <Reveal key={h.name} delay={i * 0.1}>
              <div className="flex items-baseline justify-between gap-4">
                <p className="lt-subtitle">{h.name}</p>
                <p className="lt-body text-right text-ink-soft">{h.outcome}</p>
              </div>
              <div className="mt-3 flex items-center gap-4 lg:mt-[calc(12*var(--y))] lg:gap-[calc(20*var(--x))]">
                <div className="flex-1">
                  <motion.div
                    className={`h-8 origin-left rounded-r-[4px] lg:h-[calc(48*var(--y))] ${i === 0 ? "bg-brand" : "bg-taupe-light"}`}
                    style={{ width: `${(h.share / 45) * 100}%` }}
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, delay: 0.15 + i * 0.1, ease: EASE }}
                  />
                </div>
                <p className={`${bigNumber} w-[2.2em] text-right text-[length:max(calc(30*var(--m)),calc(48*var(--u)))]`}>{h.share}%</p>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="lt-label text-muted">Share of 620 retained students</p>
      </div>
    </Slide>
  );
}

/* ---------- 05 · Five gaps ---------- */

const gaps = [
  { title: "Overplanning", text: "Targets set too far ahead and too high." },
  { title: "Poor fit", text: "The workload doesn't match the day." },
  { title: "No flexibility", text: "Plans break when life changes." },
  { title: "Weak recovery", text: "One missed session derails the week." },
  { title: "Lost momentum", text: "Nothing makes the habit stick." },
];

function Gaps() {
  return (
    <Slide id="five-gaps" label="Five gaps">
      <div className={`grid gap-10 lg:min-h-[calc(810*var(--y))] lg:grid-cols-[calc(500*var(--x))_1fr] lg:gap-[calc(80*var(--x))] ${padding}`}>
        <Reveal className="flex flex-col justify-between gap-8">
          <div>
            <h2 className="lt-headline">Five gaps between planning and doing.</h2>
          </div>
          <div className="flex gap-10 lg:gap-[calc(56*var(--x))]">
            {[
              { value: "12", text: "students interviewed" },
              { value: "7", text: "competitors reviewed" },
            ].map((n) => (
              <div key={n.text}>
                <p className={`${bigNumber} text-[length:max(calc(40*var(--m)),calc(72*var(--u)))]`}>{n.value}</p>
                <p className="lt-body mt-2 text-ink-soft">{n.text}</p>
              </div>
            ))}
          </div>
        </Reveal>
        <ol className="flex flex-col justify-between">
          {gaps.map((gap, i) => (
            <li key={gap.title} className="border-t border-ink/15 py-5 last:border-b lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:py-0">
              <Reveal delay={i * 0.08} className="flex gap-5 lg:gap-[calc(36*var(--x))]">
                <span className="lt-subtitle w-[1.2em] text-brand">{i + 1}</span>
                <div>
                  <h3 className="lt-subtitle">{gap.title}</h3>
                  <p className="lt-body mt-1 text-ink-soft">{gap.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </Slide>
  );
}

/* ---------- 06 · The concept ---------- */

// Scores: weighted totals of the Pugh matrix in StudyPlannerV2.tsx
const concepts = [
  { title: "AI study agent", text: "Plans with the student in conversation and explains every suggestion.", score: 14 },
  { title: "Adaptive calendar", text: "A week view that adjusts as the week changes.", score: 5 },
  { title: "Guided setup", text: "A short setup before any plan is made.", score: 5 },
];

function Concept() {
  return (
    <Slide id="the-concept" label="The concept" className="bg-cream text-ink">
      <div className={`flex flex-col gap-10 lg:min-h-[calc(810*var(--y))] lg:justify-between ${padding}`}>
        <Reveal>
          <h2 className="lt-headline lg:max-w-[calc(940*var(--u))]">Three ideas, one clear winner.</h2>
        </Reveal>
        <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr_1fr] lg:gap-[calc(20*var(--x))]">
          {concepts.map((c, i) => (
            <Reveal
              key={c.title}
              delay={i * 0.1}
              className={`flex flex-col justify-between gap-8 rounded-2xl p-6 lg:min-h-[calc(390*var(--y))] lg:p-[calc(36*var(--u))] ${i === 0 ? "bg-brand-600 text-white" : "bg-white"}`}
            >
              <div className="flex items-baseline gap-3">
                <p className={`${bigNumber} text-[length:max(calc(52*var(--m)),calc(104*var(--u)))]`}>+{c.score}</p>
                {i === 0 && <p className="lt-label">Chosen</p>}
              </div>
              <div>
                <h3 className="lt-subtitle">{c.title}</h3>
                <p className={`lt-body mt-2 lg:max-w-[calc(400*var(--u))] ${i === 0 ? "text-white/90" : "text-ink-soft"}`}>{c.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="lt-label text-muted">Weighted score against the manual planner students used before</p>
      </div>
    </Slide>
  );
}

/* ---------- 07 to 11 · One solution per gap ---------- */

// Screens: 2160 x 1536 exports of the final designs
const solutions = [
  {
    id: "plans-real-time",
    gap: "Overplanning",
    title: "Plans sized to real time.",
    screens: [
      { src: overplanning1, title: "Learn the real week", text: "Students describe their week in a sentence." },
      { src: overplanning2, title: "Start light", text: "Five sessions, 30 minutes a day." },
      { src: overplanning3, title: "Win on day one", text: "A 15-minute starter quiz, not a wall of tasks." },
    ],
  },
  {
    id: "sessions-fit",
    gap: "Poor fit",
    title: "Sessions that fit the day.",
    screens: [
      { src: fit1, title: "Life goes in first", text: "Study fills the gaps around soccer and orchestra." },
      { src: fit2, title: "One next session", text: "15, 30 or 60 minutes, sized to the free slot." },
      { src: fit3, title: "Focus mode", text: "Only the question, with hints on hand." },
    ],
  },
  {
    id: "easy-changes",
    gap: "No flexibility",
    title: "Change the plan by asking.",
    screens: [
      { src: flexibility1, title: "Say it in plain words", text: "“Make Saturday lighter, I have a match.”" },
      { src: flexibility2, title: "Lighten a busy week", text: "One tap when mock tests pile up." },
      { src: flexibility3, title: "Ask from anywhere", text: "“What should I study for 20 minutes?”" },
    ],
  },
  {
    id: "missed-sessions",
    gap: "Weak recovery",
    title: "Missed sessions move, not vanish.",
    screens: [
      { src: recovery1, title: "Notice the slip", text: "“Want me to fit them back in?”" },
      { src: recovery2, title: "Suggest new slots", text: "Each one comes with the reason it works." },
      { src: recovery3, title: "One yes", text: "The week rearranges, with an undo." },
    ],
  },
  {
    id: "visible-progress",
    gap: "Lost momentum",
    title: "Progress students can see.",
    screens: [
      { src: momentum1, title: "The road to the exam", text: "“You're 68% ready.”" },
      { src: momentum2, title: "Quick wins on mobile", text: "Every finished session is celebrated." },
    ],
  },
];

function Solution({ solution, tinted }: { solution: (typeof solutions)[number]; tinted: boolean }) {
  const [active, setActive] = useState(0);
  const screen = solution.screens[active];
  return (
    <Slide id={solution.id} label={solution.title} className={tinted ? "bg-cream text-ink" : "bg-white text-ink"}>
      <div className={`grid gap-8 lg:min-h-[calc(810*var(--y))] lg:grid-cols-[calc(390*var(--x))_1fr] lg:gap-[calc(60*var(--x))] ${padding}`}>
        <Reveal className="flex flex-col justify-between gap-8">
          <div>
            <p className="lt-label text-brand">Gap: {solution.gap}</p>
            <h2 className="lt-headline mt-3 lg:mt-[calc(14*var(--y))]">{solution.title}</h2>
          </div>
          {/* pick a step to see its screen */}
          <div role="tablist" aria-label={`${solution.title} Screens`} className="flex flex-col">
            {solution.screens.map((s, i) => (
              <button
                key={s.title}
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className="group relative border-t border-ink/15 py-4 text-left last:border-b lg:py-[calc(18*var(--y))]"
              >
                {i === active && <motion.span layoutId={`${solution.id}-step`} className="absolute inset-x-0 -top-px h-0.5 bg-brand" />}
                <span className={`lt-subtitle block transition-colors ${i === active ? "text-ink" : "text-muted group-hover:text-ink"}`}>{s.title}</span>
                <span className="lt-body mt-1 block text-ink-soft">{s.text}</span>
              </button>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.1} className="flex items-center">
          <div className="relative mx-auto aspect-[2160/1536] w-full overflow-hidden rounded-xl shadow-[0_24px_60px_-24px_rgba(46,31,27,0.35)] ring-1 ring-ink/10 lg:w-[min(100%,calc(900*var(--u)))]">
            <AnimatePresence initial={false}>
              <motion.img
                key={screen.src}
                src={screen.src}
                alt={`${screen.title}. ${screen.text}`}
                loading="lazy"
                data-no-skeleton
                className="absolute inset-0 size-full object-cover"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              />
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </Slide>
  );
}

/* ---------- 12 · Impact ---------- */

const results = [
  { value: "68%", label: "Plan completion", change: "Up 32 points" },
  { value: "8–12 min", label: "Daily learning time", change: "3x more" },
  { value: "12.4K", label: "New students", change: "Up 62%" },
];

function Impact() {
  return (
    <Slide id="impact" label="Impact" className="bg-brand-600 text-white">
      <div className={`flex flex-col gap-10 lg:min-h-[calc(810*var(--y))] lg:justify-between ${padding}`}>
        <Reveal>
          <h2 className="lt-headline">More students kept coming back.</h2>
        </Reveal>
        <div className="grid gap-10 lg:grid-cols-[1fr_calc(520*var(--x))] lg:items-end lg:gap-[calc(60*var(--x))]">
          <Reveal>
            <p className={`${bigNumber} text-[length:max(calc(112*var(--m)),calc(280*var(--u)))]`}>37%</p>
            <p className="lt-subtitle mt-4 lg:mt-[calc(24*var(--y))]">Day-7 retention, up from 10%. The goal was 25%.</p>
          </Reveal>
          <div>
            {results.map((r, i) => (
              <Reveal key={r.label} delay={0.1 + i * 0.08} className="flex items-center justify-between gap-4 border-t border-white/30 py-4 lg:py-[calc(22*var(--y))]">
                <div>
                  <p className="lt-body">{r.label}</p>
                  <p className="lt-label mt-1 text-white/85">{r.change}</p>
                </div>
                <p className={`${bigNumber} whitespace-nowrap text-[length:max(calc(32*var(--m)),calc(52*var(--u)))]`}>{r.value}</p>
              </Reveal>
            ))}
          </div>
        </div>
        <p className="lt-label text-white/85">Nov 2024 – Apr 2025 compared with May – Oct 2025. Figures are proportional, not the organization's real data.</p>
      </div>
    </Slide>
  );
}

/* ---------- 13 · Try it ---------- */

const onboarding = [
  { label: "After", page: "study-planner/onboarding-after.html", caption: "Two questions, then a first plan. Try typing your own week." },
  { label: "Before", page: "study-planner/onboarding-before.html", caption: "Eight questions before any plan." },
];

function TryIt() {
  return (
    <Slide id="try-it" label="Try it">
      <div className={`grid gap-8 lg:min-h-[calc(810*var(--y))] lg:grid-cols-[calc(390*var(--x))_1fr] lg:gap-[calc(60*var(--x))] ${padding}`}>
        <Reveal>
          <h2 className="lt-headline">Plan a week with Notsi.</h2>
          <p className="lt-lead mt-4 text-ink-soft lg:mt-[calc(20*var(--y))]">This is the new onboarding, live. Click through it, then compare it with the old one.</p>
        </Reveal>
        <div className="flex items-center">
          <div className="mx-auto w-full lg:w-[min(100%,calc(780*var(--u)))]">
            <PrototypeShowcase title="Onboarding" tabs={onboarding} />
          </div>
        </div>
      </div>
    </Slide>
  );
}

export default function StudyPlanner() {
  return (
    <Deck>
      <Cover />
      <Problem />
      <Students />
      <Habits />
      <Gaps />
      <Concept />
      {solutions.map((s, i) => (
        <Solution key={s.id} solution={s} tinted={i % 2 === 1} />
      ))}
      <Impact />
      <TryIt />
    </Deck>
  );
}
