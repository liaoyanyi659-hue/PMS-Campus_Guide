"use strict";
(() => {
  const $ = (s) => document.querySelector(s),
    lang = () => {
      try {
        return localStorage.getItem("pms-language") || "en";
      } catch {
        return "en";
      }
    },
    L = (en, ms, zh) => ({ en, ms, zh })[lang()] || en,
    esc = (v) =>
      String(v ?? "").replace(
        /[&<>"']/g,
        (c) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[c],
      );
  async function api(action, data) {
    const u = new URL(window.PMS_FORUM_CONFIG.api);
    u.searchParams.set("action", action);
    const headers = {};
    try {
      const t = sessionStorage.getItem("pms-forum-token");
      if (t) headers.Authorization = "Bearer " + t;
    } catch {}
    if (data) headers["Content-Type"] = "application/json";
    const r = await fetch(u, {
        method: data ? "POST" : "GET",
        headers,
        body: data ? JSON.stringify(data) : undefined,
        credentials: "omit",
        cache: "no-store",
      }),
      j = await r.json();
    if (!r.ok || !j.ok) throw Error(j.error || "Connection unavailable");
    return j;
  }
  for (const id of ["login-form", "auth-form"]) {
    const f = $("#" + id);
    if (!f || f.elements.otp) continue;
    const label = document.createElement("label");
    label.setAttribute("data-ui-copy", "");
    label.textContent = L(
      "Admin authenticator / recovery code (if enabled)",
      "Kod pengesah / pemulihan pentadbir (jika aktif)",
      "管理员验证码 / 恢复码（已启用时填写）",
    );
    const input = document.createElement("input");
    input.name = "otp";
    input.autocomplete = "one-time-code";
    input.maxLength = 30;
    label.append(input);
    f.querySelector("[type=submit],button")?.before(label);
  }
  const consent = document.createElement("div");
  consent.className = "privacy-counts";
  consent.setAttribute("data-ui-copy", "");
  consent.innerHTML =
    '<label><input type="checkbox"> ' +
    L(
      "Allow anonymous usage counts (optional)",
      "Benarkan kiraan penggunaan tanpa identiti (pilihan)",
      "允许匿名使用次数统计（可选）",
    ) +
    "</label><span>" +
    L(
      "Page and place counts only. No search text, account or device IDs.",
      "Kiraan halaman dan tempat sahaja. Tiada teks carian, ID akaun atau peranti.",
      "仅统计页面和地点次数，不收集搜索词、账号或设备标识。",
    ) +
    "</span>";
  document.querySelector("footer")?.before(consent);
  let opted = false;
  try {
    opted = localStorage.getItem("pms-counts-opt-in") === "yes";
  } catch {}
  consent.querySelector("input").checked = opted;
  const page = location.pathname.endsWith("admin.html")
    ? "admin"
    : location.pathname.endsWith("campus.html")
      ? "campus"
      : location.pathname.endsWith("community.html")
        ? "community"
        : "guide";
  const count = (kind, target) => {
    if (opted) api("metric", { kind, target }).catch(() => {});
  };
  consent.querySelector("input").onchange = (e) => {
    opted = e.target.checked;
    try {
      localStorage.setItem("pms-counts-opt-in", opted ? "yes" : "no");
    } catch {}
    if (opted) count("page", page);
  };
  count("page", page);
  if (page !== "guide") return;
  const today = document.createElement("section");
  today.id = "today-pms";
  today.className = "plus-card";
  today.setAttribute("data-ui-copy", "");
  $("#explore .hero-campus")?.after(today);
  let updates = [];
  const tiles = {
    "Cafe Koi": "open-koi",
    "Coop Mart": "open-coop",
    学术区食堂: "open-akademik",
    食堂: "open-cafeteria",
  };
  const notes = {
    "Cafe Koi": ["South side of the ring building", "Selatan bangunan bulat", "校园中心环形楼，南侧"],
    "Coop Mart": ["In the hostel area, by the cafeteria", "Kawasan asrama, sebelah kafeteria", "宿舍区内，食堂旁"],
    学术区食堂: ["Cafe Akademik", "Cafe Akademik", "Cafe Akademik"],
    食堂: ["DuitNow, TNG or cash", "DuitNow, TNG atau tunai", "DuitNow、TNG、现金"],
    图书馆: ["Level 1, Bilik Studio UIDM", "Aras 1, Bilik Studio UIDM", "1 楼，Bilik Studio UIDM"],
    包裹中心: ["Inside Bizz Mall", "Di dalam Bizz Mall", "在 Bizz Mall 里面"],
    "Café Siber": ["Below the HEP office", "Di bawah pejabat HEP", "学生事务处楼下"],
  };
  const minutes = (v) => Number(v.slice(0, 2)) * 60 + Number(v.slice(3));
  const nextOpening = (name) => {
    for (let days = 0; days < 7; days++) {
      const date = new Date(Date.now() + days * 864e5),
        t = todaySchedule(name, date),
        slot = t.slots.find((v) => !v.label && (days || minutes(v.a) > t.clock.minutes));
      if (slot) return { days, date, slot, at: days * 1440 + minutes(slot.a) };
    }
    return null;
  };
  function drawToday() {
    const locale = { en: "en-GB", ms: "ms-MY", zh: "zh-CN" }[lang()] || "en-GB",
      weekday = (date) =>
        new Intl.DateTimeFormat(locale, { timeZone: "Asia/Kuala_Lumpur", weekday: "long" }).format(date),
      now = new Date(),
      clock = klClock(now).minutes,
      time = `${String(Math.floor(clock / 60)).padStart(2, "0")}:${String(clock % 60).padStart(2, "0")}`;
    const listed = places.map((p) => ({ p, t: todaySchedule(p[0]) }));
    // Sessions with a label are limited to a group (e.g. pool), so they go last.
    const open = listed
      .filter(({ t }) => t.state === "open")
      .map(({ p, t }) => ({
        p,
        slot: t.slots.find((v) => t.clock.minutes >= minutes(v.a) && t.clock.minutes < minutes(v.b)),
      }))
      .sort(
        (x, y) =>
          !!x.slot?.label - !!y.slot?.label ||
          minutes(x.slot?.b || "23:59") - minutes(y.slot?.b || "23:59"),
      );
    // Departments and offices never had a timetable; only count places that do.
    const unknown = listed.filter(
      ({ p, t }) =>
        t.state === "unknown" &&
        lifeByName.get(p[0])?.hours?.some((h) => /\d{2}:\d{2}/.test(h[1])),
    );
    const name = (p) =>
      `<span class="place-name">${esc(window.PMS_CMS?.title(p[0]) || tr(p[0]))}</span>${
        notes[p[0]] ? `<span class="place-note">${L(...notes[p[0]])}</span>` : ""
      }`;
    const clockText = (label, value) =>
      `<span class="place-time"><i>${esc(label)}</i>${value}</span>`;
    const tile = (p, when) =>
      `<button type="button" data-today-place="${esc(p[0])}"><img src="photos/scene/${tiles[p[0]]}.webp" width="640" height="690" alt="" loading="lazy" decoding="async">${name(p)}${when}</button>`;
    const row = (p, when) =>
      `<li><button type="button" data-today-place="${esc(p[0])}"${notes[p[0]] ? "" : ' class="no-note"'}>${name(p)}${when}</button></li>`;
    const until = (slot) => clockText(L("until", "hingga", "开到"), slot.b);
    const pictured = open.filter(({ p }) => tiles[p[0]]),
      others = open.filter(({ p }) => !tiles[p[0]]).slice(0, 4);
    let pictures = pictured.map(({ p, slot }) => tile(p, until(slot))).join(""),
      caption = `${weekday(now)} ${time}`;
    if (!open.length) {
      caption += L(". Everything is closed. Opening next:", ". Semua tutup. Buka seterusnya:", "，都关门了。接下来开门的是：");
      pictures = Object.keys(tiles)
        .map((key) => ({ p: placeNamed(key), next: nextOpening(key) }))
        .filter(({ p, next }) => p && next)
        .sort((x, y) => x.next.at - y.next.at)
        .map(({ p, next }) =>
          tile(
            p,
            clockText(
              next.days === 0
                ? L("today", "hari ini", "今天")
                : next.days === 1
                  ? L("tomorrow", "esok", "明天")
                  : weekday(next.date),
              next.slot.a,
            ),
          ),
        )
        .join("");
    }
    const rows = !open.length ? "" :
      others.map(({ p, slot }) => row(p, until(slot))).join("") +
      unknown
        .map(({ p }) =>
          row(
            p,
            `<span class="place-unknown">${L("Hours unconfirmed today", "Waktu hari ini belum disahkan", "今日时间待确认")}</span>`,
          ),
        )
        .join("");
    today.innerHTML = `<div class="today-heading"><h2>${L("Open now", "Buka sekarang", "现在开着")}</h2><p class="today-date">${esc(caption)}</p></div>${
      pictures ? `<div class="open-tiles">${pictures}</div>` : ""
    }${rows ? `<ul class="open-rows">${rows}</ul>` : ""}<a class="today-link" href="#open-now">${L("All opening hours", "Semua waktu buka", "全部开放时间")}</a><p class="today-caution">${L("Based on the regular timetable, not live.", "Berdasarkan jadual biasa, bukan status langsung.", "按平时的时间表推算，不是实时状态。")}</p>${
      updates.length
        ? `<div class="today-updates"><h3>${L("Today's updates", "Info hari ini", "今日资讯")}</h3>${updates
            .slice(0, 3)
            .map((u) => `<p><a data-user-content href="campus.html?update=${Number(u.id)}">${esc(u.title)}</a></p>`)
            .join("")}</div>`
        : ""
    }`;
  }
  today.onclick = (e) => {
    const b = e.target.closest("[data-today-place]");
    if (!b) return;
    const i = places.findIndex((p) => p[0] === b.dataset.todayPlace);
    if (i >= 0) {
      selectPlace(i);
      $("#detail").scrollIntoView({ behavior: "smooth", block: "start" });
      count("place", places[i][0]);
    }
  };
  api("updates")
    .then((r) => {
      const d = klClock().date;
      updates = r.updates.filter((u) => {
        const start = new Date(u.starts_at.replace(" ", "T") + "Z"),
          end = new Date(u.ends_at.replace(" ", "T") + "Z");
        return klClock(start).date <= d && klClock(end).date >= d;
      });
      drawToday();
    })
    // The updates page itself says when it cannot be reached.
    .catch(() => {});
  drawToday();
  document.addEventListener("pms-cms-updated", drawToday);
  setInterval(drawToday, 60000);
  $("#language-select")?.addEventListener("change", () =>
    setTimeout(drawToday, 0),
  );
  document.addEventListener("click", (e) => {
    const b = e.target.closest("#directory [data-id],#pins [data-id]");
    if (b) {
      const p = places[Number(b.dataset.id)];
      if (p) count("place", p[0]);
    }
  });
  let searchTimer;
  $("#place-search")?.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      if (
        $("#place-search").value.trim() &&
        !places.some((p) => matchesPlace(p, $("#place-search").value.trim()))
      )
        count("search_miss", "no_results");
    }, 1500);
  });
  const feedback = document.createElement("details");
  feedback.className = "plus-compact";
  feedback.setAttribute("data-ui-copy", "");
  feedback.innerHTML =
    "<summary>" +
    L(
      "Submit correction for administrator review",
      "Hantar pembetulan untuk semakan pentadbir",
      "提交更正，由管理员审核",
    ) +
    "</summary><p>" +
    L(
      "Log in on Community first. The original copy/share option remains below.",
      "Log masuk di Komuniti dahulu. Pilihan salin/kongsi asal masih tersedia.",
      "请先在社区登录。原有复制 / 分享方式仍保留。",
    ) +
    '</p><form id="correction-form"><label>' +
    L("Correction / source", "Pembetulan / sumber", "更正内容 / 来源") +
    '<textarea name="message" minlength="10" maxlength="4000" rows="4" required></textarea></label><label>' +
    L(
      "Evidence link (HTTPS, optional)",
      "Pautan bukti (HTTPS, pilihan)",
      "证据链接（HTTPS，可选）",
    ) +
    '<input name="evidence_url" type="url" maxlength="1000"></label><button type="submit">' +
    L("Submit for review", "Hantar untuk semakan", "提交审核") +
    '</button> <button id="my-corrections" type="button">' +
    L("My corrections", "Pembetulan saya", "我的更正") +
    '</button><p id="correction-status" class="plus-status" role="status"></p></form><div id="correction-history"></div>';
  // A nested form is invalid: place the live form beside the original manual form.
  $("#report-dialog")?.append(feedback);
  $("#correction-form").onsubmit = async (e) => {
    e.preventDefault();
    const f = e.currentTarget,
      b = f.querySelector("[type=submit]");
    b.disabled = true;
    try {
      const data = Object.fromEntries(new FormData(f));
      data.target = $("#report-place").value;
      await api("feedback_submit", data);
      f.reset();
      $("#correction-status").textContent = L(
        "Submitted. The guide changes only after administrator review and editing.",
        "Dihantar. Panduan berubah selepas semakan dan suntingan pentadbir.",
        "已提交。管理员审核并编辑后，指南才会更新。",
      );
    } catch (err) {
      $("#correction-status").textContent = err.message;
    } finally {
      b.disabled = false;
    }
  };
  $("#my-corrections").onclick = async () => {
    try {
      const r = await api("feedback_my");
      $("#correction-history").innerHTML =
        r.feedback
          .map(
            (f) =>
              `<div class="verification"><strong>${esc(f.target)} · ${esc(f.status)}</strong><p data-user-content>${esc(f.message)}</p><p data-user-content>${esc(f.review_note || "")}</p></div>`,
          )
          .join("") ||
        L("No corrections yet.", "Belum ada pembetulan.", "暂无更正记录。");
    } catch (err) {
      $("#correction-status").textContent = err.message;
    }
  };
})();
