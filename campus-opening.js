"use strict";
// Runs right after the opening picture in index.html. See campus-light.js.
(() => {
  const root = document.documentElement,
    { now, flies, scene } = window.PMS_LIGHT,
    explore = document.getElementById("explore"),
    picture = (light) => document.querySelector(`.hero-stage [data-light="${light}"]`),
    themeColour = document.querySelector('meta[name="theme-color"]'),
    mist = { dawn: "#ccd4d7", noon: "#c5d6dc", dusk: "#e8c6aa", night: "#1b2c47" };
  let flying = flies,
    changing = false;

  // The phone's status bar takes the colour of the mist, and plain paper on the other pages.
  function tint() {
    themeColour.content = explore.classList.contains("active") ? mist[root.dataset.light] : "#f6f3ec";
  }
  new MutationObserver(() => {
    tint();
    if (!explore.classList.contains("active")) land();
  }).observe(explore, { attributes: true, attributeFilter: ["class"] });

  // Fade to the picture for this time of day, once it has loaded.
  async function follow() {
    const light = now(),
      before = picture(root.dataset.light),
      after = picture(light);
    if (flying || changing || before === after) return;
    changing = true;
    const image = after.querySelector("img");
    image.loading = "eager";
    try {
      await image.decode();
      before.classList.add("before");
      after.classList.add("after");
      root.dataset.light = light;
      tint();
      setTimeout(() => {
        before.classList.remove("before");
        after.classList.remove("after");
        changing = false;
      }, 1500);
    } catch {
      changing = false;
    }
  }

  const film = document.querySelector(".hero-film"),
    mark = document.querySelector(".hero-mark");
  function land() {
    if (!flying) return;
    flying = false;
    film.pause();
    root.classList.remove("opening", "flying");
    setTimeout(() => {
      film.remove();
      mark.remove();
      follow();
    }, 600);
  }
  async function fly() {
    try {
      sessionStorage.setItem("pms-opening", "seen");
    } catch {}
    film.poster = `${scene("campus-fly")}.webp`;
    film.src = `${scene("campus-fly")}.mp4`;
    film.addEventListener("ended", land);
    film.addEventListener("timeupdate", () => {
      // The words come in while the camera is still settling.
      if (film.duration - film.currentTime < 0.75) root.classList.remove("opening");
    });
    // Any touch, scroll or key goes straight to the page.
    ["pointerdown", "wheel", "touchmove", "keydown"].forEach((type) =>
      window.addEventListener(type, land, { passive: true, once: true }),
    );
    // A slow connection gets the still picture instead of a wait.
    const plays = await Promise.race([
      film.play().then(
        () => true,
        () => false,
      ),
      new Promise((done) => setTimeout(done, 1800, false)),
    ]);
    if (!plays) return land();
    mark.classList.add("leaving");
    setTimeout(land, 4500);
  }

  tint();
  if (flying) fly();
  else {
    film.remove();
    mark.remove();
  }
  setInterval(follow, 5 * 60 * 1000);
  document.addEventListener("visibilitychange", () => document.hidden || follow());
})();
