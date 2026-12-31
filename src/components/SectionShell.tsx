import { AnimatePresence, motion } from "motion/react";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import ProjectLoader from "./ProjectLoader";
import SiteMenu from "./SiteMenu";
import { PageReadyContext, useProjectLoader } from "../lib/pageReady";
import { useSectionPaging } from "../lib/sectionPaging";
import { useSplitVariants } from "../lib/transitions";

/*
 * The frame shared by the project pages and My Journey: the thin side menu that
 * opens on hover, the loader, and the scrolling panel beside it. On phones the menu
 * becomes a breadcrumb and a row of tabs, handed to `children` to place.
 */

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

function HomeIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none">
      <path
        d="M16 4L4 14v12c0 1.1.9 2 2 2h8v-8h4v8h8c1.1 0 2-.9 2-2V14l-12-10z"
        fill="currentColor"
      />
    </svg>
  );
}

function GridIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="8" rx="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" />
      <rect x="13" y="13" width="8" height="8" rx="2" />
    </svg>
  );
}

function ChevronSmall({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type SectionShellProps = {
  /** Name shown at the top of the menu and in the phone breadcrumb. */
  title: string;
  /** Menu entries; each id is the id of a <section> in the content. */
  sections: { id: string; label: string }[];
  /** Where the back button in the menu leads. */
  back: { to: string; label: string };
  /** Full-screen slides: one scroll glides to the next section. */
  slides?: boolean;
  /** Picks the loader's look on project pages. */
  projectId?: string;
  /** Extra content under the menu entries, e.g. a download button. */
  menuFooter?: ReactNode;
  /** Small button at the right of the phone breadcrumb. */
  mobileAction?: ReactNode;
  children: (parts: { mobileNav: ReactNode; stickyTabs: ReactNode }) => ReactNode;
};

export default function SectionShell({ title, sections, back, slides = false, projectId, menuFooter, mobileAction, children }: SectionShellProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const split = useSplitVariants();

  // Go back within the site when possible; otherwise to the parent page
  const goBack = () => {
    if (location.key !== "default") navigate(-1);
    else navigate(back.to);
  };
  const [activeContent, setActiveContent] = useState(0);
  const contentPanelRef = useRef<HTMLDivElement>(null);

  // The side menu is open while the page loads, then shrinks to a strip of dots.
  // Hovering it (or tapping / tabbing into it) opens it again. The content sits beside the menu and resizes with it.
  const ready = useProjectLoader(contentPanelRef);
  const menuRef = useRef<HTMLDivElement>(null);
  const [isMenuHeld, setIsMenuHeld] = useState(false);
  const isMenuOpen = !ready || isMenuHeld;

  // Let the first collapse finish even if the mouse is already resting on the menu
  const hoverFrom = useRef(Infinity);
  useEffect(() => {
    if (!ready) return;
    setIsMenuHeld(false);
    hoverFrom.current = Date.now() + 800;
  }, [ready]);

  // Touch screens have no "mouse leave": close when tapping elsewhere
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setIsMenuHeld(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  // Scroll to section when menu item is clicked
  const sectionIds = sections.map((c) => c.id);

  // While a menu click is smooth-scrolling, keep the clicked item highlighted
  const clickLockUntil = useRef(0);

  // On desktop the content panel scrolls; on mobile the whole page does.
  const panelScrolls = () => {
    const panel = contentPanelRef.current;
    return !!panel && panel.scrollHeight > panel.clientHeight + 1 && getComputedStyle(panel).overflowY !== "visible";
  };
  const MOBILE_TABS_OFFSET = 64; // height of the sticky tab bar + breathing room

  const glideTo = useSectionPaging(contentPanelRef, slides && ready, (index) => {
    setActiveContent(index);
    clickLockUntil.current = Date.now() + 1000;
  });

  const scrollToSection = (index: number) => {
    if (slides && panelScrolls()) {
      glideTo(index);
      return;
    }
    setActiveContent(index);
    clickLockUntil.current = Date.now() + 1000;
    const sectionId = sectionIds[index];
    const element = contentPanelRef.current?.querySelector(`#${sectionId}`);
    if (!element) return;
    if (panelScrolls()) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      const top = element.getBoundingClientRect().top + window.scrollY - MOBILE_TABS_OFFSET;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  // Highlight the section whose heading has scrolled to near the top of the panel
  const handleScroll = () => {
    const panel = contentPanelRef.current;
    if (!panel) return;
    if (Date.now() < clickLockUntil.current) {
      // still animating towards the clicked section: extend the lock until scrolling stops
      clickLockUntil.current = Date.now() + 200;
      return;
    }
    const inPanel = panelScrolls();
    const panelTop = inPanel ? panel.getBoundingClientRect().top : MOBILE_TABS_OFFSET - 160 + 80;
    const atBottom = inPanel
      ? panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 4
      : window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) {
      setActiveContent(sectionIds.length - 1);
      return;
    }

    for (let i = sectionIds.length - 1; i >= 0; i--) {
      const element = panel.querySelector(`#${sectionIds[i]}`);
      if (element && element.getBoundingClientRect().top - panelTop <= 160) {
        setActiveContent(i);
        return;
      }
    }
    setActiveContent(0);
  };

  // Mobile: the page itself scrolls, so track the active section on window scroll too
  useEffect(() => {
    const onScroll = () => {
      if (!panelScrolls()) handleScroll();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  });

  // Keep the active mobile tab in view
  const tabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = tabsRef.current;
    const tab = bar?.querySelector<HTMLElement>(`[data-tab="${activeContent}"]`);
    if (bar && tab) bar.scrollTo({ left: tab.offsetLeft - bar.clientWidth / 2 + tab.clientWidth / 2, behavior: "smooth" });
  }, [activeContent]);

  return (
    <section className="relative min-h-screen w-full overflow-x-clip bg-page">

      <div
        className="relative z-10 min-h-screen w-full lg:flex"
        style={{ "--menu-open": "clamp(264px, 20vw, 360px)" } as React.CSSProperties}
      >
        <AnimatePresence>{!ready && <ProjectLoader key="loader" projectId={projectId} />}</AnimatePresence>

        {/* ---- sidebar nav ---- */}
        <motion.div variants={split.left} className={`relative z-30 hidden shrink-0 transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:block ${isMenuOpen ? "w-[var(--menu-open)]" : "w-12"}`}>
          <div
            ref={menuRef}
            onPointerMove={(e) => e.pointerType === "mouse" && Date.now() > hoverFrom.current && setIsMenuHeld(true)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setIsMenuHeld(false)}
            onClick={() => setIsMenuHeld(true)}
            onFocus={(e) => e.target.matches(":focus-visible") && setIsMenuHeld(true)}
            onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && !e.currentTarget.matches(":hover") && setIsMenuHeld(false)}
            className="absolute inset-0 max-h-screen overflow-hidden bg-white shadow-[12px_0_24px_rgba(0,0,0,0.08)]"
          >

            {/* Back button: same place whether the menu is open or closed */}
            <button
              onClick={() => navigate(back.to)}
              aria-label={back.label}
              className="group absolute left-1.5 top-8 z-10 flex items-center gap-3 text-sm font-semibold text-brand"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-cream transition-colors group-hover:bg-brand-600 group-hover:text-white">
                <ArrowForward className="size-4 rotate-180 transition-transform duration-300 group-hover:-translate-x-0.5" />
              </span>
              <span className={`whitespace-nowrap transition-opacity duration-300 ${isMenuOpen ? "opacity-100" : "opacity-0"}`}>{back.label}</span>
            </button>

            {/* Open: full menu. Stays in the page while closed so the keyboard can reach it. */}
            <div
              className={`absolute inset-x-0 bottom-0 top-20 w-[var(--menu-open)] overflow-y-auto pb-8 pl-[54px] pr-5 pt-4 transition-opacity ${
                isMenuOpen ? "opacity-100 delay-100 duration-400" : "pointer-events-none opacity-0 duration-200"
              }`}
            >
              <p className="mb-6 truncate text-xs font-medium text-ink/65">{title}</p>

              {/* Content Menu */}
              <nav className="flex flex-col gap-[clamp(12px,2.2vh,24px)]">
                {sections.map((content, index) => (
                  <button
                    key={content.id}
                    onClick={() => scrollToSection(index)}
                    className="group flex flex-col items-start text-left"
                  >
                    <span
                      className={`flex max-w-full items-center gap-3 whitespace-nowrap font-semibold leading-tight transition-all duration-300 ${
                        index === activeContent
                          ? "text-[clamp(16px,1.15vw,20px)] text-ink"
                          : "text-[clamp(14px,1vw,17px)] text-ink/65 group-hover:text-ink"
                      }`}
                    >
                      {/* always one line: long labels truncate rather than wrap */}
                      <span className="truncate">{content.label}</span>
                      {index === activeContent && <span className="size-2 shrink-0 rounded-full bg-brand" />}
                    </span>
                  </button>
                ))}
              </nav>
              {menuFooter && <div className="mt-[clamp(24px,5vh,48px)]">{menuFooter}</div>}
            </div>

            {/* Closed: one dot per section (a picture of the menu; hovering opens the real one) */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 left-0 w-12 bg-white/95 pt-24 transition-opacity ${
                isMenuOpen ? "opacity-0 duration-200" : "opacity-100 delay-200 duration-400"
              }`}
            >
              <span className="flex flex-col items-center gap-3">
                {sections.map((content, index) => (
                  <span
                    key={content.id}
                    className={`rounded-full transition-all duration-300 ${index === activeContent ? "size-3 bg-brand" : "size-2 bg-ink/30"}`}
                  />
                ))}
              </span>
            </div>
          </div>
        </motion.div>

        {/* site menu, in the gap at the right of the slides; on phones it sits in the breadcrumb */}
        <div className="fixed right-3 top-3 z-20 hidden lg:block xl:right-5 xl:top-5">
          <SiteMenu />
        </div>

        {/* ---- content panel ---- */}
        <motion.div variants={split.right} 
          ref={contentPanelRef}
          onScroll={handleScroll}
          className={`relative min-h-[70vh] min-w-0 lg:flex-1 lg:overflow-y-auto lg:max-h-screen lg:min-h-screen bg-page ${
            // tablets: a swipe also lands on one slide at a time
            slides ? "lg:pointer-coarse:snap-y lg:pointer-coarse:snap-mandatory" : "on-white"
          }`}
        >
          <PageReadyContext.Provider value={ready}>
            {children({
              mobileNav: (
              <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-white">
                <button onClick={goBack} aria-label="Go back" className="flex size-9 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
                  <ArrowForward className="size-4 rotate-180" />
                </button>
                <span className="mx-0.5 h-5 w-px bg-white/25" aria-hidden="true" />
                <button onClick={() => navigate("/")} aria-label="Home" className="flex size-8 items-center justify-center rounded-full text-white/75">
                  <HomeIcon className="size-4" />
                </button>
                <ChevronSmall className="size-3 text-white/40" />
                {back.to === "/projects" && (
                  <>
                    <button onClick={() => navigate("/projects")} aria-label="Projects" className="flex size-8 items-center justify-center rounded-full text-white/75">
                      <GridIcon className="size-4" />
                    </button>
                    <ChevronSmall className="size-3 text-white/40" />
                  </>
                )}
                <span className="truncate text-sm font-semibold">{title}</span>
                <span className="ml-auto flex shrink-0 items-center gap-2">
                  {mobileAction}
                  <SiteMenu />
                </span>
              </nav>
              ),
              stickyTabs: (
              <div ref={tabsRef} className="hide-scrollbar flex gap-1 overflow-x-auto border-b border-ink/10 bg-white/95 px-3 shadow-sm backdrop-blur">
                {sections.map((c, i) => (
                  <button
                    key={c.id}
                    data-tab={i}
                    onClick={() => scrollToSection(i)}
                    className={`relative shrink-0 whitespace-nowrap px-3 py-3.5 text-sm font-semibold transition-colors ${i === activeContent ? "text-brand" : "text-ink/70"}`}
                  >
                    {c.label}
                    {i === activeContent && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-brand" />}
                  </button>
                ))}
              </div>
              ),
            })}
          </PageReadyContext.Provider>
        </motion.div>
      </div>
    </section>
  );
}
