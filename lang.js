// Switch between English and Chinese in place. The other page is fetched once and its text is copied into this one, so
// the videos, the scroll position and the motion stay as they are. Without scripts the link simply opens the other page.
(() => {
  const root = document.documentElement;
  const link = document.querySelector("a.lang");
  if (!link || !window.fetch || !window.DOMParser || !history.pushState) return;

  const base = root.dataset.base || "";
  const url = { en: new URL(base || "./", location.href).href, zh: new URL(base + "zh/", location.href).href };
  const langOf = (l) => (/^zh/.test(l) ? "zh" : "en");
  let lang = langOf(root.lang);
  // Dictionaries for the text that scripts write. English uses the original strings.
  const dict = { en: null, zh: lang === "zh" ? window.T || null : null };
  const docs = {};

  const getDoc = (l) => docs[l] || (docs[l] = fetch(url[l], { credentials: "same-origin" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then((t) => new DOMParser().parseFromString(t, "text/html"))
    .catch((e) => { delete docs[l]; throw e; }));
  const getDict = (l) => {
    if (l === "en" || dict[l]) return Promise.resolve(dict[l]);
    return new Promise((ok, fail) => {
      const keep = window.T, s = document.createElement("script");
      s.src = base + "i18n.zh.js";
      s.onload = () => { dict.zh = window.T; window.T = keep; ok(dict.zh); };
      s.onerror = fail;
      document.head.append(s);
    });
  };

  // Attributes that carry words. Addresses of media are left alone.
  const ATTRS = ["alt", "aria-label", "title", "placeholder", "lang", "hreflang", "data-suffix"];
  // Walk the fetched page and this page side by side and copy text where the two have the same shape. A part that scripts
  // have rebuilt no longer matches and is skipped; those parts are written again below from the dictionary.
  const copy = (from, to) => {
    const a = from.childNodes, b = to.childNodes;
    for (let i = 0; i < a.length && i < b.length; i++) {
      const x = a[i], y = b[i];
      if (x.nodeType !== y.nodeType) break;
      if (x.nodeType === 3) { if (y.nodeValue !== x.nodeValue) y.nodeValue = x.nodeValue; continue; }
      if (x.nodeType !== 1) continue;
      if (x.tagName !== y.tagName) break;
      ATTRS.forEach((n) => { if (x.hasAttribute(n) && y.getAttribute(n) !== x.getAttribute(n)) y.setAttribute(n, x.getAttribute(n)); });
      if (x === from.ownerDocument.querySelector("a.lang")) y.setAttribute("href", x.getAttribute("href"));
      if (/^(SCRIPT|STYLE|VIDEO|svg)$/.test(x.tagName) || x.matches("main h2, main h3, .cover-title")) continue;
      copy(x, y);
    }
  };

  // Relative addresses written before the switch must keep pointing at the same files after the address bar changes.
  // A page in zh/ writes them as ../assets/…, the English page as assets/…, so a figure that has not been fetched yet
  // would otherwise be looked for under the other language's folder once the address bar moves.
  const abs = (v) => (v && !v.startsWith("#") && !/^(?:[a-z]+:|\/\/)/i.test(v) ? new URL(v, location.href).href : v);
  const pin = () => {
    document.querySelectorAll("[data-src]").forEach((v) => { v.dataset.src = abs(v.dataset.src); });
    document.querySelectorAll("[data-poster]").forEach((v) => { v.dataset.poster = abs(v.dataset.poster); });
    document.querySelectorAll("source[srcset]").forEach((s) => { s.setAttribute("srcset", abs(s.getAttribute("srcset"))); });
    document.querySelectorAll("img[src], video[src], source[src], video[poster]").forEach((el) => {
      ["src", "poster"].forEach((n) => { if (el.hasAttribute(n)) el.setAttribute(n, abs(el.getAttribute(n))); });
    });
    document.querySelectorAll("a[href]").forEach((a) => {
      const h = a.getAttribute("href");
      if (h && !h.startsWith("#") && !/^[a-z]+:/i.test(h) && a !== link) a.setAttribute("href", new URL(h, location.href).href);
    });
  };

  const apply = async (to, push) => {
    if (to === lang) return;
    const [doc, T] = await Promise.all([getDoc(to), getDict(to)]);
    // Keep the section being read at the same place on screen while the text reflows.
    const marks = [...document.querySelectorAll("main section, .facts, header")];
    const anchor = marks.find((el) => el.getBoundingClientRect().bottom > 80);
    const before = anchor ? anchor.getBoundingClientRect().top : 0;

    pin();
    if (push) history.pushState({ lang: to }, "", url[to]);
    lang = to;
    root.lang = doc.documentElement.lang;
    document.title = doc.title;
    const desc = doc.querySelector('meta[name="description"]'), here = document.querySelector('meta[name="description"]');
    if (desc && here) here.content = desc.content;
    copy(doc.body, document.body);

    // Headings are split into words by the motion layer, so they are replaced whole and split again.
    const hs = [...doc.querySelectorAll("main h2, main h3")], live = [...document.querySelectorAll("main h2, main h3")];
    if (hs.length === live.length) hs.forEach((h, i) => { live[i].innerHTML = h.innerHTML; if (window.MOTION_SPLIT) window.MOTION_SPLIT(live[i]); });

    window.T = T;
    if (window.SITE_TEXT) window.SITE_TEXT();
    if (window.CHARTS_REDRAW) window.CHARTS_REDRAW();
    // Numbers that have finished counting take the suffix of the new language.
    document.querySelectorAll("[data-count][data-done]").forEach((el) => { el.textContent = el.dataset.count + (el.dataset.suffix || ""); });

    if (anchor) scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: "instant" });
    dispatchEvent(new Event("resize"));
  };

  const other = () => (lang === "zh" ? "en" : "zh");
  link.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    const target = other();
    apply(target, true).catch(() => { location.href = url[target]; });
  });
  // Fetch the other language when the visitor approaches the language link, without competing with initial load.
  const warm = () => { getDoc(other()).catch(() => {}); getDict(other()).catch(() => {}); };
  link.addEventListener("pointerenter", warm, { passive: true });
  link.addEventListener("touchstart", warm, { passive: true, once: true });
  link.addEventListener("focus", warm);

  history.replaceState({ lang }, "", location.href);
  addEventListener("popstate", (e) => {
    const to = (e.state && e.state.lang) || (location.href.startsWith(url.zh) ? "zh" : "en");
    apply(to, false).catch(() => location.reload());
  });
})();
