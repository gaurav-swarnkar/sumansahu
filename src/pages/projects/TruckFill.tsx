import type { CSSProperties, ReactNode } from "react";
import { MotionConfig, motion } from "motion/react";
import { usePageReady } from "../../lib/pageReady";
import coverTown from "../../assets/images/projects/truck-fill/cover-town.webp";
import logo from "../../assets/images/projects/truck-fill/logo.svg";
import onePlatform from "../../assets/images/projects/truck-fill/one-platform.webp";
import shipperDemand from "../../assets/images/projects/truck-fill/shipper-demand.webp";
import truckSupply from "../../assets/images/projects/truck-fill/truck-supply.webp";
import spotMarket from "../../assets/images/projects/truck-fill/spot-market.webp";
import enterprise from "../../assets/images/projects/truck-fill/enterprise.webp";
import truckProviders from "../../assets/images/projects/truck-fill/truck-providers.webp";
import circle from "../../assets/images/projects/truck-fill/circle.svg";
import loadReady from "../../assets/images/projects/truck-fill/load-ready.webp";
import fragmentedCoordination from "../../assets/images/projects/truck-fill/fragmented-coordination.webp";
import unclearTruckFit from "../../assets/images/projects/truck-fill/unclear-truck-fit.webp";
import operatingScales from "../../assets/images/projects/truck-fill/operating-scales.webp";
import truckReady from "../../assets/images/projects/truck-fill/truck-ready.webp";
import lowVisibility from "../../assets/images/projects/truck-fill/low-visibility.webp";
import idleTime from "../../assets/images/projects/truck-fill/idle-time.webp";
import intermediaries from "../../assets/images/projects/truck-fill/intermediaries.webp";
import roleTruck from "../../assets/images/projects/truck-fill/role-truck.webp";
import stop from "../../assets/images/projects/truck-fill/stop.svg";
import solutionRoute from "../../assets/images/projects/truck-fill/solution-route.webp";
import feedbackLoop from "../../assets/images/projects/truck-fill/feedback-loop.svg";
import feedbackArrow from "../../assets/images/projects/truck-fill/feedback-arrow.svg";
import discoverability from "../../assets/images/projects/truck-fill/icon-discoverability.svg";
import discoverabilityLight from "../../assets/images/projects/truck-fill/icon-discoverability-light.svg";
import informationClarity from "../../assets/images/projects/truck-fill/icon-information-clarity.svg";
import informationClarityLight from "../../assets/images/projects/truck-fill/icon-information-clarity-light.svg";
import coordination from "../../assets/images/projects/truck-fill/icon-coordination.svg";
import coordinationLight from "../../assets/images/projects/truck-fill/icon-coordination-light.svg";
import trust from "../../assets/images/projects/truck-fill/icon-trust.svg";
import trustLight from "../../assets/images/projects/truck-fill/icon-trust-light.svg";
import visibility from "../../assets/images/projects/truck-fill/icon-visibility.svg";
import visibilityLight from "../../assets/images/projects/truck-fill/icon-visibility-light.svg";
import transactions from "../../assets/images/projects/truck-fill/icon-transactions.svg";
import transactionsLight from "../../assets/images/projects/truck-fill/icon-transactions-light.svg";
import mapLine from "../../assets/images/projects/truck-fill/map-line.svg";
import mapStart from "../../assets/images/projects/truck-fill/map-start.svg";
import flowWarehouse from "../../assets/images/projects/truck-fill/flow-warehouse.webp";
import flowSupplierOffice from "../../assets/images/projects/truck-fill/flow-supplier-office.webp";
import flowLoadingYard from "../../assets/images/projects/truck-fill/flow-loading-yard.webp";
import flowRoad from "../../assets/images/projects/truck-fill/flow-road.webp";

/*
 * 02 · LetsTransport case study: the 13 slides of the Figma section
 * "Presentation Claude · Layout variants", one <Slide> each, in the same order.
 * Slide ids match the menu in src/data/projects.ts.
 *
 * Sizing: Figma slides are 1440 x 810 and each one fills the screen. All units mean
 * "one Figma pixel", so calc(80*var(--x)) is "80px in Figma":
 *   --x  across: side gaps and columns, follows the panel width
 *   --y  down: rows and top / bottom gaps, follows the screen height
 *   --u  type and pictures: the smaller of the two, so nothing is stretched or cut
 *   --m  one pixel for minimum text sizes; drops below 1px only while the open side
 *        menu squeezes a small laptop screen, so the whole slide shrinks together
 * From lg (1024px screens) the slides follow the Figma layout; below that they stack.
 */

const unit = {
  "--x": "calc(100cqw / 1440)",
  "--u": "min(var(--x), max(0.68px, calc(100svh / 810)))",
  "--y": "clamp(var(--u), calc(100svh / 810), calc(1.7 * var(--u)))",
} as CSSProperties;
const gutter = "px-5 min-[672px]:px-10 lg:px-[calc(80*var(--x))]";

function Slide({ id, label, className = "bg-white text-lt-ink", children }: { id: string; label: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} aria-label={label} className={`relative scroll-mt-14 snap-start snap-always overflow-hidden lg:scroll-mt-0 lg:min-h-[calc(810*var(--y))] ${className}`}>
      {children}
    </section>
  );
}

function SlideHeader({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <p className={`lt-label border-b px-5 py-4 text-center lg:py-[calc(26*var(--y))] ${dark ? "border-lt-ink-2 text-white" : "border-lt-line text-lt-ink"}`}>
      {children}
    </p>
  );
}

/** Fades content up once, when it scrolls into view. */
function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ---------- 01 · Cover ---------- */

const bars = [170, 130, 100, 120, 90, 110, 130, 120, 160, 210, 280, 360];

function Cover() {
  // hold the opening animation until the loader has gone
  const ready = usePageReady();
  return (
    <Slide id="overview" label="Overview" className="bg-lt-ink text-white">
      <div aria-hidden="true" className="absolute inset-0 grid grid-cols-12 items-end">
        {bars.map((height, i) => (
          <motion.span
            key={i}
            className="origin-bottom bg-[linear-gradient(180deg,rgba(255,103,31,0)_0%,rgba(224,78,57,0.75)_55%,#c23e2b_100%)]"
            style={{ height: `${(height / 810) * 100}%`, opacity: i % 2 ? 0.82 : 1 }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: ready ? 1 : 0 }}
            transition={{ duration: 0.9, delay: 0.2 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
          />
        ))}
      </div>
      <div className={`relative flex flex-col pb-10 pt-8 lg:min-h-[calc(810*var(--y))] lg:pb-0 lg:pt-[calc(108*var(--y))] ${gutter}`}>
        <img src={logo} alt="LetsTransport" className="mb-10 w-36 lg:absolute lg:right-[calc(80*var(--x))] lg:top-[calc(60*var(--y))] lg:mb-0 lg:w-[calc(232*var(--u))]" />
        <h1 className="lt-headline">
          Smarter Transport.
          <br />
          Better Optimization.
        </h1>
        <p className="lt-lead mt-5 max-w-[24em] text-lt-subtle lg:mt-[calc(22*var(--y))] lg:max-w-[calc(400*var(--u))]">
          AI-powered truck finder, booking &amp; optimizer for SME and Enterprise.
        </p>
        <motion.img
          src={coverTown}
          alt="3D town with the LetsTransport building, shops, a factory, a warehouse and trucks on the roads"
          className="mx-auto my-8 aspect-[800/538] w-full max-w-xl object-cover lg:absolute lg:right-[calc(-40*var(--x))] lg:top-[calc(147*var(--y))] lg:m-0 lg:w-[calc(800*var(--u))] lg:max-w-none"
          initial={{ opacity: 0, y: 40 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        />
        <p className="lt-label lg:absolute lg:top-[calc(536*var(--y))]">
          Suman Sahu
          <br />
          Product Designer | Polynomial.ai
        </p>
      </div>
    </Slide>
  );
}

/* ---------- 02 · About LetsTransport ---------- */

const sides = [
  { label: "Shipper demand", title: "From individual loads to recurring transport needs.", image: shipperDemand },
  { label: "Truck supply", title: "Independent owners and small fleets.", image: truckSupply },
];

function About() {
  return (
    <Slide id="about-letstransport" label="About LetsTransport">
      <SlideHeader>About LetsTransport</SlideHeader>
      <div className={`grid gap-8 py-10 lg:grid-cols-[calc(480*var(--x))_1fr] lg:gap-[calc(60*var(--u))] lg:pb-[calc(48*var(--y))] lg:pt-[calc(39*var(--y))] ${gutter}`}>
        <Reveal className="flex flex-col justify-between gap-6 lg:py-[calc(8*var(--y))]">
          <h2 className="lt-headline lg:text-wrap">A Logistic Marketplace connecting demand with capacity.</h2>
          <p className="lt-lead text-lt-muted lg:max-w-[calc(410*var(--u))]">
            Shippers bring the loads. Truck owners bring the trucks. One platform connects them.
          </p>
        </Reveal>
        <div className="grid gap-4 min-[672px]:grid-cols-2 lg:gap-[calc(16*var(--u))]">
          <Reveal className="flex flex-col overflow-hidden rounded-2xl bg-[#f8f8f8] p-6 min-[672px]:col-span-2 min-[672px]:flex-row min-[672px]:items-center min-[672px]:justify-between lg:min-h-[calc(276*var(--y))] lg:p-0 lg:pl-[calc(32*var(--x))] lg:pr-[calc(33*var(--x))]">
            <div className="flex flex-col gap-1 min-[672px]:self-stretch lg:py-[calc(32*var(--y))]">
              <p className="lt-label text-lt-press">One platform</p>
              <h3 className="lt-subtitle">Two sides of transport.</h3>
              <p className="lt-body mt-2 text-lt-ink-2 min-[672px]:mt-auto min-[672px]:max-w-[14em]">Truck discovery, shipment posting and availability.</p>
            </div>
            <img src={onePlatform} alt="LetsTransport building with a truck and crates outside" loading="lazy" className="mx-auto mt-4 aspect-[309/262] w-56 object-cover min-[672px]:m-0 lg:w-[calc(309*var(--u))]" />
          </Reveal>
          {sides.map((side, i) => (
            <Reveal key={side.label} delay={0.1 * (i + 1)} className="overflow-hidden rounded-2xl bg-[#f8f8f8] p-6 lg:min-h-[calc(342*var(--y))] lg:px-[calc(32*var(--x))] lg:pb-[calc(22*var(--y))] lg:pt-[calc(8*var(--y))]">
              <img src={side.image} alt="" loading="lazy" className="mx-auto aspect-[304/182] w-full max-w-72 object-contain lg:w-[calc(304*var(--u))] lg:max-w-full" />
              <p className="lt-label mt-1 text-lt-press">{side.label}</p>
              <h3 className="lt-subtitle mt-0.5">{side.title}</h3>
            </Reveal>
          ))}
        </div>
      </div>
    </Slide>
  );
}

/* ---------- 03 · Target audience ---------- */

const audiences = [
  { label: "Spot market", title: "One load at a time", text: "Share the route, timing and vehicle needs. Find a truck with less back-and-forth.", image: spotMarket },
  { label: "Enterprise", title: "Many shipments. More coordination.", text: "Clearer view of capacity, transporters and status.", image: enterprise },
  { label: "Truck providers", title: "Availability meets demand", text: "Publish availability and find loads that fit.", image: truckProviders },
];

function Audience() {
  return (
    <Slide id="target-audience" label="Target Audience">
      <SlideHeader>Target Audience</SlideHeader>
      <div className={`py-10 lg:pb-0 lg:pt-[calc(31*var(--y))] ${gutter}`}>
        <h2 className="lt-headline text-center">Design for different transport needs.</h2>
        {/* On wide panels the three circles overlap by 20px, as in Figma */}
        <div className="mt-8 grid gap-4 lg:mt-[calc(57*var(--y))] lg:grid-cols-[repeat(2,calc(420*var(--u)))_calc(440*var(--u))] lg:justify-center lg:gap-0">
          {audiences.map((item, i) => (
            <Reveal
              key={item.label}
              delay={i * 0.12}
              className="relative flex flex-col items-center rounded-[32px] border-[1.5px] border-lt-accent px-6 pb-8 pt-4 text-center lg:size-[calc(440*var(--u))] lg:rounded-none lg:border-0 lg:p-0 lg:pt-[calc(4*var(--y))]"
            >
              <img src={circle} alt="" className="absolute inset-0 hidden size-full lg:block" />
              <img src={item.image} alt="" loading="lazy" className="relative size-40 object-contain lg:size-[calc(190*var(--u))]" />
              <p className="lt-label relative text-lt-press lg:text-[length:max(calc(13*var(--m)),calc(18*var(--u)))]">{item.label}</p>
              <h3 className="lt-subtitle relative mt-1 lg:max-w-[calc(310*var(--u))] lg:text-[length:max(calc(17*var(--m)),calc(28*var(--u)))]">{item.title}</h3>
              <p className="lt-body relative mt-2 max-w-[22em] text-lt-ink-2 lg:max-w-[calc(280*var(--u))] lg:text-[length:max(calc(13*var(--m)),calc(20*var(--u)))]">{item.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </Slide>
  );
}

/* ---------- 04 · Load owner's story ---------- */

const loadOwnerSteps = [
  { label: "A load is ready to move", title: "A shipment need. Too many unknowns.", text: "The shipper needs a dependable transport connection.", image: loadReady, height: 270, from: "#e8ebf1", to: "#f6f7fa" },
  { label: "The calls begin", title: "Fragmented coordination", text: "Requirements are spread across calls, agents and messages.", image: fragmentedCoordination, height: 325, from: "#ffe3d8", to: "#fff6f2" },
  { label: "The options blur", title: "Unclear truck fit", text: "Route, capacity and transporter details are hard to compare.", image: unclearTruckFit, height: 380, from: "#ffb799", to: "#ffe3d8" },
  { label: "The need grows", title: "Different operating scales", text: "Single loads need speed. Recurring loads need visibility.", image: operatingScales, height: 435, from: "#ff7a3d", to: "#ffb799" },
];

function LoadOwnerStory() {
  return (
    <Slide id="load-owner-story" label="Load Owner’s Story">
      <SlideHeader>Load Owner’s Story</SlideHeader>
      <h2 className={`lt-headline pb-6 pt-10 lg:pb-0 lg:pt-[calc(39*var(--y))] ${gutter}`}>
        <span className="block lg:max-w-[calc(915*var(--u))]">Finding the right truck shouldn’t take a chain of calls.</span>
      </h2>
      <div className="grid min-[672px]:grid-cols-2 min-[672px]:items-end lg:absolute lg:inset-x-0 lg:bottom-0 lg:grid-cols-4">
        {loadOwnerSteps.map((step, i) => (
          <Reveal key={step.label} delay={i * 0.12}>
            {/* the render stands on the top edge of its column */}
            <img src={step.image} alt="" loading="lazy" className="relative z-10 mx-auto -mb-12 aspect-[344/275] w-72 max-w-[95%] object-cover lg:-mb-[calc(56*var(--u))] lg:w-[calc(344*var(--u))]" />
            <div
              className="px-5 pb-10 pt-16 min-[672px]:min-h-64 min-[672px]:px-10 lg:min-h-[calc(var(--h)*var(--y))] lg:px-[calc(40*var(--x))] lg:pb-[calc(20*var(--y))] lg:pt-[calc(50*var(--y))]"
              style={{ "--h": step.height, background: `linear-gradient(180deg, ${step.from}, ${step.to})` } as CSSProperties}
            >
              <p className="lt-label">{step.label}</p>
              <h3 className="lt-subtitle mt-1.5">{step.title}</h3>
              <p className="lt-body mt-2.5">{step.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Slide>
  );
}

/* ---------- 05 · Truck owner's story ---------- */

const truckOwnerSteps = [
  { label: "A truck is ready to go", title: "Available capacity. Hidden demand.", text: "The owner has a truck and needs the next load.", image: truckReady, calm: true },
  { label: "The loads stay out of sight", title: "Low load visibility", text: "Loads that fit the route and capacity are hard to find.", image: lowVisibility },
  { label: "The truck waits", title: "Idle time & lost earnings", text: "It sits idle or travels without a well-matched load.", image: idleTime },
  { label: "An agent steps in", title: "Dependence on intermediaries", text: "Agents and scattered contacts reduce control and earnings.", image: intermediaries },
];
const columnStart = ["lg:col-start-1", "lg:col-start-2", "lg:col-start-3", "lg:col-start-4"];

function TruckOwnerStory() {
  return (
    <Slide id="truck-owner-story" label="Truck Owner’s Story" className="bg-lt-ink text-white">
      <SlideHeader dark>Truck Owner’s Story</SlideHeader>
      <h2 className={`lt-headline py-10 lg:pb-[calc(38*var(--y))] lg:pt-[calc(31*var(--y))] ${gutter}`}>A truck on the Journey should yield maximum.</h2>
      {/* Checkerboard: odd steps show the picture on top, even steps below */}
      <div className="grid min-[672px]:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[repeat(2,minmax(calc(300*var(--y)),auto))]">
        {truckOwnerSteps.map((step, i) => {
          const pictureOnTop = i % 2 === 0;
          return (
            <div key={step.label} className="contents">
              <div
                className={`flex items-center justify-center ${columnStart[i]} ${pictureOnTop ? "lg:row-start-1" : "lg:row-start-2"} ${step.calm ? "bg-lt-subtle" : "bg-gradient-to-b from-lt-accent to-lt-press"}`}
              >
                <Reveal className="w-full max-w-80 p-2 lg:max-w-[calc(360*var(--u))]" delay={i * 0.1}>
                  <img src={step.image} alt="" loading="lazy" className="aspect-[344/275] w-full object-contain" />
                </Reveal>
              </div>
              <div className={`px-5 py-8 min-[672px]:px-10 min-[672px]:py-12 lg:px-[calc(40*var(--x))] lg:py-[calc(48*var(--y))] ${columnStart[i]} ${pictureOnTop ? "lg:row-start-2" : "lg:row-start-1"}`}>
                <p className={`lt-label ${step.calm ? "text-lt-subtle" : "text-lt-accent"}`}>{step.label}</p>
                <h3 className="lt-subtitle mt-1.5">{step.title}</h3>
                <p className="lt-body mt-2.5 text-lt-subtle">{step.text}</p>
              </div>
            </div>
          );
        })}
      </div>
    </Slide>
  );
}

/* ---------- 06 · Core problems & solution ---------- */

const pairs = [
  { user: "Spot-market shipper", problem: "Hard to find and book affordable spare truck capacity.", image: spotMarket, solution: "Book by the unit, at an upfront price.", detail: "Enter “100 helmets”. We match it to free truck space and show a clear price before booking." },
  { user: "Enterprise shipper", problem: "Hard to manage and track many shipments in one place.", image: enterprise, solution: "One dashboard for every shipment.", detail: "Bulk upload and API, with photo and OTP proof of delivery on every trip." },
  { user: "Truck owner", problem: "Hard to find loads that fill empty truck space.", image: truckProviders, solution: "Loads that fit the route.", detail: "A light Android app in their language, with voice and WhatsApp alerts." },
];

function ProblemsSolution() {
  const left = "px-5 min-[672px]:px-10 lg:pl-[calc(80*var(--x))] lg:pr-[calc(80*var(--x))]";
  const right = `bg-lt-ink text-white ${left}`;
  return (
    <Slide id="problems-solution" label="Core problems and solution" className="flex flex-col bg-white text-lt-ink">
      <div className="grid grid-cols-2">
        <div className={`pb-6 pt-10 lg:pb-[calc(28*var(--y))] lg:pt-[calc(108*var(--y))] ${left}`}>
          <p className="lt-label text-lt-press">The problems</p>
          <h2 className="lt-headline mt-0.5 max-[671px]:text-[28px]">Three users</h2>
        </div>
        <div className={`pb-6 pt-10 lg:pb-[calc(28*var(--y))] lg:pt-[calc(108*var(--y))] ${right}`}>
          <p className="lt-label text-lt-accent">The solution</p>
          <h2 className="lt-headline mt-0.5 max-[671px]:text-[28px]">One platform</h2>
        </div>
      </div>
      {pairs.map((pair) => (
        <div key={pair.user} className="relative grid lg:grid-cols-2">
          <div className={left}>
            <Reveal className="flex h-full items-center gap-4 border-t border-lt-line py-6 lg:min-h-[calc(145*var(--y))] lg:items-start lg:gap-[calc(18*var(--u))] lg:py-[calc(12*var(--y))]">
              <img src={pair.image} alt="" loading="lazy" className="size-20 shrink-0 object-contain lg:-ml-[calc(8*var(--u))] lg:size-[calc(122*var(--u))]" />
              <div className="lg:pt-[calc(10*var(--y))]">
                <p className="lt-label text-lt-press">{pair.user}</p>
                <h3 className="lt-subtitle mt-1 lg:-mr-[calc(30*var(--u))]">{pair.problem}</h3>
              </div>
            </Reveal>
          </div>
          <div className={`relative ${right}`}>
            {/* arrow sits on the line between problem and solution */}
            <span
              aria-hidden="true"
              className="lt-label absolute left-1/2 top-0 z-10 flex size-11 -translate-x-1/2 -translate-y-1/2 rotate-90 items-center justify-center rounded-full bg-lt-accent text-white lg:left-0 lg:top-1/2 lg:size-[calc(44*var(--u))] lg:rotate-0"
            >
              →
            </span>
            <Reveal delay={0.15} className="h-full pb-8 pt-10 lg:border-t lg:border-white/18 lg:py-[calc(22*var(--y))]">
              <h3 className="lt-subtitle">{pair.solution}</h3>
              <p className="lt-body mt-1.5 text-lt-subtle">{pair.detail}</p>
            </Reveal>
          </div>
        </div>
      ))}
      <div className="hidden flex-1 grid-cols-2 lg:grid">
        <div />
        <div className="bg-lt-ink" />
      </div>
    </Slide>
  );
}

/* ---------- 07 · My role ---------- */

const responsibilities = ["Understand users", "Define the strategy", "Design user journeys", "Design the experience"];

function MyRole() {
  return (
    <Slide id="my-role" label="My role">
      <div className={`flex flex-col gap-8 pt-10 lg:block lg:pt-[calc(108*var(--y))] ${gutter}`}>
        <div>
          <p className="lt-label text-lt-press">My role</p>
          <h3 className="lt-subtitle mt-3">Product Designer</h3>
          <p className="lt-body mt-1.5 text-lt-muted">LetsTransport with Polynomial.ai</p>
        </div>
        <h2 className="lt-headline lg:absolute lg:left-[calc(738*var(--x))] lg:top-[calc(290*var(--y))] lg:w-[calc(622*var(--u))]">Designing a seamless logistics experience.</h2>
        <motion.img
          src={roleTruck}
          alt="Side view of a LetsTransport truck"
          loading="lazy"
          className="-mb-8 aspect-[440/264] w-72 object-contain lg:absolute lg:left-[calc(80*var(--x))] lg:top-[calc(547*var(--y)-261*var(--u))] lg:m-0 lg:w-[calc(440*var(--u))]"
          initial={{ x: "-60%", opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <div className="border-t-2 border-lt-accent lg:absolute lg:inset-x-0 lg:top-[calc(547*var(--y))]" />
      <ol className={`grid gap-5 py-8 lg:absolute lg:inset-x-0 lg:top-[calc(547*var(--y)-8*var(--u))] lg:grid-cols-4 lg:gap-0 lg:py-0 ${gutter}`}>
        {responsibilities.map((item) => (
          <li key={item} className="flex items-center gap-4 lg:block">
            <img src={stop} alt="" className="size-[18px] lg:size-[calc(18*var(--u))]" />
            <h3 className="lt-subtitle lg:mt-[calc(30*var(--y))]">{item}</h3>
          </li>
        ))}
      </ol>
    </Slide>
  );
}

/* ---------- 08 · Solution approach ---------- */

/** x: label anchor in Figma px; top row labels sit above the road, bottom row below it. */
const approachSteps = [
  { title: "Stakeholder discussions", output: "Project brief", place: "lg:left-[calc(80*var(--x))] lg:top-[calc(384*var(--x))]" },
  { title: "Study & research", output: "User needs", place: "lg:left-[calc(378*var(--x))] lg:top-[calc(0*var(--x))] lg:-translate-x-1/2 lg:text-center" },
  { title: "Define & decide", output: "Product direction", place: "lg:left-[calc(606*var(--x))] lg:top-[calc(384*var(--x))] lg:-translate-x-1/2 lg:text-center" },
  { title: "Design & prototype", output: "Prototype", place: "lg:left-[calc(834*var(--x))] lg:top-[calc(0*var(--x))] lg:-translate-x-1/2 lg:text-center" },
  { title: "User testing", output: "Test findings", place: "lg:left-[calc(1062*var(--x))] lg:top-[calc(384*var(--x))] lg:-translate-x-1/2 lg:text-center" },
  { title: "Final design & handoff", output: "Design handoff", place: "lg:right-[calc(80*var(--x))] lg:top-[calc(0*var(--x))] lg:text-right" },
];

function Approach() {
  return (
    <Slide id="approach" label="Solution approach" className="flex flex-col bg-white text-lt-ink">
      <div className={`relative z-10 pt-10 lg:pt-[calc(88*var(--y))] ${gutter}`}>
        <h2 className="lt-headline lg:max-w-[calc(1000*var(--u))]">From understanding the problem to shaping the experience.</h2>
      </div>
      <div className="relative lg:my-auto lg:h-[calc(470*var(--x))]">
      <div className="overflow-hidden lg:absolute lg:inset-x-0 lg:top-[calc(-46*var(--x))]">
        <img src={solutionRoute} alt="Winding road with six numbered stops and a truck on its way" loading="lazy" className="aspect-[1440/576] w-[220%] max-w-none min-[672px]:w-full" />
      </div>
      <ol className={`relative grid gap-5 pb-10 min-[672px]:grid-cols-2 lg:static lg:block lg:p-0 ${gutter}`}>
        {approachSteps.map((step, i) => (
          <li key={step.title} className={`flex gap-4 lg:absolute lg:block lg:whitespace-nowrap ${step.place}`}>
            <span aria-hidden="true" className="lt-label flex size-9 shrink-0 items-center justify-center rounded-full bg-lt-accent text-white lg:hidden">{i + 1}</span>
            <div>
              <h3 className="lt-subtitle">{step.title}</h3>
              <p className="lt-body mt-1 text-lt-muted">{step.output}</p>
            </div>
          </li>
        ))}
      </ol>
      <img src={feedbackLoop} alt="" className="absolute left-[calc(833*var(--x))] top-[calc(237*var(--x))] hidden h-[calc(165*var(--x))] w-[calc(136*var(--x))] lg:block" />
      <img src={feedbackArrow} alt="" className="absolute left-[calc(825*var(--x))] top-[calc(233*var(--x))] hidden h-[calc(11*var(--x))] w-[calc(18*var(--x))] lg:block" />
      <p className="lt-label -mt-4 px-5 pb-10 text-lt-press min-[672px]:px-10 lg:absolute lg:left-[calc(762*var(--x))] lg:top-[calc(418*var(--x))] lg:m-0 lg:p-0">Test, learn, refine</p>
      </div>
    </Slide>
  );
}

/* ---------- 09 · Critical decisions ---------- */

const decisions = [
  { question: "Who do we design for?", decision: "Both sides", reason: "A marketplace needs active demand and supply." },
  { question: "Full truckloads or part loads?", decision: "Part loads too", reason: "Connects shipper needs with unused truck space." },
  { question: "Negotiated bids or upfront prices?", decision: "Upfront prices", reason: "Makes comparison and booking simpler." },
  { question: "Which channel for truck owners?", decision: "Web/Mobile App", reason: "Regional languages, voice input and WhatsApp alerts." },
  { question: "What belongs in the first release?", decision: "Focus on key steps", reason: "Support users at the points where they need it." },
];

function Decisions() {
  return (
    <Slide id="decisions" label="Critical decisions" className="bg-lt-ink text-white">
      <div className={`py-10 lg:pb-[calc(40*var(--y))] lg:pt-[calc(72*var(--y))] ${gutter}`}>
        <h2 className="lt-subtitle pb-6 lg:pb-[calc(30*var(--y))]">Five decisions that shaped the product.</h2>
        {decisions.map((item) => (
          <Reveal
            key={item.decision}
            className="grid gap-2 border-t border-white/22 py-6 lg:min-h-[calc(120*var(--y))] lg:grid-cols-[calc(300*var(--x))_1fr_calc(270*var(--x))] lg:items-center lg:gap-[calc(60*var(--u))] lg:py-[calc(14*var(--y))]"
          >
            <p className="lt-body text-lt-subtle">{item.question}</p>
            <h3 className="lt-headline text-lt-accent">{item.decision}</h3>
            <p className="lt-body text-lt-subtle">{item.reason}</p>
          </Reveal>
        ))}
      </div>
    </Slide>
  );
}

/* ---------- 10 · Market insights ---------- */

const insights = [
  { value: 43, text: "of load posts are abandoned before submission.", source: "Funnel analytics, session recordings" },
  { value: 34, text: "of completed trips end in an empty return.", source: "Driver activity reports, surveys" },
  { value: 12, text: "of searches turn into a booking.", source: "Search and booking funnel analysis" },
];
const competitors = [
  { name: "BlackBuck", gap: "Complex workflows for new users" },
  { name: "Vahak", gap: "Too much information, little decision support" },
  { name: "Porter", gap: "Weak support for return loads" },
];

function MarketInsights() {
  const columns = "grid gap-8 lg:grid-cols-3 lg:gap-[calc(40*var(--u))]";
  return (
    <Slide id="market-insights" label="Market insights" className="flex flex-col bg-white text-lt-ink">
      <div className={`pb-12 pt-10 lg:pb-[calc(60*var(--y))] lg:pt-[calc(75*var(--y))] ${gutter}`}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="lt-headline lg:max-w-[calc(900*var(--u))]">A fragmented market creates friction on both sides.</h2>
          <p className="lt-label shrink-0 text-lt-muted lg:pb-[calc(10*var(--y))]">Six-month product observation</p>
        </div>
        <div className={`mt-8 lg:mt-[calc(28*var(--y))] ${columns}`}>
          {insights.map((item) => (
            <div key={item.value} className="flex flex-col">
              <p className="font-lt-display text-[length:max(calc(64*var(--m)),calc(96*var(--u)))] font-semibold leading-[1.04] tracking-[-0.025em] text-lt-accent">{item.value}%</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-lt-line lg:mt-[calc(16*var(--y))]">
                <motion.div
                  className="h-full rounded-full bg-lt-accent"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${item.value}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
              <p className="lt-body mt-4 lg:min-h-[3em] lg:max-w-[calc(360*var(--u))]">{item.text}</p>
              <p className="lt-label mt-2.5 text-lt-muted">Source: {item.source}</p>
            </div>
          ))}
        </div>
      </div>
      <div className={`flex-1 bg-lt-surface py-10 lg:py-[calc(36*var(--y))] ${gutter}`}>
        <p className="lt-label text-lt-muted">Where competitors fall short</p>
        <div className={`mt-6 lg:mt-[calc(28*var(--y))] ${columns}`}>
          {competitors.map((item) => (
            <div key={item.name}>
              <p className="lt-label text-lt-press">{item.name}</p>
              <h3 className="lt-subtitle mt-1.5 lg:max-w-[calc(350*var(--u))]">{item.gap}</h3>
            </div>
          ))}
        </div>
      </div>
    </Slide>
  );
}

/* ---------- 11 · Things to solve for, 12 · UX priorities ---------- */

const coreProblems = [
  { title: "Discoverability", text: "Hard to find a truck or load that fits.", icon: discoverability, iconLight: discoverabilityLight, principle: "Route-based truck search and load matching", detail: "Search by route, date and capacity. Show owners loads that fit." },
  { title: "Information clarity", text: "Details are incomplete or hard to compare.", icon: informationClarity, iconLight: informationClarityLight, principle: "Standardise shipment and price details", detail: "Enter goods by box, weight or size. Show what the price includes." },
  { title: "Coordination overhead", text: "Repeated calls and manual follow-ups.", icon: coordination, iconLight: coordinationLight, principle: "Capture information once, reuse it", detail: "Keep requests, replies and next steps in one place." },
  { title: "Trust & decisions", text: "Too little reliable information to commit.", icon: trust, iconLight: trustLight, principle: "Show who users are dealing with", detail: "Transporter, truck and driver details, verified where available." },
  { title: "Operational visibility", text: "Progress is unclear after booking.", icon: visibility, iconLight: visibilityLight, principle: "Make shipment status easy to check", detail: "Latest location, delays and changes in one view." },
  { title: "Disconnected transactions", text: "Booking, proof and payment sit apart.", icon: transactions, iconLight: transactionsLight, principle: "Connect booking, delivery and payment", detail: "Link each booking to its delivery proof and payment steps." },
];

function ThingsToSolve() {
  return (
    <Slide id="things-to-solve" label="Things to solve for" className="flex flex-col bg-lt-ink text-white">
      <h2 className={`lt-headline bg-lt-surface py-10 text-center text-black lg:pb-[calc(58*var(--y))] lg:pt-[calc(60*var(--y))] ${gutter}`}>Things to Solve For</h2>
      <div className="grid flex-1 gap-px bg-white/20 min-[672px]:grid-cols-2 lg:grid-cols-3">
        {coreProblems.map((item, i) => (
          <div key={item.title} className="bg-lt-ink px-5 py-8 min-[672px]:px-10 lg:px-[calc(48*var(--x))] lg:py-[calc(45*var(--y))] lg:nth-[3n+1]:pl-[calc(80*var(--x))]">
            <Reveal delay={(i % 3) * 0.1}>
              <img src={item.iconLight} alt="" className="-ml-1 size-14 lg:size-[calc(64*var(--u))]" />
              <h3 className="lt-subtitle mt-5 text-lt-accent lg:mt-[calc(40*var(--y))]">{item.title}</h3>
              <p className="lt-body mt-2.5 text-lt-subtle">{item.text}</p>
            </Reveal>
          </div>
        ))}
      </div>
    </Slide>
  );
}

function UxPriorities() {
  const row = "grid lg:grid-cols-[calc(480*var(--x))_calc(160*var(--x))_1fr]";
  return (
    <Slide id="ux-priorities" label="UX priorities">
      <div className={`py-10 lg:pb-[calc(50*var(--y))] lg:pt-[calc(55*var(--y))] ${gutter}`}>
        <h2 className="lt-headline">UX priorities</h2>
        <div className={`mt-8 hidden text-lt-accent lg:mt-[calc(40*var(--y))] lg:grid lg:pb-[calc(10*var(--y))] ${row}`}>
          <p className="lt-label">Core problem</p>
          <p className="lt-label lg:col-start-3">UX principle</p>
        </div>
        {coreProblems.map((item) => (
          <Reveal key={item.title} className={`mt-6 lg:mt-0 lg:min-h-[calc(92*var(--y))] ${row}`}>
            <div className="flex items-center gap-4 border-t border-lt-line pt-5 lg:gap-[calc(22*var(--u))] lg:pt-0">
              <img src={item.icon} alt="" className="size-10 lg:size-[calc(48*var(--u))]" />
              <h3 className="lt-subtitle">{item.title}</h3>
            </div>
            <div aria-hidden="true" className="hidden items-center lg:flex lg:pl-[calc(36*var(--x))]">
              <img src={mapStart} alt="" className="size-[calc(10*var(--u))]" />
              <img src={mapLine} alt="" className="-ml-[calc(6*var(--u))] h-[calc(16*var(--u))] w-[calc(76*var(--u))]" />
            </div>
            <div className="mt-3 border-l-2 border-lt-accent pl-4 lg:mt-0 lg:border-l-0 lg:border-t lg:border-lt-subtle/50 lg:pl-0 lg:pt-[calc(12*var(--y))]">
              <h4 className="lt-subtitle text-black">{item.principle}</h4>
              <p className="lt-body mt-0.5 text-lt-muted">{item.detail}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Slide>
  );
}

/* ---------- 13 · Section break ---------- */

/** Pieces of the scene, back to front. Positions are shares of the 1203 x 553 scene in Figma. */
const flowPieces = [
  { image: flowWarehouse, delay: 0.25, place: { left: "27.62%", top: "0.00%", width: "43.17%" } },
  { image: flowSupplierOffice, delay: 0, place: { left: "0.00%", top: "32.12%", width: "38.06%" } },
  { image: flowLoadingYard, delay: 0.5, place: { left: "54.14%", top: "41.04%", width: "45.86%" } },
  { image: flowRoad, delay: 0.85, place: { left: "27.18%", top: "40.84%", width: "37.89%" } },
];

function FrictionToSolutions() {
  return (
    <Slide id="friction-to-solutions" label="Friction to solutions" className="bg-lt-surface text-lt-ink">
      <div className="px-5 pt-12 text-center lg:pt-[calc(69*var(--y))]">
        <h2 className="font-lt-display text-[length:max(calc(38*var(--m)),calc(88*var(--u)))] font-semibold leading-[1.045] tracking-[-0.025em]">Friction to Solutions</h2>
        <p className="lt-subtitle mt-3 lg:mt-[calc(26*var(--u))]">How we solved each challenge</p>
      </div>
      <div
        role="img"
        aria-label="A supplier's office, a warehouse and a loading yard joined by a road with a truck on it"
        className="relative mx-auto my-8 aspect-[1203/553] w-[92%] lg:absolute lg:inset-x-0 lg:bottom-[calc(3*var(--y))] lg:my-0 lg:w-[calc(1203*var(--u))]"
      >
        {flowPieces.map((piece) => (
          <motion.img
            key={piece.image}
            src={piece.image}
            alt=""
            data-no-skeleton
            className="absolute"
            style={piece.place}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, delay: piece.delay, ease: [0.22, 1, 0.36, 1] }}
          />
        ))}
      </div>
    </Slide>
  );
}

export default function TruckFill() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="@container w-full">
        <div style={unit} className="[--m:1px] lg:[--m:min(1px,100cqw/976)]">
          <Cover />
          <About />
          <Audience />
          <LoadOwnerStory />
          <TruckOwnerStory />
          <ProblemsSolution />
          <MyRole />
          <Approach />
          <Decisions />
          <MarketInsights />
          <ThingsToSolve />
          <UxPriorities />
          <FrictionToSolutions />
        </div>
      </div>
    </MotionConfig>
  );
}
