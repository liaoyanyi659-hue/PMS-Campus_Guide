"use strict";
// The opening picture follows the light on campus: morning, midday, dusk or night, by Malaysian time.
// The first visit of a browser session also flies in from above the ring building (campus-opening.js).
// This file loads in the head, so the right light is there from the first paint.
window.PMS_LIGHT = (() => {
  const root = document.documentElement;
  const wide = window.matchMedia("(min-width: 851px)").matches;
  // Malaysia is UTC+8 all year.
  const now = () => {
    const hour = (Date.now() / 36e5 + 8) % 24;
    if (hour >= 6.5 && hour < 10) return "dawn";
    if (hour >= 10 && hour < 17.5) return "noon";
    if (hour >= 17.5 && hour < 19.6) return "dusk";
    return "night";
  };
  const scene = (name) => `photos/scene/${name}${wide ? "" : "-m"}`;
  let seen = "yes";
  try {
    seen = sessionStorage.getItem("pms-opening");
  } catch {}
  const flies =
    !seen &&
    !document.hidden &&
    ["", "#explore"].includes(location.hash) &&
    !navigator.connection?.saveData &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // The flight was filmed in the morning, so it lands on the morning picture.
  root.dataset.light = flies ? "dawn" : now();
  if (flies) root.classList.add("opening", "flying");
  const first = document.createElement("link");
  first.rel = "preload";
  first.as = "image";
  first.fetchPriority = "high";
  first.href = flies
    ? `${scene("campus-fly")}.webp`
    : root.dataset.light === "dawn"
      ? `${scene("campus-3d")}.webp?v=1.26`
      : `${scene(`campus-3d-${root.dataset.light}`)}.webp`;
  document.head.append(first);
  return { now, flies, scene };
})();
