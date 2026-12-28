/* Campus life: one row for each place. The row says whether it is open; tapping it opens the photo and details.
   Runs before site-tools.js, so the search index is always built from the current rows. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    L = (row) => row?.[{ en: 0, ms: 1, zh: 2 }[window.PMS_UI.language] ?? 0] || "";
  const groups = {
    "daily-services": [
      ["食堂", "life-cafeteria"],
      ["学术区食堂", "life-akademik"],
      ["Cafe Koi", "life-koi"],
      ["Coop Mart", "life-coop"],
      ["Café Siber", "life-siber"],
      ["Bizz Mall", "life-bizz"],
    ],
    "laundry-services": [
      ["宿舍洗衣服务", "life-dobi-kamsis"],
      ["Bizz Mall 旁洗衣服务", "life-dobi-bizz"],
      ["包裹中心", "life-parcel"],
      ["图书馆", "life-library"],
    ],
    // The sports complex row has its text in index.html; only its first line is filled in here.
    "sports-services": [
      ["游泳池", "pool-guide"],
      ["体育综合设施", "life-sukan"],
    ],
  };
  const updated = {
    食堂: "2026-10-04",
    学术区食堂: "2026-10-04",
    "Cafe Koi": "2026-10-04",
    "Café Siber": "2026-10-04",
    "Bizz Mall 旁洗衣服务": "2026-10-04",
    包裹中心: "2026-10-04",
    图书馆: "2026-10-04",
  };
  // Square pictures in photos/thumb/, about 6 KB each.
  const thumbs = new Set([
    "cafeteria",
    "cafe-akademik-current",
    "cafe-koi",
    "coop-mart-current",
    "cyber-cafe",
    "laundry-card-machine",
    "bizz-mall-laundry",
    "pusat-parcel",
    "swimming-pool",
    "sports-complex",
  ]);
  const icons = {
    图书馆: '<path d="M12 6C9 4 5 4 3 5v14c2-1 6-1 9 1 3-2 7-2 9-1V5c-2-1-6-1-9 1Zm0 0v14"/>',
    "Bizz Mall": '<path d="M5 8h14l1 12H4L5 8Zm4 3V7a3 3 0 0 1 6 0v4"/>',
  };
  function picture(name) {
    const shown = photoMarkup(name).match(/<a href="([^"]+)"/)?.[1] || "",
      own = shown.match(/^photos\/([\w-]+)\.(?:jpe?g|png)$/)?.[1];
    // The library's only photo is a printed notice, which cannot be read at this size.
    if (!shown || (own && !thumbs.has(own)))
      return `<span class="row-picture" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${icons[name] || icons["Bizz Mall"]}</svg></span>`;
    return `<img class="row-picture" src="${own ? `photos/thumb/${own}.webp` : shown}" width="96" height="96" alt="" loading="lazy" decoding="async">`;
  }
  function summary(name) {
    const title = window.PMS_CMS?.title(name),
      line = openingLine(name);
    return `<summary>${picture(name)}<h4 class="row-name"${title ? " data-no-translate" : ""}>${title ? safe(title) : name}</h4><span class="row-note" data-no-translate>${L(placeNotes[name])}</span><span class="row-status ${line.state}" data-no-translate>${line.text}</span></summary>`;
  }
  const safe = (v) =>
    String(v).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const known = (e) => e.hours?.some(([, time]) => /\d{2}:\d{2}/.test(time));
  const link = (href, label) =>
    `<p><a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a></p>`;
  const extra = {
    包裹中心: () =>
      "<p>打开包裹查询报表，找到自己的姓名、订单编号和 Bakul（篮子）号；记录后前往 Bizz Mall 的 Pusat Parcel，向柜台报手机号码最后四位领取包裹。</p>" +
      link(parcel, "打开包裹查询报表") +
      link("photos/parcel-hours.jpeg", "查看包裹中心营业时间告示"),
    游泳池: () => '<p class="detail-source">来源：泳池现场告示照片 · 2026年10月2日整理。</p>',
  };
  function body(name) {
    const e = lifeByName.get(name),
      managed = window.PMS_CMS?.title(name),
      about =
        name === "游泳池" && !managed ? "位于 JPH 旁，按日期及使用人群分时开放。" : e.desc,
      sections = sectionsMarkup(e).replace(/<(\/?)h3>/g, "<$1h5>");
    return `<div class="place-body">${photoMarkup(name)}<div class="place-text">${
      e.ms && e.ms !== name && e.ms !== safe(managed || "") ? `<p class="place-ms" data-no-translate>${e.ms}</p>` : ""
    }<p>${about}</p>${known(e) ? todayMarkup(name) + hoursMarkup(e) : ""}${sections}${extra[name]?.() || ""}${map3dMarkup(name)}<p class="updated-meta">资料更新：${updated[name] || "2026-10-02"}</p></div>${name === "游泳池" ? poolPhotoMarkup() : ""}</div>`;
  }
  const rows = new Map(),
    drawn = new Map();
  for (const [box, list] of Object.entries(groups))
    for (const [name, id] of list) {
      let row = $(id);
      if (!row) {
        row = document.createElement("details");
        row.id = id;
        row.className = "place-row";
      }
      row.dataset.place = name;
      // A row whose text is in the page keeps it.
      row.fixed = row.querySelector(".place-body");
      row.fixed?.querySelector(".updated-meta").insertAdjacentHTML("beforebegin", map3dMarkup(name));
      $(box).append(row);
      rows.set(name, row);
    }
  function draw() {
    for (const [name, row] of rows) {
      row.hidden = !!window.PMS_CMS?.hidden(name);
      const markup = summary(name) + (row.fixed ? "" : body(name));
      // Leave an unchanged row alone, so an open one is not disturbed.
      if (drawn.get(name) === markup) continue;
      drawn.set(name, markup);
      if (!row.fixed) row.innerHTML = markup;
      else {
        row.querySelector("summary")?.remove();
        row.insertAdjacentHTML("afterbegin", markup);
        const managed = lifeByName.get(name);
        if (managed && known(managed))
          row.querySelector(".hours,.schedule").outerHTML = hoursMarkup(managed);
      }
    }
    tick();
  }
  function tick() {
    for (const [name, row] of rows) {
      const line = openingLine(name),
        status = row.querySelector(".row-status");
      if (status.textContent !== line.text) status.textContent = line.text;
      status.className = "row-status " + line.state;
    }
    const now = new Date(),
      at = klClock(now).minutes,
      pad = (n) => String(n).padStart(2, "0"),
      day = new Intl.DateTimeFormat(L(["en-GB", "ms-MY", "zh-CN"]), {
        timeZone: "Asia/Kuala_Lumpur",
        weekday: "long",
      }).format(now);
    $("open-now-time").textContent = `${day} ${pad(Math.floor(at / 60))}:${pad(at % 60)}`;
  }
  draw();
  setInterval(tick, 60000);
  document.addEventListener("pms-cms-updated", draw);
  document.addEventListener("pms-language-change", draw);
})();
