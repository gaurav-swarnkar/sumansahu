import { motion } from "motion/react";
import { LOADER_MS } from "../lib/pageReady";
import truck from "../assets/images/projects/truck-fill/role-truck.webp";

/**
 * Short loader shown while a project page or My Journey opens. A line fills up over the wait;
 * on the LetsTransport project a truck drives along it.
 */
export default function ProjectLoader({ projectId }: { projectId?: string }) {
  const isTransport = projectId === "truck-fill";
  const drive = { duration: LOADER_MS / 1000, ease: [0.45, 0, 0.3, 1] as const };

  return (
    <motion.div
      role="status"
      className={`fixed inset-0 z-20 flex items-center justify-center max-lg:z-[60] lg:absolute lg:pl-[var(--menu-open)] ${isTransport ? "bg-lt-ink text-lt-subtle" : "bg-white text-ink/70"}`}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <div className="w-64">
        {isTransport && (
          <motion.img
            src={truck}
            alt=""
            data-no-skeleton
            className="relative -mb-1.5 w-24"
            initial={{ x: 0 }}
            animate={{ x: 160 }}
            transition={drive}
          />
        )}
        <div className={`h-0.5 overflow-hidden rounded-full ${isTransport ? "bg-white/15" : "bg-ink/10"}`}>
          <motion.div
            className={`h-full origin-left ${isTransport ? "bg-lt-accent" : "bg-brand"}`}
            initial={{ scaleX: isTransport ? 0.1 : 0 }}
            animate={{ scaleX: 1 }}
            transition={drive}
          />
        </div>
        <p className="mt-4 text-center text-sm font-medium">{projectId ? "Loading project" : "Loading my journey"}</p>
      </div>
    </motion.div>
  );
}
