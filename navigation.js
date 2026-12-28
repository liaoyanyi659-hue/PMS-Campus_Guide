/* Additive navigation: existing page controllers and backend remain unchanged. */
(() => {
  "use strict";
  // All complaint entries use the existing dedicated login and safe return path.
  document.addEventListener('click', (event) => {
    const link=event.target.closest('a[href]');if(!link)return;
    const target=new URL(link.href,location.href);
    if(target.origin!==location.origin || target.pathname.split('/').pop()!=='complaints.html')return;
    let signedIn=false;try{signedIn=!!sessionStorage.getItem('pms-forum-token');}catch(_){}
    if(!signedIn){event.preventDefault();event.stopImmediatePropagation();location.assign('login.html?next=complaints.html');}
  },true);
  // The 3D map keeps its own language setting: open it in the language being read here.
  document.addEventListener('click', (event) => {
    if(event.target.closest('a[href*="/map-pms-3d/"]'))
      try{localStorage.setItem('pms3d.lang',JSON.stringify(window.PMS_UI?.language||'zh'));}catch(_){}
  },true);
  if (document.getElementById("pms-navigation-menu")) return;
  const header = document.querySelector("body > header");
  if (!header || !window.HTMLDialogElement) return;
  const labels = {
    en: [
      "Menu",
      "Close menu",
      "Campus services",
      "Forum",
      "Facility complaint",
      "Lost & Found",
      "Info & Events",
      "Explore PMS",
      "Campus map",
      "New students",
      "Campus life",
      "Discover PMS",
      "Account",
      "Community account",
      "Language",
      "Admin dashboard",
      "3D campus map",
    ],
    ms: [
      "Menu",
      "Tutup menu",
      "Perkhidmatan kampus",
      "Forum",
      "Aduan Fasiliti",
      "Lost & Found",
      "Info & Acara",
      "Terokai PMS",
      "Peta kampus",
      "Pelajar baharu",
      "Kehidupan kampus",
      "Kenali PMS",
      "Akaun",
      "Akaun komuniti",
      "Bahasa",
      "Panel pentadbir",
      "Peta kampus 3D",
    ],
    zh: [
      "菜单",
      "关闭菜单",
      "校园服务",
      "论坛",
      "设施报修",
      "失物招领",
      "资讯与活动",
      "探索 PMS",
      "校园地图",
      "新生指南",
      "校园生活",
      "认识 PMS",
      "账号",
      "社区账号",
      "语言",
      "管理后台",
      "3D 校园地图",
    ],
  };
  const existingLanguage = document.querySelector(
    "#language-select, #forum-language, #campus-language, #account-language",
  );
  let lang = "en";
  try {
    lang =
      window.PMS_UI?.language || localStorage.getItem("pms-language") || existingLanguage?.value || "en";
  } catch (_) {
    lang = existingLanguage?.value || "en";
  }
  if (!labels[lang]) lang = "en";
  const text = (n) => `<span data-nav-label="${n}">${labels[lang][n]}</span>`;
  const actions = document.createElement("div");
  actions.className = "pms-navigation-actions";
  actions.setAttribute("data-no-translate", "");
  actions.innerHTML = `<a class="pms-forum-direct" href="community.html">${text(3)}</a><button type="button" class="pms-menu-trigger" aria-controls="pms-navigation-menu" aria-expanded="false" aria-label="${labels[lang][0]}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>`;
  header.classList.add("pms-navigation-header");
  if (document.getElementById("language-select"))
    header.classList.add("pms-guide-header");
  header.append(actions);
  // The home page has its own tabs; other pages get matching links on small screens.
  const pageIcons = [
    '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z"/><path d="M9 3v15M15 6v15"/>',
    '<path d="M12 5C8 2 4 3 3 4v15c3-2 6-1 9 1 3-2 6-3 9-1V4c-3-2-6-1-9 1Zm0 0v15"/>',
    '<path d="M4 8h13v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5ZM17 9h2a3 3 0 0 1 0 6h-2M7 3v2M12 3v2"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/>',
  ];
  let bottomNav = null;
  if (!header.querySelector("nav button[data-page]")) {
    bottomNav = document.createElement("nav");
    bottomNav.className = "pms-bottom-nav";
    bottomNav.setAttribute("data-no-translate", "");
    bottomNav.setAttribute("aria-label", labels[lang][7]);
    bottomNav.innerHTML = ["explore", "guide", "life", "about"]
      .map(
        (page, i) =>
          `<a href="index.html#${page}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pageIcons[i]}</svg>${text(8 + i)}</a>`,
      )
      .join("");
    document.body.append(bottomNav);
    document.body.classList.add("has-bottom-nav");
  }
  const dialog = document.createElement("dialog");
  dialog.id = "pms-navigation-menu";
  dialog.setAttribute("aria-labelledby", "pms-menu-title");
  dialog.setAttribute("data-no-translate", "");
  dialog.innerHTML = `<div class="pms-menu-heading"><div><small>PMS EXPLORE</small><h2 id="pms-menu-title">${text(0)}</h2></div><button class="pms-menu-close" type="button" aria-label="${labels[lang][1]}" autofocus>×</button></div><nav class="pms-menu-links" aria-label="${labels[lang][0]}"><h3>${text(2)}</h3><a href="community.html">${text(3)}</a><a href="complaints.html">${text(4)}</a><a href="community.html?category=lost_found">${text(5)}</a><a href="campus.html">${text(6)}</a><h3>${text(7)}</h3>${["explore", "guide", "life", "about"].map((page, i) => `<a href="index.html#${page}" data-menu-page="${page}">${text(8 + i)}</a>${i ? "" : `<a href="https://liaoyanyi659-hue.github.io/map-pms-3d/" target="_blank" rel="noopener">${text(16)}</a>`}`).join("")}<h3>${text(12)}</h3><a href="login.html" id="pms-menu-account">${text(13)}</a><a href="profile.html" id="pms-menu-profile" hidden>My profile</a><a href="admin.html" id="pms-menu-admin" hidden>${text(15)}</a></nav><label class="pms-menu-language">${text(14)}<select id="pms-menu-language"><option value="en">English</option><option value="ms">Bahasa Melayu</option><option value="zh">中文</option></select></label>`;
  document.body.append(dialog);
  const trigger = actions.querySelector("button"),
    selector = dialog.querySelector("select");
  selector.value = lang;
  let savedScroll = 0,
    oldStyles = null;
  function close() {
    if (dialog.open) dialog.close();
  }
  trigger.addEventListener("click", () => {
    savedScroll = window.scrollY;
    oldStyles = {
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
    };
    dialog.showModal();
    document.body.style.position = "fixed";
    document.body.style.top = `-${savedScroll}px`;
    document.body.style.width = "100%";
    document.documentElement.classList.add("pms-menu-open");
    trigger.setAttribute("aria-expanded", "true");
  });
  dialog.querySelector(".pms-menu-close").addEventListener("click", close);
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        close();
    }
  });
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("pms-menu-open");
    trigger.setAttribute("aria-expanded", "false");
    if (oldStyles) {
      Object.assign(document.body.style, oldStyles);
      oldStyles = null;
      window.scrollTo(0, savedScroll);
    }
  });
  const pages = ["explore", "guide", "life", "about"];
  function showPage(page) {
    const b = header.querySelector(`nav button[data-page="${page}"]`);
    if (b) {
      b.click();
      return true;
    }
    return false;
  }
  dialog.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (!link) return;
    close();
    if (
      link.dataset.menuPage &&
      header.querySelector("nav button[data-page]")
    ) {
      e.preventDefault();
      history.pushState(null, "", "#" + link.dataset.menuPage);
      showPage(link.dataset.menuPage);
    }
  });
  function fromHash() {
    const page = location.hash.slice(1);
    if (pages.includes(page)) showPage(page);
  }
  window.addEventListener("hashchange", fromHash);
  window.addEventListener("popstate", fromHash);
  fromHash();
  function applyLanguage(value) {
    if (!labels[value]) return;
    lang = value;
    [dialog, actions, bottomNav].forEach((root) =>
      root?.querySelectorAll("[data-nav-label]").forEach((el) => {
        el.textContent = labels[lang][Number(el.dataset.navLabel)];
      }),
    );
    trigger.setAttribute("aria-label", labels[lang][0]);
    bottomNav?.setAttribute("aria-label", labels[lang][7]);
    dialog.querySelector("nav").setAttribute("aria-label", labels[lang][0]);
    dialog
      .querySelector(".pms-menu-close")
      .setAttribute("aria-label", labels[lang][1]);
    selector.value = lang;
  }
  selector.addEventListener("change", () => {
    applyLanguage(selector.value);
    if (existingLanguage) {
      existingLanguage.value = lang;
      existingLanguage.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
      try {
        localStorage.setItem("pms-language", lang);
      } catch (_) {}
    }
  });
  existingLanguage?.addEventListener("change", () =>
    applyLanguage(existingLanguage.value),
  );
  document.addEventListener('pms-language-change',e=>applyLanguage(e.detail));
  window.addEventListener("storage", (e) => {
    if (e.key === "pms-language") applyLanguage(e.newValue);
  });
  let token = "";
  try {
    token = sessionStorage.getItem("pms-forum-token") || "";
  } catch (_) {}
  // This link is only a convenience. The existing server still authorizes every admin action.
  if (token && window.PMS_FORUM_CONFIG?.api) {
    const url = new URL(window.PMS_FORUM_CONFIG.api);
    url.searchParams.set("action", "me");
    const controller = new AbortController(),
      timer = setTimeout(() => controller.abort(), 8000);
    fetch(url, {
      headers: { Authorization: "Bearer " + token },
      credentials: "omit",
      cache: "no-store",
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((r) => {
        if (r?.ok && r.user?.role === "admin")
          dialog.querySelector("#pms-menu-admin").hidden = false;
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
  }
})();
