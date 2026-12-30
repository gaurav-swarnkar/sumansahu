/**
 * Backgrounds per project, mixed from the portfolio palette (red, charcoal, warm
 * grey): darker at the top-left where the white text sits, opening up into a
 * softer tone towards the bottom for the graphics.
 */
export const projectBackgrounds: Record<string, string> = {
  "study-planner": [
    "radial-gradient(75% 60% at 100% 100%, rgba(255,214,200,0.4) 0%, transparent 62%)",
    "linear-gradient(160deg, #8e2927 0%, #b93a36 50%, #d9665c 100%)",
  ].join(", "),
  "truck-fill": [
    "radial-gradient(80% 50% at 50% 100%, rgba(255,184,150,0.3) 0%, transparent 70%)",
    "linear-gradient(170deg, #2b2b30 0%, #3a3638 55%, #5f4a47 100%)",
  ].join(", "),
  "recipe-stock": [
    "radial-gradient(75% 60% at 100% 100%, rgba(233,240,220,0.35) 0%, transparent 65%)",
    "linear-gradient(160deg, #2f4a37 0%, #44694e 50%, #6b9273 100%)",
  ].join(", "),
  "brand-experience": [
    "radial-gradient(80% 60% at 100% 100%, rgba(255,226,190,0.42) 0%, transparent 65%)",
    "linear-gradient(160deg, #7d3a17 0%, #a8541f 50%, #cf7d3c 100%)",
  ].join(", "),
  "design-systems": [
    "radial-gradient(70% 55% at 0% 100%, rgba(185,58,54,0.4) 0%, transparent 65%)",
    "linear-gradient(150deg, #2b2b30 0%, #48484f 45%, #77777e 100%)",
  ].join(", "),
};
