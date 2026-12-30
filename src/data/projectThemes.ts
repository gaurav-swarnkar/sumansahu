/**
 * Backgrounds per project, all mixed from the portfolio palette (Deep Plum,
 * Pistachio Mist, Blush Cream): darker at the top-left where the white text
 * sits, opening up into a softer tone towards the bottom for the graphics.
 */
export const projectBackgrounds: Record<string, string> = {
  "study-planner": [
    "radial-gradient(75% 60% at 100% 100%, rgba(188,209,199,0.38) 0%, transparent 62%)",
    "linear-gradient(160deg, #281230 0%, #4b2756 45%, #6d4179 100%)",
  ].join(", "),
  "truck-fill": [
    "radial-gradient(80% 50% at 50% 100%, rgba(232,222,222,0.32) 0%, transparent 70%)",
    "linear-gradient(170deg, #1f0d26 0%, #351a3e 50%, #5c3268 100%)",
  ].join(", "),
  "recipe-stock": [
    "radial-gradient(75% 60% at 100% 100%, rgba(188,209,199,0.5) 0%, transparent 65%)",
    "linear-gradient(160deg, #1f352c 0%, #2e5646 50%, #4f7f6c 100%)",
  ].join(", "),
  "brand-experience": [
    "radial-gradient(80% 60% at 100% 100%, rgba(232,222,222,0.5) 0%, transparent 65%)",
    "linear-gradient(160deg, #3f2049 0%, #5c3268 50%, #8d6598 100%)",
  ].join(", "),
  "design-systems": [
    "radial-gradient(70% 55% at 0% 100%, rgba(92,50,104,0.55) 0%, transparent 65%)",
    "linear-gradient(150deg, #281230 0%, #43294d 42%, #45705f 100%)",
  ].join(", "),
};
