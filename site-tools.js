// Shared reading tools: source labels, offline guide, site search and links between the pages.
(() => {
  const $ = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s));
  const text = (el) => el.textContent.replace(/\s+/g, " ").trim();
  const esc = (s) =>
    String(s).replace(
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
  let autoId = 0;
  const ensureId = (el) => el.id || (el.id = "reading-item-" + ++autoId);
  // Source labels describe provenance, not a new verification claim.
  function badge(el, label, kind = "experience") {
    const span = document.createElement("span");
    span.className = "source-badge " + kind;
    span.textContent = label;
    const h = el.querySelector("h2,h3,h4");
    if (h) h.after(span);
    else el.prepend(span);
  }
  all("#about .article")
    .filter((el) => el.querySelector('a[href*="pms.mypolycc.edu.my"]'))
    .forEach((el) => badge(el, "校方资料 · 见官网来源", "official"));
  // Load the Google map only when the area is opened.
  ["outing-satelit", "outing-bandar"].forEach((id) => {
    const area = document.getElementById(id);
    area.addEventListener(
      "toggle",
      () => {
        const map = area.querySelector("iframe[data-src]");
        map.src = map.dataset.src;
      },
      { once: true },
    );
  });
  // Download a self-contained text guide in the currently selected language.
  const offline = document.createElement("div");
  offline.className = "offline-entry";
  offline.innerHTML =
    '<div><strong>随身离线小指南</strong><p>保存报到、宿舍、课表与常用入口，没网络时也能查看。</p></div><button type="button" class="soft-button" id="download-pocket">下载离线指南</button><span id="pocket-status" role="status"></span>';
  $("#guide .guide-content").append(offline);
  const offlineIds = [
    "arrival-route",
    "orientation-clothes",
    "hostel-blocks",
    "hostel-facilities",
    "hostel-living",
    "hostel-vehicle",
    "hostel-return",
    "holiday-departure",
    "campus-network",
    "mobile-signal",
    "student-systems",
    "timetable-guide",
    "contacts",
  ];
  $("#download-pocket").onclick = () => {
    try {
      const parts = offlineIds
        .map((id) => {
          const copy = document.getElementById(id).cloneNode(true);
          copy
            .querySelectorAll("button,figure,img,iframe,input")
            .forEach((n) => n.remove());
          [copy, ...copy.querySelectorAll("details")].forEach(
            (n) => n.tagName === "DETAILS" && (n.open = true),
          );
          copy.querySelectorAll("a").forEach((a) => {
            if (a.getAttribute("href")?.startsWith("#"))
              a.removeAttribute("href");
            else if (a.hasAttribute("href"))
              a.href = new URL(a.getAttribute("href"), location.href).href;
          });
          return copy.outerHTML;
        })
        .join("");
      const title = tr("PMS 随身指南"),
        date = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Kuala_Lumpur",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date());
      const html = `<!doctype html><html lang="${currentLanguage}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>body{max-width:850px;margin:24px auto;padding:0 20px;font:16px/1.8 system-ui,sans-serif;color:#15334d}h1,h2,h3{line-height:1.4}section{margin:25px 0;padding-top:12px;border-top:1px solid #cedce5}a{color:#087d80;overflow-wrap:anywhere}table{border-collapse:collapse;width:100%}th,td{border:1px solid #cedce5;padding:10px;text-align:left}.source-badge,.detail-source,.updated-meta,small{font-size:13px;color:#52697d}details{margin:25px 0;padding-top:12px;border-top:1px solid #cedce5}details details{margin:0}summary{list-style:none}summary h3,summary h4{margin:0}.row-note{display:block;color:#52697d}.block-links a{margin-right:16px}@media print{body{max-width:none}a{color:inherit}section{break-inside:auto}}</style><body><h1>${esc(title)}</h1><p>${esc(tr("保存日期"))}：${date}</p><p>${esc(tr("离线文件保存的是下载时资料；外部链接需要联网。最新安排请查看网站与校方通知。"))}</p>${parts}</body></html>`;
      const url = URL.createObjectURL(
          new Blob([html], { type: "text/html;charset=utf-8" }),
        ),
        a = document.createElement("a");
      a.href = url;
      a.download = `PMS-pocket-guide-${currentLanguage}.html`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      $("#pocket-status").textContent = tr(
        "已准备下载，请在设备的下载列表保存文件。",
      );
    } catch {
      $("#pocket-status").textContent = tr("下载失败，请重试。");
    }
  };
  // Build a small local index. No queries leave the browser.
  const pages = {
    explore: "校园地图",
    guide: "新生指南",
    life: "校园生活",
    about: "认识 PMS",
    links: "常用服务",
  };
  let records = [];
  function buildSearchIndex() {
    // Read the page as it stands on screen, in the language being read.
    window.PMS_UI.refresh();
    records = places
      .map((p, i) => ({
        key: p[0],
        title: window.PMS_CMS?.title(p[0]) || tr(p[0]),
        body: [p[4], p[5], locationHints[p[0]] || "", window.PMS_BUILDINGS.searchText(p[0])]
          .map((v) => tr(v))
          .join(" "),
        aliases: searchAliases[p[0]] || "",
        page: "explore",
        place: i,
      }))
      .filter(
        (r) => !window.PMS_CMS?.hidden(r.title) && !window.PMS_CMS?.hidden(r.key),
      );
    const nested = ".club-card,.outing-place";
    all(
      "#guide #checklist,#guide details.place-row,#guide .club-card,#life .place-row,#life .outing-place,#about .article,#about .guide-block",
    ).forEach((el) => {
      if (el.hidden || el.closest("[hidden]")) return;
      const heading = el.querySelector("h2,h3,h4");
      if (!heading) return;
      // Clubs and shops have entries of their own.
      // Work on the text only: cloning the element would download its lazy photos.
      const title = text(heading),
        body = Array.from(el.querySelectorAll(nested), text)
          .reduce((rest, part) => rest.replace(part, ""), text(el))
          .replace(title, "")
          .trim();
      records.push({
        key: ensureId(el),
        title,
        body,
        note: el.matches(".place-row") ? text(el.querySelector(".row-note") || heading).replace(title, "") : "",
        page: el.closest(".page").id,
        target: el.id,
      });
    });
    const links = new Map();
    all(".resourcebar a,#guide .link-row").forEach((a) => {
      const href = a.getAttribute("href");
      if (links.has(href) || a.closest("[hidden]")) return;
      const small = a.querySelector("small,.row-note");
      links.set(href, {
        title: text(a).replace(small ? text(small) : "", "").trim(),
        body: small ? text(small) : "",
      });
    });
    links.set("complaints.html", { title: tr("设施报修"), body: tr("登录后准备设施报修文件。") });
    links.set("community.html", { title: tr("校园论坛"), body: "" });
    links.set(map3d, { title: tr("3D 校园地图"), body: "" });
    links.forEach((link, href) => records.push({ ...link, key: href, href, page: "links" }));
  }
  const searchButton = document.createElement("button");
  searchButton.type = "button";
  searchButton.className = "global-search-button";
  searchButton.textContent = "全站搜索";
  searchButton.setAttribute("aria-haspopup", "dialog");
  $("header .language-control").before(searchButton);
  const dialog = document.createElement("dialog");
  dialog.id = "global-search-dialog";
  dialog.className = "global-search-dialog";
  dialog.setAttribute("aria-labelledby", "global-search-title");
  dialog.innerHTML =
    '<div class="search-dialog-top"><h2 id="global-search-title">全站搜索</h2><button type="button" id="close-global-search" class="soft-button">关闭</button></div><label for="global-search-input">搜索地点、指南或学会</label><input type="search" id="global-search-input" placeholder="例如：wifi、停车、失物、打印" autocomplete="off"><p id="global-search-count" role="status" data-no-translate></p><div id="global-search-results" data-no-translate></div><div id="global-search-try" class="search-try" data-no-translate></div>';
  document.body.append(dialog);
  // What people type, and the entries that answer it, best one first.
  const lostFound = "community.html?category=lost_found",
    cidos = "https://polycc.cidos.edu.my/",
    spmp = "https://spmp.pms.edu.my/",
    papers = "https://drive.google.com/drive/folders/1A4c5a6CFvhPxrKgaGEKQq7LqVCpbeLjy",
    parcels = "https://datastudio.google.com/reporting/deb24628-453a-47b0-ab08-ba9ecd11f483/page/cwv3C";
  const topics = [
    ["wifi|wi-fi|网络|上网|无线网|internet|network|eduroam|rangkaian|password|密码|kata laluan", ["campus-network", "mobile-signal"]],
    ["手机信号|信号|sim|signal|line|isyarat|digi|celcom|maxis", ["mobile-signal"]],
    ["失物|丢了|不见了|遗失|捡到|lost|found|missing|hilang|jumpa barang", [lostFound]],
    ["祈祷室|祷告|清真寺|surau|prayer|mosque|masjid|solat", ["伊斯兰中心"]],
    ["保安|警卫|警察|security|guard|pengawal|keselamatan|polis", ["contact-security", "campus-gate"]],
    ["紧急|急事|emergency|kecemasan", ["contact-felo", "contact-security", "contact-switchboard"]],
    ["生病|看病|不舒服|医生|诊所|医院|sick|ill|unwell|doctor|clinic|hospital|sakit|doktor|klinik", ["contact-felo"]],
    ["药|买药|medicine|panadol|ubat", ["life-coop", "contact-felo"]],
    ["停车|泊车|开车|带车|车子|摩托|parking|car|motorcycle|motorbike|vehicle|parkir|kereta|motosikal|kenderaan", ["hostel-vehicle"]],
    ["巴士|公车|搭车|叫车|交通|bus|taxi|grab|transport|bas|teksi|pengangkutan", ["outing-transport", "muadzam-bus-terminal"]],
    ["饮水机|喝水|装水|热水|water|dispenser|drinking water|air minum|penapis air", ["hostel-facilities"]],
    ["厕所|洗手间|冲凉|冲凉房|洗澡|toilet|bathroom|shower|tandas|bilik air|bilik mandi", ["hostel-facilities"]],
    ["充电|插座|插头|charge|charging|socket|plug|cas|soket", ["hostel-facilities"]],
    ["晾衣|晒衣|dry clothes|drying area|jemur|ampaian", ["hostel-facilities"]],
    ["行李|要带什么|带什么|床垫|床单|枕头|棉被|luggage|packing|what to bring|mattress|pillow|bedding|bagasi|tilam|bantal|cadar", ["checklist", "hostel-living"]],
    ["坏了|报修|维修|投诉|broken|repair|fix|complaint|rosak|baiki|aduan", ["complaints.html", "hostel-living", "contact-felo"]],
    ["请假|离校|回家|放假|leave|go home|holiday|cuti|balik kampung", ["holiday-departure", "hostel-return"]],
    ["门禁|几点回|外出|curfew|gate hours|go out|outing|waktu keluar|keluar", ["hostel-return", "campus-gate", "outing-transport"]],
    ["学生卡|student card|matric card|kad pelajar|kad matrik", ["campus-gate", "hostel-return"]],
    ["报到|注册|钥匙|第一天|register|registration|check in|key|daftar|pendaftaran|kunci", ["arrival-route", "checklist"]],
    ["衣服|服装|穿什么|白衬衫|clothes|dress code|what to wear|white shirt|pakaian|baju", ["orientation-clothes", "hostel-return"]],
    ["宿舍|房间|室友|hostel|dorm|room|roommate|asrama|kamsis|bilik", ["hostel-blocks", "hostel-facilities", "hostel-living"]],
    ["奖学金|助学金|学费|缴费|福利|scholarship|fees|fee|tuition|welfare|biasiswa|ptptn|yuran|kebajikan", ["contact-hep"]],
    ["电话|联络|联系|phone|contact|number|telefon|hubungi|nombor", ["contact-switchboard", "contact-felo", "contact-hep"]],
    ["班主任|学业顾问|pa|academic adviser|academic advisor|penasihat|课表|课室|上课|timetable|schedule|class|classroom|jadual|kelas", ["timetable-guide"]],
    ["作业|功课|assignment|homework|tugasan|cidos", [cidos]],
    ["实习|intern|internship|latihan industri|li|spmp", [spmp]],
    ["考试|考题|考卷|历年考题|exam|past year|past paper|peperiksaan|soalan", [papers]],
    ["借书|看书|自习|图书馆|library|book|borrow|study|perpustakaan|buku|pinjam", ["life-library"]],
    ["打印|复印|列印|print|printer|printing|photostat|photocopy|cetak|fotokopi", ["life-siber", "life-koi", "hostel-living"]],
    ["洗衣|烘衣|洗衣机|laundry|washing machine|dryer|dobi|basuh", ["life-dobi-kamsis", "life-dobi-bizz"]],
    ["包裹|快递|parcel|delivery|shopee|lazada|bungkusan", ["life-parcel", parcels]],
    ["提款|提款机|银行|atm|bank|withdraw|keluarkan duit", ["campus-gate"]],
    ["吃饭|吃的|食堂|美食|早餐|午餐|晚餐|food|eat|canteen|cafeteria|breakfast|lunch|dinner|makan|makanan|kafeteria|kantin", ["life-cafeteria", "life-akademik", "life-koi"]],
    ["宵夜|夜宵|晚上|supper|late night|night|lewat malam|malam", ["life-coop", "life-cafeteria"]],
    ["日用品|买东西|便利店|shop|groceries|toiletries|kedai|barang harian", ["life-coop", "life-bizz"]],
    ["运动|健身|健身房|打球|羽毛球|篮球|排球|跑步|gym|fitness|sport|sports|badminton|basketball|gim|gimnasium|sukan|senaman", ["life-sukan", "pool-guide", "田径场"]],
    ["游泳|泳池|swim|swimming|pool|kolam|berenang", ["pool-guide"]],
    ["学会|社团|club|society|kelab|persatuan", ["club-joining", "club-interest", "club-representatives", "club-department"]],
    ["剪头发|剪发|理发|haircut|salon|barber|gunting rambut", ["outing-salon", "outing-satelit"]],
  ].map(([words, keys]) => [words.split("|"), keys]);
  const suggestions = {
    en: ["Wi-Fi", "Hostel", "Laundry", "Printing", "Parcel", "Lost", "Timetable", "Leave"],
    ms: ["Wi-Fi", "Asrama", "Dobi", "Cetak", "Bungkusan", "Hilang", "Jadual", "Cuti"],
    zh: ["网络", "宿舍", "洗衣", "打印", "包裹", "失物", "课表", "离校"],
  };
  const small = new Set(
    "a an the is are at in on of to for my i can do where what when how di ke ada mana apa boleh saya nak yang dan".split(" "),
  );
  const normal = (s) => s.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
  // Latin words match from the start of a word, so "ill" does not find "will".
  function contains(haystack, query) {
    if (!/^[a-z0-9]/.test(query)) return haystack.includes(query);
    const end = query.length < 4 ? "(?![a-z0-9])" : "";
    return new RegExp("(^|[^a-z0-9])" + query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + end).test(haystack);
  }
  function answers(query) {
    const scores = new Map();
    for (const [words, keys] of topics) {
      let base = 0;
      if (!query) break;
      for (const word of words) {
        if (query === word) base = 12;
        else if (word.length > 1 && (/^[a-z]/.test(word) ? (" " + query + " ").includes(" " + word + " ") : query.includes(word))) base = Math.max(base, 10);
        else if (query.length > (/^[a-z]/.test(query) ? 2 : 0) && word.startsWith(query)) base = Math.max(base, 5);
      }
      if (base) keys.forEach((key, i) => scores.set(key, Math.max(scores.get(key) || 0, base - i * 0.5)));
    }
    return scores;
  }
  // The words around the match; otherwise the row's own short line.
  function preview({ body, note }, query, answered) {
    const at = normal(body).indexOf(query);
    if (note && (answered || at < 0)) return note;
    const from = at > 60 ? at - 30 : 0,
      part = body.slice(from, from + 110);
    return (from ? "…" : "") + part + (from + 110 < body.length ? "…" : "");
  }
  function search() {
    const query = normal($("#global-search-input").value),
      count = $("#global-search-count"),
      container = $("#global-search-results"),
      more = $("#global-search-try");
    container.replaceChildren();
    more.replaceChildren();
    let matches = [];
    const known = answers(query);
    if (query) {
      const parts = query.split(" ").filter((w) => !small.has(w));
      matches = records
        .map((r) => {
          const title = normal(r.title),
            body = normal(r.body + " " + (r.aliases || "")),
            found = title === query ? 14 : contains(title, query) ? 7 : contains(body, query) ? 2 : parts.length > 1 && parts.every((w) => contains(title + " " + body, w)) ? 1 : 0;
          return { r, score: Math.max(found, known.get(r.key) || 0) };
        })
        .filter((x) => x.score)
        .sort((a, b) => b.score - a.score);
    }
    count.textContent = !query
      ? ""
      : matches.length
        ? `${tr("找到结果")}${currentLanguage === "zh" ? "：" : ": "}${matches.length}${matches.length > 30 ? " · " + tr("显示前 30 项，请缩小关键词范围。") : ""}`
        : tr("没有找到相关内容。换个说法，或试试下面这些。");
    matches.slice(0, 30).forEach(({ r }) => {
      const b = document.createElement(r.href ? "a" : "button");
      if (r.href) {
        b.href = r.href;
        if (/^https:/.test(r.href)) {
          b.target = "_blank";
          b.rel = "noopener noreferrer";
        }
      } else b.type = "button";
      b.className = "global-search-result";
      b.dataset.result = records.indexOf(r);
      const where = document.createElement("small"),
        title = document.createElement("strong"),
        words = document.createElement("span");
      where.textContent = tr(pages[r.page]);
      title.textContent = r.title;
      words.textContent = preview(r, query, known.has(r.key));
      b.append(where, title, words);
      container.append(b);
    });
    if (matches.length) return;
    const label = document.createElement("p"),
      list = document.createElement("div");
    label.textContent = tr("大家常找");
    suggestions[currentLanguage].forEach((word) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "soft-button";
      b.textContent = word;
      b.onclick = () => {
        $("#global-search-input").value = word;
        search();
        $("#global-search-input").focus();
      };
      list.append(b);
    });
    more.append(label, list);
    if (query) {
      const ask = document.createElement("p"),
        a = document.createElement("a");
      a.href = "community.html";
      a.textContent = tr("还是没有？到校园论坛问一问");
      ask.append(a);
      more.append(ask);
    }
  }
  function again() {
    if (!dialog.open) return;
    buildSearchIndex();
    search();
  }
  document.addEventListener("pms-cms-updated", () => requestAnimationFrame(again));
  document.addEventListener("pms-language-change", () => requestAnimationFrame(again));
  let scrollBefore = "";
  searchButton.onclick = () => {
    scrollBefore = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    again();
    $("#global-search-input").focus();
  };
  $("#close-global-search").onclick = () => dialog.close();
  dialog.addEventListener(
    "close",
    () => (document.body.style.overflow = scrollBefore),
  );
  $("#global-search-input").addEventListener("input", search);
  function reveal(target) {
    if (!target) return;
    for (let p = target; p; p = p.parentElement)
      if (p.tagName === "DETAILS") p.open = true;
    requestAnimationFrame(() => {
      target.scrollIntoView({ block: "start", behavior: "instant" });
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  }
  function jump(id) {
    const target = document.getElementById(id);
    if (!target) return;
    $(`[data-page="${target.closest(".page").id}"]`).click();
    reveal(target);
  }
  $("#global-search-results").onclick = (e) => {
    const b = e.target.closest("[data-result]");
    if (!b) return;
    const r = records[Number(b.dataset.result)];
    dialog.close();
    if (r.href) return;
    $(`[data-page="${r.page}"]`).click();
    if (r.place !== undefined) {
      $("#clear-search").click();
      selectPlace(r.place);
      reveal($("#detail"));
    } else reveal(document.getElementById(r.target));
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-read-target]");
    if (b) jump(b.dataset.readTarget);
    const a = e.target.closest('a[href^="#"]');
    if (a) {
      const target = document.getElementById(a.hash.slice(1));
      if (target?.closest(".page")) {
        e.preventDefault();
        jump(target.id);
      }
    }
  });
  const top = document.createElement("button");
  top.type = "button";
  top.className = "back-to-top";
  top.textContent = "返回顶部";
  top.hidden = true;
  top.onclick = () => {
    window.scrollTo({
      top: 0,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };
  document.body.append(top);
  window.addEventListener("scroll", () => (top.hidden = window.scrollY < 650), {
    passive: true,
  });
})();
