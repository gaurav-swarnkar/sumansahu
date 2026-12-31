import { useEffect, useRef, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload } from "@fortawesome/free-solid-svg-icons";
import JourneyCarousel from "../components/JourneyCarousel";
import SectionShell from "../components/SectionShell";
import { Deck, Reveal, Slide, gutter } from "../components/slides";
import { education, workExperience } from "../data/about";
import { pages } from "../data/seo";
import { usePageMeta } from "../lib/usePageMeta";
import awardVideo from "../assets/videos/about/award.mp4";

/*
 * My Journey (/about): same frame as a project page (components/SectionShell.tsx),
 * with one full-screen slide per section. Text lives in src/data/about.ts.
 */

const sections = [
  { id: "summary", label: "Summary" },
  { id: "work-experience", label: "Work experience" },
  { id: "education", label: "Education" },
  { id: "achievements", label: "Achievements" },
];

const resume = `${import.meta.env.BASE_URL}resume.pdf`;
const padding = `py-12 lg:py-[calc(76*var(--y))] ${gutter}`;

function ResumeButton({ className, children }: { className: string; children: ReactNode }) {
  return (
    <a
      href={resume}
      download
      className={`group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full font-semibold transition-colors ${className}`}
    >
      <FontAwesomeIcon icon={faDownload} className="size-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
      {children}
    </a>
  );
}

function Summary() {
  return (
    <Slide id="summary" label="Summary" className="bg-white text-ink">
      <div className="h-[calc(100svh-7rem)] min-h-[440px] lg:h-[max(100svh,calc(810*var(--y)))]">
        <JourneyCarousel />
      </div>
    </Slide>
  );
}

function WorkExperience() {
  return (
    <Slide id="work-experience" label="Work experience" className="bg-white text-ink">
      <div className={`flex flex-col gap-8 lg:min-h-[calc(810*var(--y))] lg:justify-between lg:gap-[calc(40*var(--y))] ${padding}`}>
        <Reveal className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="lt-headline">Work experience</h1>
          </div>
          <ResumeButton className="bg-brand px-5 py-3 text-sm text-white hover:bg-brand-600">Download resume</ResumeButton>
        </Reveal>
        <div>
          {workExperience.map((job, i) => (
            <Reveal
              key={job.id}
              delay={i * 0.1}
              className="grid gap-3 border-t border-ink/15 py-7 lg:grid-cols-[calc(280*var(--x))_calc(360*var(--x))_1fr] lg:gap-[calc(32*var(--x))] lg:py-[calc(32*var(--y))]"
            >
              <div>
                <p className="lt-label text-ink">{job.duration}</p>
                <p className="lt-label mt-1 text-muted">{job.location}</p>
              </div>
              <div>
                <h2 className="lt-subtitle">{job.company}</h2>
                <p className="lt-body mt-1 text-brand">{job.role}</p>
              </div>
              <ul className="grid gap-2 lg:gap-[calc(8*var(--y))]">
                {job.points.map((point) => (
                  <li key={point} className="lt-body text-ink-soft">
                    {point}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </Slide>
  );
}

function Education() {
  return (
    <Slide id="education" label="Education" className="bg-cream text-ink">
      <div className={`flex flex-col gap-8 lg:min-h-[calc(810*var(--y))] lg:justify-between lg:gap-[calc(40*var(--y))] ${padding}`}>
        <Reveal>
          <h2 className="lt-headline">Education</h2>
        </Reveal>
        <div className="grid flex-1 gap-5 lg:grid-cols-2 lg:gap-[calc(24*var(--x))]">
          {education.map((edu, i) => (
            <Reveal key={edu.id} delay={i * 0.1} className="flex flex-col overflow-hidden rounded-2xl bg-[#faf7f2] lg:flex-row">
              <img src={edu.image} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover object-[50%_65%] lg:aspect-auto lg:w-[46%]" />
              <div className="flex flex-1 flex-col justify-between gap-6 p-6 lg:p-[calc(32*var(--u))]">
                <p className="lt-label text-brand">{edu.duration}</p>
                <div>
                  <h3 className="lt-subtitle">{edu.degree}</h3>
                  <p className="lt-label mt-2 text-muted">{edu.institution}</p>
                  <p className="lt-body mt-4 text-ink-soft lg:mt-[calc(18*var(--y))]">{edu.description}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Slide>
  );
}

function Achievements() {
  // the clip only plays while it is on screen
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {});
      else el.pause();
    }, { threshold: 0.3 });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  return (
    <Slide id="achievements" label="Achievements" className="bg-[#c9c9c9] text-ink">
      <video ref={video} src={awardVideo} loop muted playsInline preload="metadata" aria-label="Suman holding the framed Service Award" className="aspect-[4/3] w-full object-cover object-[28%_50%] lg:absolute lg:inset-0 lg:aspect-auto lg:h-full" />
      <div className="relative bg-white px-5 py-10 min-[672px]:px-10 lg:absolute lg:right-[calc(48*var(--x))] lg:bottom-[calc(48*var(--y))] lg:w-[calc(430*var(--u))] lg:rounded-2xl lg:p-[calc(36*var(--u))]">
        <h2 className="lt-headline">Service Award</h2>
        <p className="lt-label mt-3 text-muted">Polynomial.ai, 2023–24</p>
        <p className="lt-body mt-4 text-ink-soft lg:mt-[calc(18*var(--y))]">Recognized for outstanding contribution and innovation in product design and user experience.</p>
      </div>
    </Slide>
  );
}

export default function AboutPage() {
  usePageMeta(pages["/about"], "/about");
  return (
    <SectionShell
      title="My Journey"
      sections={sections}
      back={{ to: "/", label: "Back to home" }}
      slides
      menuFooter={<ResumeButton className="bg-brand px-5 py-3 text-sm text-white hover:bg-brand-600">Download resume</ResumeButton>}
      mobileAction={<ResumeButton className="bg-white px-4 py-2 text-sm text-brand">Resume</ResumeButton>}
    >
      {({ mobileNav, stickyTabs }) => (
        <>
          <div className="bg-brand-700 px-4 py-3 lg:hidden">{mobileNav}</div>
          <div className="sticky top-0 z-30 lg:hidden">{stickyTabs}</div>
          <Deck>
            <Summary />
            <WorkExperience />
            <Education />
            <Achievements />
          </Deck>
        </>
      )}
    </SectionShell>
  );
}
