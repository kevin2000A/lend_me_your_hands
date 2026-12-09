// Page behaviour: public information from site.config.js, the teaser, videos that load when they are reached,
// the list of sections, and the BibTeX copy button.
(() => {
  const S = window.SITE;
  // The page language can load a dictionary, and a page in a subfolder says where the shared files are.
  const tr = (s) => (window.T && window.T[s]) || s;
  const BASE = document.documentElement.dataset.base || "";
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const mark = (s) => (/TODO/.test(s) ? `<span class="todo">${esc(s)}</span>` : esc(s));

  // Authors and affiliations. They are written again when the language changes in place.
  const people = () => {
  const venue = document.getElementById("venue");
  if (S.venue) { venue.textContent = S.venue; venue.hidden = false; }
  const many = S.affiliations.length > 1;
  document.getElementById("authors").hidden = !S.authors.length;
  document.getElementById("affil").hidden = !S.affiliations.length && !Object.keys(S.notes).length;
  document.getElementById("authors").innerHTML = S.authors.map((a) => {
    const sup = [many ? a.aff.join(",") : "", a.note].filter(Boolean).join("");
    const name = a.url ? `<a href="${esc(a.url)}" target="_blank" rel="noopener">${mark(a.name)}</a>` : mark(a.name);
    return `<span class="au">${name}${sup ? `<sup>${esc(sup)}</sup>` : ""}</span>`;
  }).join(", ");
  document.getElementById("affil").innerHTML = S.affiliations.map((x, i) => `<span class="au">${many ? `<sup>${i + 1}</sup>` : ""}${mark(tr(x))}</span>`).join(", ") +
    (Object.keys(S.notes).length ? "<br>" : "") + Object.entries(S.notes).map(([k, v]) => `<span class="au"><sup>${esc(k)}</sup>${esc(tr(v))}</span>`).join(" &emsp; ");
  };
  people();
  window.SITE_TEXT = people;
  document.querySelectorAll("[data-link]").forEach((a) => {
    const url = S.links[a.dataset.link];
    if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; }
    else { a.removeAttribute("href"); a.removeAttribute("target"); a.removeAttribute("rel"); a.classList.add("soon"); a.setAttribute("aria-disabled", "true"); }
  });
  const codeBox = document.querySelector(".code");
  codeBox.hidden = !S.bibtex;
  document.getElementById("bib").innerHTML = S.bibtex.split("TODO").map(esc).join('<span class="todo" style="color:#171b16">TODO</span>');
  if (S.bibtex) {
    const monoIO = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      codeBox.classList.add("mono-on");
      monoIO.unobserve(codeBox);
    }), { rootMargin: "900px 0px" });
    monoIO.observe(codeBox);
  }

  // Example clips of the gallery
  const CLIPS = ["egodex_legos", "egoverse_lightwheel", "egodex_cards", "egoverse_microagi", "egodex_color", "egoverse_mecka", "egodex_braid", "egoverse_aria", "egoverse_microagi2"];
  document.getElementById("gallery").innerHTML = CLIPS.map((n, i) =>
    `<div class="tile" style="--i:${i}"><video class="lazy" data-src="${BASE}assets/clips/${n}.mp4" data-poster="${BASE}assets/clips/${n}.webp" muted loop playsinline preload="none"></video></div>`).join("");

  // Load off-screen video posters only as they approach the viewport, so initial load stays focused on the cover.
  const loadPoster = (v) => { if (v.dataset.poster && !v.poster) v.poster = v.dataset.poster; };
  const posterIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    loadPoster(e.target);
    posterIO.unobserve(e.target);
  }), { rootMargin: "900px 0px" });
  document.querySelectorAll("video[data-poster]").forEach((v) => posterIO.observe(v));

  // The teaser starts by itself unless the visitor asked for less motion. Looping clips load and play only while visible.
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const teaser = document.getElementById("teaser");
  if (teaser) {
    const loadTeaser = () => {
      loadPoster(teaser);
      if (!teaser.src && teaser.dataset.src) teaser.src = teaser.dataset.src;
    };
    const teaserNear = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      loadTeaser();
      teaserNear.unobserve(teaser);
    }), { rootMargin: "600px 0px" });
    teaserNear.observe(teaser);
    // The teaser sits below the cover, so it plays while it is on screen and rests otherwise.
    if (!calm) {
      new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) { loadTeaser(); teaser.play().catch(() => {}); }
        else if (teaser.src) teaser.pause();
      }), { threshold: 0.2 }).observe(teaser);
    }
  }

  const isHiddenMode = (v) => {
    const fig = v.dataset.m && v.closest(".modes");
    return Boolean(fig && fig.dataset.mode !== v.dataset.m);
  };
  const lazy = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) {
      loadPoster(v);
      if (isHiddenMode(v)) return;
      if (!v.src) v.src = v.dataset.src;
      if (!calm) v.play().catch(() => {});
    } else if (v.src) v.pause();
  }), { rootMargin: "200px 0px" });
  // With reduced motion the gallery keeps its poster images, and the larger clip gets controls instead of starting by itself.
  document.querySelectorAll("video.lazy").forEach((v) => {
    if (!calm) lazy.observe(v);
    else if (!v.closest(".gallery") && !("still" in v.dataset)) { v.src = v.dataset.src; v.controls = true; }
  });

  // The loop of a pipeline figure is shown once it actually plays. Until then, and with reduced motion, the image stays.
  document.querySelectorAll(".flow video").forEach((v) => v.addEventListener("playing", () => v.classList.add("playing")));

  // The switch of a figure with two modes
  document.querySelectorAll(".modes").forEach((fig) => fig.querySelectorAll(".switch button").forEach((b) => b.addEventListener("click", () => {
    fig.dataset.mode = b.dataset.set;
    fig.querySelectorAll(".switch button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    fig.querySelectorAll("video[data-m]").forEach((v) => {
      if (v.dataset.m === b.dataset.set) {
        if (!calm) {
          if (!v.src && v.dataset.src) v.src = v.dataset.src;
          v.play().catch(() => {});
        }
      } else if (v.src) v.pause();
    });
  })));

  // Mark the current section or subsection in the list, and list the subsections of the current section only.
  const links = [...document.querySelectorAll(".toc a")];
  const targets = links.map((a) => document.getElementById(a.getAttribute("href").slice(1)));
  const tops = [...document.querySelectorAll(".toc > ol > li")];
  let current = -1, waiting = false;
  const spy = () => {
    waiting = false;
    let k = 0;
    targets.forEach((t, i) => { if (t.getBoundingClientRect().top <= innerHeight * 0.3) k = i; });
    if (k === current) return;
    current = k;
    links.forEach((a, i) => a.classList.toggle("active", i === k));
    tops.forEach((li) => li.classList.toggle("open", li.contains(links[k])));
  };
  addEventListener("scroll", () => { if (!waiting) { waiting = true; requestAnimationFrame(spy); } }, { passive: true });
  addEventListener("resize", spy);
  spy();

  document.getElementById("copy").addEventListener("click", async (ev) => {
    try { await navigator.clipboard.writeText(S.bibtex); ev.target.textContent = tr("Copied"); }
    catch { ev.target.textContent = tr("Select the text to copy"); }
  });
})();
