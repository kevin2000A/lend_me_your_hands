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
  window.MOTION_SPLIT = split;

  // Count a number up to its final value.
  const count = (el) => {
    if (el.dataset.done) return;
    el.dataset.done = "1";
    const to = parseFloat(el.dataset.count), dec = (el.dataset.count.split(".")[1] || "").length;
    const t0 = performance.now(), dur = 1500;
    const step = (now) => {
      const p = clamp((now - t0) / dur);
      // The suffix is read on every frame, so a language switch during the count shows the new unit.
      el.textContent = (to * (1 - Math.pow(1 - p, 4))).toFixed(dec) + (el.dataset.suffix || "");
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
  const page = document.querySelector(".page"), pin = cover && cover.querySelector(".cover-pin");
  const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  // Scroll positions of the two later stops: the finished title, and the top of the page.
  const stops = () => { const T2 = page ? page.offsetTop : cover.offsetHeight - innerHeight; return { T1: Math.max(1, T2 - pin.offsetHeight), T2 }; };
  const bar = document.querySelector(".progress"), wall = document.querySelector(".wide img");
  let queued = false;
  const frame = () => {
    queued = false;
    const max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max).toFixed(4) : 0})`;
    if (cover) {
      // The pinned cover. p1 runs from the bare painting to the finished title, q from there to the page covering it.
      // On an upright screen the view also travels from the robot to the meeting hands during p1.
      const { T1, T2 } = stops();
      const p1 = clamp(scrollY / T1), q = clamp((scrollY - T1) / (T2 - T1));
      cover.style.setProperty("--p", p1.toFixed(3));
      // On an upright screen the title waits until the view has pushed in most of the way.
      cover.style.setProperty("--t", (innerWidth < innerHeight ? clamp((p1 - 0.5) / 0.46) : clamp((p1 - 0.08) / 0.8)).toFixed(3));
      cover.style.setProperty("--q", smooth(0, 1, q).toFixed(3));
      if (innerWidth < innerHeight) {
        // Upright screen: from the whole painting across the width to the painting filling the height, always keeping
        // the meeting fingers (38.5% across, 42% down) on a straight path from where they start to where they end.
        const H = pin.offsetHeight, W = innerWidth, e = smooth(0, 0.8, p1);
        const s = Math.pow(W / (2 * H), 1 - e) * (1 + 0.05 * smooth(0, 1, q));
        const fx = 0.385, fy = 0.42;
        const x = fx * W * (1 - e) + 0.5 * W * e, y = (0.46 * H - W / 4 + fy * W / 2) * (1 - e) + fy * H * e;
        coverImg.style.transform = `translate(${(x - fx * 2 * H * s).toFixed(1)}px, ${(y - fy * H * s).toFixed(1)}px) scale(${s.toFixed(4)})`;
      } else coverImg.style.transform = "";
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

  // One turn of the wheel carries the view to the next stop of the cover instead of leaving it halfway. Below the top of
  // the page scrolling is free. Scrolling up from inside the page stops at its top, and a new gesture returns to the cover.
  if (cover && page) {
    let gliding = false, shield = 0, quiet = 0;
    const hold = (dir) => { shield = dir; clearTimeout(quiet); quiet = setTimeout(() => { shield = 0; }, 190); };
    const glideTo = (to, ms) => {
      gliding = true;
      const from = scrollY, t0 = performance.now();
      const step = (now) => {
        // The glide moves at once and slows into the stop, so the wheel never seems to catch before the page moves.
        const u = clamp((now - t0) / ms), e = 1 - Math.pow(1 - u, 4);
        scrollTo({ top: from + (to - from) * e, behavior: "instant" });
        if (u < 1) requestAnimationFrame(step);
        else { gliding = false; hold(Math.sign(to - from)); }
      };
      requestAnimationFrame(step);
    };
    addEventListener("wheel", (e) => {
      const dy = e.deltaY;
      if (e.ctrlKey || Math.abs(dy) < 1) return;
      const { T1, T2 } = stops(), y = scrollY;
      if (gliding) { e.preventDefault(); return; }
      // The tail of the gesture that caused a glide must not start the next one.
      if (shield && Math.sign(dy) === shield && y <= T2 + 2) { e.preventDefault(); hold(shield); return; }
      if (y > T2 + 2) {
        if (dy < 0 && y + dy <= T2) { e.preventDefault(); scrollTo({ top: T2, behavior: "instant" }); hold(-1); }
        return;
      }
      if ((dy > 0 && y >= T2 - 2) || (dy < 0 && y <= 2)) return;
      e.preventDefault();
      glideTo(dy > 0 ? (y < T1 - 2 ? T1 : T2) : (y > T1 + 2 ? T1 : 0), 650);
    }, { passive: false });
    cover.querySelector(".cover-next").addEventListener("click", (e) => { e.preventDefault(); glideTo(stops().T2, 1000); });
  }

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
