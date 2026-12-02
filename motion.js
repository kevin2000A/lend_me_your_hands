// Motion layer. It runs only when the visitor has not asked for reduced motion (class "anim" on the root element).
// Without it the page is complete and static. The motion follows the video: words rise, the accent color sweeps in.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("anim")) return;
  window.MOTION = true;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const all = (sel) => [...document.querySelectorAll(sel)];

  // Wrap every word of a heading so that it can rise from behind its own baseline.
  const split = (el) => {
    let i = 0;
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 1) { walk(n); return; }
      if (n.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(" "); return; }
        const w = document.createElement("span"), wi = document.createElement("span");
        w.className = "w"; wi.className = "wi"; wi.style.setProperty("--i", i++); wi.textContent = part;
        w.append(wi); frag.append(w);
      });
      n.replaceWith(frag);
    });
    walk(el);
  };
  all("main h2, main h3").forEach(split);

  // Count a number up to its final value.
  const count = (el) => {
    if (el.dataset.done) return;
    el.dataset.done = "1";
    const to = parseFloat(el.dataset.count), dec = (el.dataset.count.split(".")[1] || "").length, suf = el.dataset.suffix || "";
    const t0 = performance.now(), dur = 1500;
    const step = (now) => {
      const p = clamp((now - t0) / dur);
      el.textContent = (to * (1 - Math.pow(1 - p, 4))).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // Elements enter once, when they scroll into view. Elements that arrive together are staggered.
  const io = new IntersectionObserver((es) => {
    let k = 0;
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      if (!el.style.getPropertyValue("--d")) el.style.setProperty("--d", `${Math.min(k++, 5) * 70}ms`);
      el.classList.add("on");
      el.querySelectorAll("[data-count]").forEach(count);
      if (el.dataset.count) count(el);
      io.unobserve(el);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  const tag = (els, cls) => els.forEach((el) => { if (cls) el.classList.add(cls); io.observe(el); });

  tag(all("main h2, main h3"), "rise");
  tag(all("main section > p, .subsec > p, .points li, .more, .tablewrap, .legend.kinds, .code, #cite .actions, main .fig"), "rv");
  tag(all(".asks li"), "slide");
  tag(all(".qn"), "popin");
  tag(all(".answer"), "sweep");
  tag(all(".wide"), "rv");
  tag(all(".hero"), "");
  tag(all(".facts, .gallery, #c-ring, #c-share"), "");

  // Reading progress under the navigation, and the wall of clips pulling back as it crosses the screen.
  // The letters of the cover title, so that they can appear one after another while the cover is pinned.
  const cover = document.querySelector(".cover"), coverImg = cover && cover.querySelector("img");
  if (cover) {
    let k = 0;
    cover.querySelectorAll(".cover-title").forEach((el) => [...el.childNodes].forEach((n) => {
      if (n.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      [...n.textContent].forEach((c) => {
        if (c === " ") { frag.append(" "); return; }
        const sp = document.createElement("span");
        sp.className = "cl"; sp.style.setProperty("--i", k++); sp.textContent = c;
        frag.append(sp);
      });
      n.replaceWith(frag);
    }));
  }
  const bar = document.querySelector(".progress"), wall = document.querySelector(".wide img");
  let queued = false;
  const frame = () => {
    queued = false;
    const max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max).toFixed(4) : 0})`;
    if (cover) {
      // Progress through the pinned cover. On an upright screen the view also travels from the robot to the meeting hands.
      const span = cover.offsetHeight - innerHeight;
      const p = span > 0 ? clamp(scrollY / span) : 1;
      cover.style.setProperty("--p", p.toFixed(3));
      // The title is complete at 0.62 and then holds until the pin lets go.
      cover.style.setProperty("--t", clamp((p - 0.18) / 0.44).toFixed(3));
      const e = clamp(p / 0.5), ease = e * e * (3 - 2 * e);
      coverImg.style.objectPosition = innerWidth < innerHeight ? `${(3 + 31 * ease).toFixed(2)}% 50%` : "";
    }
    if (wall) {
      const r = wall.parentElement.getBoundingClientRect();
      const p = clamp((innerHeight - r.top) / (innerHeight + r.height));
      wall.style.transform = `scale(${(1.26 - 0.26 * p).toFixed(4)})`;
    }
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  frame();

  // The teaser leans toward the pointer.
  const hero = document.querySelector(".hero"), board = document.querySelector(".board");
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    hero.addEventListener("pointermove", (e) => {
      const r = board.getBoundingClientRect();
      const x = clamp((e.clientX - r.left) / r.width, -0.6, 1.6) - 0.5, y = clamp((e.clientY - r.top) / r.height, -0.6, 1.6) - 0.5;
      board.style.setProperty("--rx", `${(-y * 2).toFixed(2)}deg`);
      board.style.setProperty("--ry", `${(x * 2.5).toFixed(2)}deg`);
    });
    hero.addEventListener("pointerleave", () => { board.style.setProperty("--rx", "0deg"); board.style.setProperty("--ry", "0deg"); });
  }

  // One marker slides along the list of sections to the current one.
  const list = document.querySelector(".toc ol");
  if (list) {
    const ind = document.createElement("i");
    ind.className = "toc-ind";
    list.append(ind);
    const place = () => {
      const a = list.querySelector("a.active");
      if (!a) return;
      ind.style.setProperty("--y", `${a.getBoundingClientRect().top - list.getBoundingClientRect().top}px`);
      ind.style.setProperty("--h", `${a.offsetHeight}px`);
    };
    // The list changes height while subsections open and close, so the marker follows for the length of that transition.
    let until = 0;
    const follow = () => { place(); if (performance.now() < until) requestAnimationFrame(follow); };
    new MutationObserver(() => { until = performance.now() + 600; follow(); }).observe(list, { subtree: true, attributes: true, attributeFilter: ["class"] });
    place();
  }
})();
