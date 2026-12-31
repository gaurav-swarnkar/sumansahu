# Project structure

A map of the portfolio, so you can find and change anything yourself.

**The rule:** pages are in `src/pages/`, editable content (text, lists, colours) is in `src/data/`, images and videos are in `src/assets/`, styles are in `src/styles/`, helper code is in `src/lib/`, and reusable building blocks are in `src/components/`.

```
sumansahu/
├── index.html                 The HTML shell (title and meta tags come from .figma/make/site.json)
├── package.json               Dependencies and scripts (pnpm dev / pnpm build)
├── vite.config.ts             Build settings
├── PROJECT_STRUCTURE.md       This guide
│
├── src/
│   ├── main.tsx               Starts the app (you rarely touch this)
│   ├── App.tsx                ROUTES: every address and the page it shows
│   │
│   ├── pages/                 ONE FILE PER PAGE
│   │   ├── HomePage.tsx           /            Home (hero, intro text, menu)
│   │   ├── ProjectsPage.tsx       /projects    Project list + preview panels
│   │   ├── ProjectDetailPage.tsx  /project/…   Picks the project (and its ?v=2 page, if any)
│   │   ├── AboutPage.tsx          /about       My Journey, work, education, achievements
│   │   ├── BlogPage.tsx           /blog        List of articles
│   │   ├── BlogPostPage.tsx       /blog/…      One article (Markdown)
│   │   ├── NotFoundPage.tsx       Any address that does not exist
│   │   └── projects/          THE CASE STUDY CONTENT OF EACH PROJECT
│   │       ├── StudyPlanner.tsx       01 Study Planner: 13 slides
│   │       ├── StudyPlannerV2.tsx     The earlier, long Study Planner page, at /project/study-planner?v=2
│   │       ├── TruckFill.tsx          02 LetsTransport: 13 full-width slides from Figma
│   │       ├── RecipeStock.tsx        03 Enterprise Workflows
│   │       ├── BrandExperience.tsx    04 Brand Experience
│   │       ├── DesignSystems.tsx      05 Design Systems
│   │       └── shared.tsx             Shared titles, cards, image slots used by 03–05
│   │
│   ├── components/            REUSABLE PIECES used by several pages
│   │   ├── ProjectContent.tsx     Project page banner, Watch/Experience buttons + pop-ups,
│   │   │                          and the list that picks the right case study
│   │   ├── SiteMenu.tsx           Hamburger button and the site menu (Home, Projects, Blog, My Journey)
│   │   ├── PageFrame.tsx          Plain page: name, menu, one column (blog, not found)
│   │   ├── SectionShell.tsx       Frame of project pages and My Journey: side menu, loader, scrolling, phone tabs
│   │   ├── slides.tsx             Slide building blocks: Deck, Slide, Reveal and how slides are sized
│   │   ├── ProjectLoader.tsx      2-second loader when a project opens
│   │   ├── ProjectImage.tsx       Project image box: 16:12 (large), 16:8 (small) or 16:10 (screen), shimmer while loading
│   │   ├── ScreenCarousel.tsx     Swipeable image carousel with an explanation block on each slide
│   │   ├── PrototypeFrame.tsx     Shows one HTML prototype page, scaled to fit (optionally clickable)
│   │   ├── PrototypeShowcase.tsx  Tabbed clickable prototypes (After / Before)
│   │   ├── RetentionFlow.tsx      Interactive 100-student flow chart (Study Planner → Business Objectives)
│   │   ├── SegmentMindMap.tsx     Study Planner behavioral-segmentation mind map (outcomes → behaviours)
│   │   ├── JourneyMap.tsx         Study Planner user journey map: New vs Old journey tabs (stages × rows, emotion curve)
│   │   ├── ResearchTreemap.tsx    Study Planner key research highlights treemap (golden-ratio sections → findings, pastel)
│   │   ├── UserFlow.tsx           Study Planner user flow: New vs Old flowchart tabs (screens, decisions, loops, drop-offs)
│   │   ├── HScroll.tsx            Sideways scroller with a visible bar, ‹ › buttons and drag (journey map, user flow)
│   │   ├── ProjectMockups.tsx     Illustrated mockups drawn in code (Projects page, banners)
│   │   ├── ContactPanel.tsx       "Let's connect" sheet: message button, WhatsApp, email, phone, profiles
│   │   ├── MessageDialog.tsx      Popup with the message form (sent to workshop.sumansahu.in, Messages)
│   │   ├── IntroductionModal.tsx  Intro pop-up, not used right now
│   │   ├── JourneyCarousel.tsx    Video carousel on the About page
│   │   ├── HeroScene.tsx          Home page 3D scene: still picture first, then the live three.js loop
│   │   └── desk-scene/            The scene itself: desk-scene.ts (three.js), desk-scene-reactions.ts (clicks) and desk-scene.glb (Blender model)
│   │
│   ├── data/                  CONTENT YOU EDIT WITHOUT TOUCHING LAYOUT
│   │   ├── projects.ts            Project titles, categories, menu items, order, cover media
│   │   ├── projectThemes.ts       Background gradient of each project
│   │   ├── seo.ts                 Title, description and plain text of every page for Google and link previews
│   │   ├── contact.ts             Email, phone and WhatsApp shown in the contact panel
│   │   ├── samplePosts.ts         Placeholder articles, preview site only
│   │   └── about.ts               Journey slides, work experience, education, achievements
│   │
│   ├── styles/
│   │   └── index.css              Global CSS: Tailwind, fonts, brand colours, animations
│   │
│   ├── lib/                   HELPER CODE (no visible UI)
│   │   ├── pageReady.ts           Project loader timing (how long it shows)
│   │   ├── sectionPaging.ts       One scroll = one slide (LetsTransport, desktop)
│   │   ├── transitions.ts         Page and panel animations
│   │   ├── sendMessage.ts         Sends the message form to workshop.sumansahu.in
│   │   ├── visits.ts              Reports opened /portfolio?s=…&org=…&v=… links to workshop.sumansahu.in
│   │   └── mediaSkeleton.ts       Shimmer on every image/video until it loads (add data-no-skeleton to skip one)
│   │
│   └── assets/                ALL IMAGES AND VIDEOS
│       ├── images/
│       │   ├── common/            Used on several pages (suman-sahu.png profile photo)
│       │   ├── home/              desk-scene-still-light.webp (shown while the 3D scene loads)
│       │   ├── about/             college.png, design-thinking.png
│       │   └── projects/
│       │       ├── study-planner/     banner.webp, personas, students, learners
│       │       │   ├── sections/      In-page images: summary, business-objectives,
│       │       │   │                  behavioral-segments, research-highlights (.jpg)
│       │       │   │   ├── concept/   user-journey.png, ai-agent / weekly-calendar / guided-setup.png
│       │       │   │   └── solution/  <problem>-1/2/3.png screens for each Solution carousel
│       │       │   └── competitors/   logos and banners of competitor apps
│       │       ├── truck-fill/        3D renders (.webp) and icons (.svg) from Figma
│       │       └── recipe-stock/      photos and personas
│       └── videos/
│           ├── about/             journey-1 … journey-7.mp4, award.mp4
│           └── projects/
│               └── study-planner/ background.mp4 (Projects page), walkthrough.mp4 (Watch button)
│
├── public/                    Files copied as-is (reached by URL, not imported)
│   └── prototypes/                Clickable HTML prototypes opened by the Experience button
│       └── study-planner/         Small HTML screens built from Figma (1440 × 1024 each)
│           ├── index.html         Gallery of every page (open /prototypes/study-planner/)
│           ├── _template.html     Copy this to start a new page
│           ├── _shared/notesight.css  Notesight design system: colours, type, buttons, cards
│           ├── onboarding-after.html   Clickable Notsi onboarding (Project summary → After tab)
│           ├── onboarding-before.html  Clickable old onboarding (Project summary → Before tab)
│           └── recovery-1-home-nudge.html …
│
├── docs/                      Notes: case-study pattern
├── scripts/                   deploy-ftp.ps1 (upload dist/ to sumansahu.in by FTP)
├── .github/workflows/         Publishes the site to GitHub Pages
└── .figma/make/               Figma Make settings (site title/description in site.json)
```

## Common tasks

### Replace an image or video
1. Find it in `src/assets/…` (folders are named after the page or project).
2. **Easiest:** save your new file with **the same name**, over the old one. Nothing else changes.
3. **Different name or format** (for example `.png` to `.webp`): put the file in the same folder, then search the code for the old file name (in VS Code, Ctrl+Shift+F) and update the `import` line at the top of that file.

Example: the Study Planner banner image is imported in `src/data/projects.ts`:
```ts
import studyPlannerBanner from "../assets/images/projects/study-planner/banner.webp";
```

### Project section images (16:12 and 16:8)
The Study Planner slides (`StudyPlanner.tsx`) use `sections/cover-week.webp`, `sections/student-1/2/3.webp` and the solution screens; their short texts are in the lists above each slide. The rest of this part is about the earlier long page, `StudyPlannerV2.tsx`.

Study Planner images are in `src/assets/images/projects/study-planner/sections/`:

| File | Where | Shape |
|---|---|---|
| `summary.jpg` | Project summary, after the text | 16:12 (e.g. 1600×1200) |
| `business-objectives.jpg` | Business Objectives, before the cards | 16:8 (e.g. 1600×800) |
| `behavioral-segments.jpg` | Behavioral Segmentation, after the table | 16:12 |
| `research-highlights.jpg` | Key Research Highlights, after the cards | 16:12 |

**Concept section** (`sections/concept/`): `user-journey.png` (16:8) and one 16:12 image per concept: `ai-agent.png`, `weekly-calendar.png`, `guided-setup.png`.

**Solution section** (`sections/solution/`): three 16:10 screens (e.g. 1600×1000) per problem, shown as a carousel:
`overplanning-1/2/3.png`, `plan-action-fit-1/2/3.png`, `flexibility-1/2/3.png`, `recovery-1/2/3.png`, `momentum-1/2/3.png`.
Texts and screen captions are in the `journeyStages`, `concepts` and `solutions` lists near the top of `src/pages/projects/StudyPlannerV2.tsx`. Each slide is `{ src, title, text }`: the title and text appear in the block over the image. To add a 4th slide, add an import and one more line.
The **Concept Selection** (Pugh) matrix is built from the `pughConcepts` and `pughCriteria` lists in the same file: change a score (1 better, 0 same, -1 worse) or a weight, and totals, rank and the "Selected" column update automatically.

Replace a file with the same name and it shows up. Other sizes still work: the picture is cropped to fit the shape.
To add another one, in the page file write `<ProjectImage src={myImage} alt="…" />` (16:12) or add `size="small"` (16:8), and import the file at the top.

### HTML prototype screens (instead of images)
Prototype pages live in `public/prototypes/study-planner/`. Each is a 1440 × 1024 HTML screen styled by `_shared/notesight.css` (the onboarding pages carry their own styles, matching the old and new product). Show one as a still with `<PrototypeFrame page="…" />`, or as clickable tabs with `<PrototypeShowcase tabs={[…]} />` (used in the Study Planner project summary).
1. Copy `_template.html`, rename it (e.g. `ftue-2-goal.html`) and build the screen.
2. Add it to the `pages` list in `index.html` so it shows in the gallery.
3. Show it on the portfolio: in `src/pages/projects/StudyPlannerV2.tsx`, add `html: "study-planner/ftue-2-goal.html"` to a carousel slide (it replaces that slide's image), or place `<PrototypeFrame page="study-planner/ftue-2-goal.html" title="…" />` anywhere. It scales to fit its box.

### Change text on a project page
Open that project's file in `src/pages/projects/` and search for the sentence.

### Change a project's title, category, order or menu items
`src/data/projects.ts`. The order in the `projects` list is the order on the site.

### Change a project's background gradient
`src/data/projectThemes.ts`, one line per project id.

### Change About page text (work, education, achievements)
`src/data/about.ts`.

### Change colours, fonts or global animations
`src/styles/index.css`. Brand colours are defined under `@theme` (for example `--color-brand`).

### Write a blog article
In the workshop: Website > New, Section "Blogs", Status "Published". "Full text" takes Markdown (`## Heading`, `**bold**`, `![text](https://picture)`). With a Link and no text, the entry opens that site instead. It shows on the site within a minute.

### Search engines and link previews
`src/data/seo.ts` holds the titles and descriptions. `site-build/sitePages.ts` writes one HTML file per address into `pages/`; `public/blog.php` and `public/sitemap.php` add the articles. The server rules are in `site-build/htaccess.txt` (uploaded by hand as `.htaccess`). Favicon and share picture: `public/`.
The preview is built with `VITE_SAMPLE_POSTS=1` to show sample articles, and is always marked noindex.

### Add a new page
0. Add its title and description to `src/data/seo.ts`.
1. Create `src/pages/MyPage.tsx` with `export default function MyPage() { … }`.
2. In `src/App.tsx`, import it and add `<Route path="/my-page" element={<Animated><MyPage /></Animated>} />`.

### Add a new project
1. Add an entry to `projects` in `src/data/projects.ts` (give it a unique `id`).
2. Add its gradient in `src/data/projectThemes.ts`.
3. Create `src/pages/projects/MyProject.tsx` (copy `DesignSystems.tsx` as a starting point).
4. Register it in `caseStudies` at the top of `src/components/ProjectContent.tsx`.
5. Put its media in `src/assets/images/projects/<id>/` and `src/assets/videos/projects/<id>/`.

## Naming rules
- Pages: `SomethingPage.tsx`. Project case studies: the project name, for example `TruckFill.tsx`.
- Asset files and folders: lowercase words joined by hyphens, for example `persona-arjun.jpg`.
- One folder per page or project under `assets/images` and `assets/videos`.

## Before you publish
Run `pnpm build`. If it finishes without errors, the site is safe to push.
