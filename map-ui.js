// The map shows the built part of the campus. Place positions stay in percent of the full aerial image.
const mapCrop = { x: 230, y: 0, w: 841, h: 1120, fullW: 1071, fullH: 1469 };
function mapPoint(p) {
  return {
    x: ((p[2] / 100) * mapCrop.fullW - mapCrop.x) / mapCrop.w,
    y: ((p[3] / 100) * mapCrop.fullH - mapCrop.y) / mapCrop.h,
  };
}
// The map and the lake at dusk are the largest pictures on the home page, and both are further down.
// Fetch each one when the reader is about half a screen away. It waits until the other scripts have
// filled the page; before that the map sits right under the opening picture.
document.addEventListener("DOMContentLoaded", () => {
  const near = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        near.unobserve(target);
        const img = target.querySelector("img[data-src]");
        if (img.dataset.srcset) img.srcset = img.dataset.srcset;
        img.src = img.dataset.src;
      }
    },
    { rootMargin: "500px 0px" },
  );
  document
    .querySelectorAll("#explore img[data-src]")
    .forEach((img) => near.observe(img.parentElement));
});
// A phone gets the lighter map; the sharper one follows when somebody zooms in.
const mapPicture = document.querySelector('.campus-image[data-view="plan"]');
function sharpenMap() {
  mapPicture.sizes = "1682px";
}
document.querySelectorAll("[data-map-view]").forEach((b) => {
  b.onclick = () => {
    document.querySelectorAll("[data-map-view]").forEach((x) =>
      x.setAttribute("aria-pressed", String(x === b)),
    );
    document.querySelectorAll("#canvas .campus-image").forEach((img) => {
      img.hidden = img.dataset.view !== b.dataset.mapView;
    });
  };
});
// Short names for the map, in English, Malay and Chinese. "main" places always show their name;
// the rest are dots until they are chosen, searched for or picked out by a category.
const mapNames = {
  行政办公室: ["Admin office", "Pejabat Admin", "行政办公室", "main"],
  旅游与酒店管理系: ["JPH", "JPH", "JPH"],
  伊斯兰中心: ["Islamic Centre", "Pusat Islam", "伊斯兰中心", "main"],
  体育综合设施: ["Sports complex", "Kompleks Sukan", "体育综合设施", "main"],
  发展与维修单位: ["Maintenance", "Penyenggaraan", "维修单位"],
  田径场: ["Track", "Trek", "田径场", "main"],
  图书馆: ["Library", "Perpustakaan", "图书馆", "main"],
  "Coop Mart": ["Coop Mart", "Coop Mart", "Coop Mart"],
  "Cafe Koi": ["Cafe Koi", "Cafe Koi", "Cafe Koi"],
  包裹中心: ["Parcels", "Parsel", "包裹中心", "main"],
  食堂: ["Cafeteria", "Kafeteria", "食堂", "main"],
  "Café Siber": ["Café Siber", "Café Siber", "Café Siber"],
  宿舍洗衣服务: ["Hostel laundry", "Dobi Kamsis", "宿舍洗衣"],
  "Bizz Mall 旁洗衣服务": ["Laundry", "Dobi", "洗衣"],
  "Bizz Mall": ["Bizz Mall", "Bizz Mall", "Bizz Mall"],
  机械工程系: ["JKM", "JKM", "机械工程系", "main"],
  "JRKV 教学区域": ["JRKV", "JRKV", "JRKV"],
  资讯与通讯科技系: ["JTMK", "JTMK", "JTMK", "main"],
  学生事务处: ["HEP", "HEP", "学生事务处"],
  "JP / JPA / JMSK 教学区域": ["JP / JPA", "JP / JPA", "JP / JPA"],
  学术区食堂: ["Cafe Akademik", "Cafe Akademik", "学术区食堂"],
  学生宿舍区: ["Hostels", "Kamsis", "宿舍区", "main"],
  游泳池: ["Pool", "Kolam", "游泳池", "main water"],
};
// Where a name sits best on the drawing, when that is not exactly on the place itself.
const mapNameSpots = {
  行政办公室: [62.4, 25.6],
  资讯与通讯科技系: [80.2, 36.4],
  图书馆: [70.7, 40.4],
  食堂: [74.4, 53.8],
  学生宿舍区: [85, 58.8],
  包裹中心: [91.2, 43.6],
  机械工程系: [77.4, 11.6],
  体育综合设施: [30.5, 73],
  游泳池: [45.6, 36.2],
};
const mapNameWidth = (() => {
  const pen = document.createElement("canvas").getContext("2d");
  return (text) => {
    pen.font = '600 13px "Noto Sans Latin", "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';
    return pen.measureText(text).width + 15;
  };
})();
// Push names and dots apart. Names share the move; a dot gives way to a name.
function layoutPlacePins(pins, width, height) {
  for (let pass = 0; pass < 160; pass++) {
    let moved = false;
    for (let a = 0; a < pins.length; a++)
      for (let b = a + 1; b < pins.length; b++) {
        const p = pins[a],
          q = pins[b],
          dx = q.x - p.x,
          dy = q.y - p.y,
          overX = (p.w + q.w) / 2 + 3 - Math.abs(dx),
          overY = (p.h + q.h) / 2 + 3 - Math.abs(dy);
        if (overX <= 0 || overY <= 0) continue;
        const share = p.dot === q.dot ? 0.5 : p.dot ? 1 : 0,
          axis = overX < overY ? "x" : "y",
          push = Math.min(overX, overY) + 0.1,
          side = (axis === "x" ? dx : dy) < 0 ? -1 : 1;
        p[axis] -= side * push * share;
        q[axis] += side * push * (1 - share);
        moved = true;
      }
    pins.forEach((pin) => {
      pin.x = Math.max(pin.w / 2 + 4, Math.min(width - pin.w / 2 - 4, pin.x));
      pin.y = Math.max(pin.h / 2 + 4, Math.min(height - pin.h / 2 - 4, pin.y));
    });
    if (!moved) break;
  }
  return pins;
}
function renderMapPins(visible) {
  const canvas = document.getElementById("canvas"),
    width = canvas.clientWidth || 600,
    height = canvas.clientHeight || (width * mapCrop.h) / mapCrop.w,
    language = Math.max(0, ["en", "ms", "zh"].indexOf(PMS_UI.language)),
    narrowed = filter !== "all" || !!searchQuery.trim(),
    // Mark the place whose card is showing; on a phone no card shows until one is chosen.
    chosen =
      !document.getElementById("detail").classList.contains("is-default") ||
      window.matchMedia("(min-width: 851px)").matches,
    taken = new Set(),
    pins = [];
  // The chosen place first, then main places: several places share one building.
  const rank = ({ p, i }) =>
    chosen && i === selected ? 0 : mapNames[p[0]]?.[3] ? 1 : 2;
  [...visible]
    .filter(({ p }) => p[2] !== null)
    .sort((a, b) => rank(a) - rank(b))
    .forEach(({ p, i }) => {
      const spot = `${p[2]},${p[3]}`;
      if (taken.has(spot)) return;
      taken.add(spot);
      const names = mapNames[p[0]],
        on = chosen && i === selected,
        dot = !on && !names?.[3] && !(narrowed && visible.length <= 9),
        name = names?.[language] || PMS_UI.translate(p[0]),
        at = mapPoint(mapNameSpots[p[0]] ? [0, 0, ...mapNameSpots[p[0]]] : p);
      pins.push({
        p,
        i,
        on,
        dot,
        name,
        kind: names?.[3]?.includes("water") && !on ? " water" : "",
        anchorX: at.x * width,
        anchorY: at.y * height,
        x: at.x * width,
        y: at.y * height,
        w: dot ? 24 : mapNameWidth(name),
        h: dot ? 24 : 27,
      });
    });
  layoutPlacePins(pins, width, height);
  const lines = pins
    .filter((pin) => pin.dot && Math.hypot(pin.x - pin.anchorX, pin.y - pin.anchorY) > 9)
    .map(
      (pin) =>
        `<line x1="${pin.anchorX}" y1="${pin.anchorY}" x2="${pin.x}" y2="${pin.y}"/>`,
    )
    .join("");
  const lake = mapPoint([0, 0, 46.8, 46.6]);
  document.getElementById("pins").innerHTML =
    `<svg class="pin-guides" width="${width}" height="${height}" aria-hidden="true">${lines}</svg>` +
    (narrowed
      ? ""
      : `<span class="map-water" data-no-translate aria-hidden="true" style="left:${lake.x * 100}%;top:${lake.y * 100}%">${["Lake", "Tasik", "校园湖"][language]}</span>`) +
    pins
      .map(
        ({ p, i, x, y, on, dot, name, kind }) =>
          `<button class="pin place-pin${dot ? " dot" : ""}${kind}" style="left:${x}px;top:${y}px" aria-label="查看${p[0]}" aria-pressed="${on}" data-id="${i}"><span data-no-translate>${name}</span></button>`,
      )
      .join("");
}
