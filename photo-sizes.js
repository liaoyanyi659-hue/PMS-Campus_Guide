// Card photos use the small copies in photos/small; tapping a photo opens the original.
// Notices with small print are never cropped.
// A photo that is not listed here (a new upload, a CMS image) is shown as it is.
(() => {
  "use strict";
  const small = {
    "photos/athletics-track.jpeg": [960, 720],
    "photos/bandar-pasar.jpeg": [720, 960],
    "photos/bizz-mall-laundry.jpeg": [960, 688],
    "photos/cafe-akademik-current.jpeg": [720, 960],
    "photos/cafe-koi.jpeg": [720, 960],
    "photos/cafeteria.jpeg": [720, 960],
    "photos/campus-blossoms.jpeg": [720, 960],
    "photos/campus-evening-lane.jpeg": [720, 960],
    "photos/campus-golden-sky.jpeg": [720, 960],
    "photos/campus-lake-day.jpeg": [960, 720],
    "photos/campus-lake-sunset.jpeg": [720, 960],
    "photos/campus-reflections.jpeg": [720, 960],
    "photos/campus-sports-dusk.jpeg": [960, 720],
    "photos/coop-mart-current.jpeg": [960, 720],
    "photos/coop-mart.jpeg": [710, 1536],
    "photos/cyber-cafe.jpeg": [710, 1536],
    "photos/felo-board.jpeg": [710, 1536, "photo-notice"],
    "photos/felo-office.jpeg": [710, 1536, "photo-notice"],
    "photos/jkm.png": [516, 387],
    "photos/jp-jpa-building-current.jpeg": [720, 960],
    "photos/jph-building.jpeg": [720, 960],
    "photos/jrkv-building.jpeg": [960, 720],
    "photos/jtmk-building-current.jpeg": [720, 960],
    "photos/jtmk.png": [546, 366],
    "photos/kamsis-office-current.jpeg": [720, 919],
    "photos/laundry-card-machine.jpeg": [720, 960],
    "photos/mini-library-notice.jpeg": [1284, 890, "photo-notice"],
    "photos/parcel-hours.jpeg": [710, 1536, "photo-notice"],
    "photos/pool-rules.jpeg": [710, 1536, "photo-notice"],
    "photos/pool-schedule.jpeg": [710, 1536, "photo-notice"],
    "photos/pusat-islam.jpeg": [960, 720],
    "photos/pusat-parcel.jpeg": [710, 1536],
    "photos/salon-interior.jpeg": [720, 956],
    "photos/salon-prices.jpeg": [1284, 949, "photo-notice"],
    "photos/sports-complex.jpeg": [960, 720],
    "photos/swimming-pool.png": [720, 1556],
    "photos/timetable-example.jpeg": [1284, 1722, "photo-notice"],
  };
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  // If a small copy is missing, show the original instead.
  document.addEventListener(
    "error",
    (e) => {
      const img = e.target;
      if (img.tagName !== "IMG" || !img.getAttribute("src")?.startsWith("photos/small/")) return;
      const original = img.closest("a")?.getAttribute("href");
      if (original?.startsWith("photos/")) img.src = original;
    },
    true,
  );
  window.PMS_PHOTO = (src, alt) => {
    const size = Object.hasOwn(small, src) && small[src];
    const url = size
      ? src.replace("photos/", "photos/small/").replace(/\.\w+$/, ".webp")
      : src;
    return `<img src="${esc(url)}"${size ? ` width="${size[0]}" height="${size[1]}" class="${size[2] || "photo-scene"}"` : ""} alt="${esc(alt)}" loading="lazy" decoding="async">`;
  };
})();
