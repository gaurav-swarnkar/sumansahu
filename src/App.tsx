import { Navigate, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { useState, useEffect, type ReactNode } from "react";
import HomePage from "./pages/HomePage";
import ProjectsPage from "./pages/ProjectsPage";
import ProjectDetailPage from "./pages/ProjectDetailPage";
import AboutPage from "./pages/AboutPage";
import { openWorkshop, reportVisit } from "./lib/visits";
import { pageVariants } from "./lib/transitions";

/*
 * ROUTES: every address on the site and the page file it shows.
 *
 *   /                      → pages/HomePage.tsx
 *   /portfolio?s=…&org=…   → counts the opening (lib/visits.ts), then shows / for now
 *   /projects              → pages/ProjectsPage.tsx
 *   /project/:projectId    → pages/ProjectDetailPage.tsx  (content from pages/projects/)
 *   /about                 → pages/AboutPage.tsx
 *   /workshop              → leads to workshop.sumansahu.in, the admin panel (a separate site)
 */

/** Wraps a page in the shared fade/slide page transition. */
function Animated({ children }: { children: ReactNode }) {
  return (
    <motion.div initial="hidden" animate="visible" exit="exit" variants={pageVariants}>
      {children}
    </motion.div>
  );
}

function SiteRoutes() {
  const location = useLocation();
  const [active, setActive] = useState(0);

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Animated><HomePage /></Animated>} />
        <Route path="/portfolio/*" element={<Navigate to="/" replace />} />
        <Route
          path="/projects"
          element={
            <Animated>
              <ProjectsPage active={active} setActive={setActive} onBack={() => window.history.back()} />
            </Animated>
          }
        />
        <Route path="/project/:projectId" element={<Animated><ProjectDetailPage /></Animated>} />
        <Route path="/about" element={<Animated><AboutPage /></Animated>} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const isWorkshop = /^\/workshop(\/|$)/.test(pathname);
  // Read from the address the visitor arrived with, before /portfolio sends them on.
  useState(() => {
    if (!isWorkshop) reportVisit();
  });

  useEffect(() => {
    if (isWorkshop) openWorkshop();
  }, [isWorkshop]);

  return <div className="min-h-screen w-full bg-night">{!isWorkshop && <SiteRoutes />}</div>;
}
