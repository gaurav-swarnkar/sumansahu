/* Reports to the workshop (workshop.sumansahu.in) that a portfolio link was opened.
 *
 *   https://sumansahu.in/portfolio?s=resume&org=ABC
 *     s   = where the link was placed (the source), for example resume or linkedin
 *     org = the organisation the link was made for
 *     v   = the version of the resume the link stands in
 *
 * Resumes sent out before this had the address /portfolio/src=resume&v=O-2026_09. Those openings count too.
 *
 * Make the links and see the numbers in the workshop, under Visits. */
const WORKSHOP = "https://workshop.sumansahu.in";
const LIVE_HOSTS = ["sumansahu.in", "www.sumansahu.in"];

let reported = false;

/** Reports one opening for each page load. Copies of the site on other addresses stay silent. */
export function reportVisit() {
  const { hostname, pathname, search } = window.location;
  const oldLink = pathname.match(/^\/portfolio\/(.*=.*)$/)?.[1];
  const params = new URLSearchParams(oldLink ?? search);
  const source = params.get("s") ?? params.get("src") ?? "";
  const org = params.get("org") ?? "";
  const isPortfolioLink = /^\/portfolio(\/|$)/.test(pathname) || source !== "" || org !== "";
  if (reported || !isPortfolioLink || !LIVE_HOSTS.includes(hostname)) return;
  reported = true;

  // Plain text, so the browser sends it straight away and never holds up the page.
  const body = JSON.stringify({ s: source, org, v: params.get("v") ?? "", ref: document.referrer });
  try {
    if (!navigator.sendBeacon(`${WORKSHOP}/api/visit`, body)) throw new Error("not queued");
  } catch {
    fetch(`${WORKSHOP}/api/visit`, { method: "POST", body, keepalive: true, mode: "no-cors", credentials: "include" }).catch(() => {});
  }
}

/** The old /workshop addresses lead to the workshop's own site. */
export function openWorkshop() {
  window.location.replace(WORKSHOP);
}
