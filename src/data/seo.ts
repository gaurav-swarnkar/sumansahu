/*
 * What search engines and link previews show for each page: title, description and a
 * plain-text version of the page. Used while building (site-build/sitePages.ts writes one HTML
 * file per address) and in the browser (lib/usePageMeta.ts). Keep this file free of image
 * imports, because the build reads it too.
 *
 * Titles: under about 60 characters. Descriptions: under about 160.
 */
export const SITE_URL = "https://sumansahu.in";
export const SITE_NAME = "Suman Sahu";
export const WORKSHOP_URL = "https://workshop.sumansahu.in";
export const SHARE_IMAGE = "share.png"; // 1200 x 630, in public/
export const PROFILES = {
  linkedin: "https://www.linkedin.com/in/suman-sahu/",
  behance: "https://www.behance.net/sumansahu2",
  medium: "https://medium.com/@2013sumansahu",
};

export type PageMeta = {
  title: string;
  description: string;
  /** Main heading and paragraphs, for readers without JavaScript. */
  heading: string;
  text?: string[];
  noindex?: boolean;
};

export const pages: Record<string, PageMeta> = {
  "/": {
    title: "Suman Sahu | Product Designer for SaaS and AI Products",
    description: "Suman Sahu is a product designer with 6+ years designing SaaS and AI products in education, logistics, food-tech and gaming. See the case studies.",
    heading: "Designing Intelligent Product Experiences",
    text: ["Suman Sahu is a product designer with 6+ years of experience designing SaaS and commercial products across gaming, healthcare, food-tech and transportation."],
  },
  "/projects": {
    title: "UX Case Studies and Projects | Suman Sahu",
    description: "Product design case studies by Suman Sahu: an AI study planner, a truck booking marketplace, recipe-to-inventory automation, brand websites and design systems.",
    heading: "Projects",
    text: ["Product design case studies by Suman Sahu."],
  },
  "/project/study-planner": {
    title: "AI Study Planner: UX Case Study | Suman Sahu",
    description: "UX case study of a personalized AI study planner for Notesight: research with 12 students, five gaps between planning and doing, and one answer for each.",
    heading: "Study plans students actually follow.",
    text: [
      "Personalized AI Study Planner for Students, designed for Notesight. An AI study buddy that fits exam prep into a student's real week.",
      "The problem: having a study plan didn't mean following it. 1 in 10 students were still learning on Day 7, and average session time fell below 3 minutes.",
      "Research with 12 students and a review of 7 competitors showed five gaps: overplanning, poor fit with the day, no flexibility, weak recovery and lost momentum.",
      "The answers: plans sized to real time, sessions that fit the day, changes made by asking, missed sessions that move instead of vanishing, and progress students can see.",
      "Impact: 37% Day-7 retention, up from 10%. Figures are proportional, not the organization's real data.",
    ],
  },
  "/project/truck-fill": {
    title: "LetsTransport: AI Truck Booking UX Case Study | Suman Sahu",
    description: "Product design case study for LetsTransport, an AI-powered truck finder, booking and optimizer that connects shippers with spare truck capacity.",
    heading: "Smarter Transport. Better Optimization.",
    text: [
      "AI-powered truck finder, booking and optimizer for SME and Enterprise.",
      "LetsTransport is a logistic marketplace connecting demand with capacity. Shippers bring the loads, truck owners bring the trucks, and one platform connects them.",
    ],
  },
  "/project/recipe-stock": {
    title: "Recipe-to-Inventory Automation: UX Case Study | Suman Sahu",
    description: "Enterprise UX case study: a recipe-to-inventory system that reached 93% accurate stock estimates and cut the daily stock count from 2 hours to 15 minutes.",
    heading: "Recipe-to-Inventory Automation System",
    text: ["93% accurate stock estimates. Daily stock count cut from 2 hours to 15 minutes."],
  },
  "/project/brand-experience": {
    title: "Brand Websites & Digital Experiences | Suman Sahu",
    description: "Brand websites and digital experiences by product designer Suman Sahu: sites that tell the brand story, designed and shipped end to end.",
    heading: "Brand Websites & Digital Experiences",
    text: ["Websites that tell the brand story, designed and shipped end to end."],
  },
  "/project/design-systems": {
    title: "Scalable Design Systems for SaaS | Suman Sahu",
    description: "How Suman Sahu builds scalable design systems for SaaS platforms: one system for many products, from tokens to production components.",
    heading: "Scalable Design Systems for SaaS Platforms",
    text: ["One system, many products. Tokens to production components."],
  },
  "/about": {
    title: "My Journey: Experience and Education | Suman Sahu",
    description: "Suman Sahu's journey as a product designer: Polynomial.ai, SquareOff and Greenbook Labs, a BCA from NSHM Knowledge Campus, and a Service Award.",
    heading: "My Journey",
    text: [
      "Product Designer at Polynomial.ai, January 2022 to February 2026. Founding member of Pixel Studio, a design lab serving clients like Sutherland and GE. Service Award, 2023–24.",
      "UX/UI Designer at SquareOff, July to December 2021.",
      "UI Designer at Greenbook Labs, August 2019 to March 2021.",
      "Bachelor of Computer Applications, NSHM Knowledge Campus, Kolkata.",
    ],
  },
  "/blog": {
    title: "Blog: Notes on Product Design and AI | Suman Sahu",
    description: "Articles by product designer Suman Sahu on UX, product design and designing with AI.",
    heading: "Blog",
    text: ["Articles by Suman Sahu on UX, product design and designing with AI."],
  },
};

export const notFound: PageMeta = {
  title: "Page not found | Suman Sahu",
  description: "This page does not exist.",
  heading: "This page doesn't exist.",
  noindex: true,
};
