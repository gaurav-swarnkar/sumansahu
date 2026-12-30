/**
 * Backgrounds per project, all mixed from the portfolio palette (plum, taupe,
 * cream, burgundy): darker at the top-left where the white text sits, opening
 * up into a softer tone towards the bottom for the graphics.
 */
export const projectBackgrounds: Record<string, string> = {
  "study-planner": [
    "radial-gradient(75% 60% at 100% 100%, rgba(243,233,220,0.28) 0%, transparent 62%)",
    "linear-gradient(160deg, #360a19 0%, #56204a 48%, #7d4471 100%)",
  ].join(", "),
  "truck-fill": [
    "radial-gradient(80% 50% at 50% 100%, rgba(243,233,220,0.3) 0%, transparent 70%)",
    "linear-gradient(170deg, #2a0712 0%, #4a1024 55%, #6b2238 100%)",
  ].join(", "),
  "recipe-stock": [
    "radial-gradient(75% 60% at 100% 100%, rgba(243,233,220,0.35) 0%, transparent 65%)",
    "linear-gradient(160deg, #3d2f27 0%, #64534a 50%, #857062 100%)",
  ].join(", "),
  "brand-experience": [
    "radial-gradient(80% 60% at 100% 100%, rgba(243,233,220,0.42) 0%, transparent 65%)",
    "linear-gradient(160deg, #4f1638 0%, #673260 50%, #94648a 100%)",
  ].join(", "),
  "design-systems": [
    "radial-gradient(70% 55% at 0% 100%, rgba(103,50,96,0.55) 0%, transparent 65%)",
    "linear-gradient(150deg, #360a19 0%, #5a2a35 45%, #857062 100%)",
  ].join(", "),
};
