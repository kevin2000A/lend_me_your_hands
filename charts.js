// Vector charts drawn from window.DATA. Each chart is laid out for the width of its container, so the text keeps one
// size on every screen, and is drawn again when that width changes. A chart animates once, when it scrolls into view.
(() => {
  const D = window.DATA;
  const col = (k) => D.color[k] || k;
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  // Labels pass through the dictionary of the page language, when the page loads one.
  const tr = (s) => (window.T && window.T[s]) || s;
  // Width of a label in pixels at the label size: a CJK character takes about twice the width of a Latin one.
  const width = (s) => [...s].reduce((n, c) => n + (c > "\u2e7f" ? 13 : 6.6), 0);
  const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;
  const txt = (x, y, s, cls, extra = "") => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${cls}" ${extra}>${esc(s)}</text>`;

  // Split a label into at most two lines that fit `max` pixels at about 6.6 px per character.
  const wrap = (s, max) => {
    if (width(s) <= max || !s.includes(" ")) return [s];
    const words = s.split(" ");
    let best = 1, score = Infinity;
    for (let i = 1; i < words.length; i++) {
      const d = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
      if (d < score) { score = d; best = i; }
    }
    return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
  };
  const yAxis = (x0, x1, y, ticks) => ticks.map((v) =>
    `<line x1="${x0}" x2="${x1}" y1="${y(v)}" y2="${y(v)}" class="grid"/>` + txt(x0 - 8, y(v) + 4, v, "tick", 'text-anchor="end"')).join("");
  // Two short strokes on the value axis that mark a truncated scale.
  const axisBreak = (x, y) => `<path d="M${x - 5},${y - 9} l10,-4 M${x - 5},${y - 4} l10,-4" class="break"/>`;

  // ---------------------------------------------------------------- Vertical bars, with the gain over the first bar
  const bars = (cfg) => (w) => {
    const h = w < 420 ? 270 : 310, L = 38, R = 6, T = 40, B = 46;
    const cut = cfg.lo > 0;
    const y = (v) => T + (1 - (v - cfg.lo) / (cfg.hi - cfg.lo)) * (h - T - B);
    const slot = (w - L - R) / cfg.bars.length, bw = Math.min(84, slot * 0.58);
    const base = cfg.bars[0].v;
    let s = yAxis(L, w - R, y, cfg.ticks);
    s += `<line x1="${L}" x2="${w - R}" y1="${h - B}" y2="${h - B}" class="axis"/>`;
    if (cut) s += axisBreak(L, h - B);
    cfg.bars.forEach((b, i) => {
      const cx = L + slot * (i + 0.5), top = y(b.v);
      s += `<g class="slot" data-tip="${esc(`${tr(cfg.sub)}|${b.c}=${tr(b.label)} ${b.v.toFixed(2)}`)}"><rect x="${cx - slot / 2}" y="${T}" width="${slot}" height="${h - T - B}" class="hit"/>`;
      s += `<rect x="${cx - bw / 2}" y="${top}" width="${bw}" height="${h - B - top}" rx="5" fill="${col(b.c)}" class="bar" style="--i:${i}"/>`;
      s += `<g class="pop" style="--i:${i}">` + txt(cx, top - 8, b.v.toFixed(2), "val", 'text-anchor="middle"');
      if (i > 0) {
        const g = b.v - base;
        s += txt(cx, top - 25, (g >= 0 ? "+" : "−") + Math.abs(g).toFixed(2), g >= 0 ? "gain" : "loss", 'text-anchor="middle"');
      }
      s += "</g>";
      wrap(tr(b.label), slot - 6).forEach((ln, k) => { s += txt(cx, h - B + 18 + k * 15, ln, "lab", 'text-anchor="middle"'); });
      s += "</g>";
    });
    s += `<line x1="${L}" x2="${w - R}" y1="${y(base)}" y2="${y(base)}" class="ref"/>`;
    return svg(w, h, s, `${tr(cfg.sub)}. ` + cfg.bars.map((b) => `${tr(b.label)} ${b.v}`).join(", "));
  };

  // ---------------------------------------------------------------- Lines over pretraining steps or samples
  // cfg.x gives the horizontal position of every point in 0..1. cfg.xt lists the axis ticks as [position, label].
  const lines = (cfg) => (w) => {
    const h = w < 420 ? 270 : 320, L = 38, R = cfg.endLabels ? 50 : 14, T = 16, B = 46;
    const X = (u) => L + 18 + u * (w - L - R - 36);
    const y = (v) => T + (1 - (v - cfg.lo) / (cfg.hi - cfg.lo)) * (h - T - B);
    let s = yAxis(L, w - R, y, cfg.ticks);
    s += `<line x1="${L}" x2="${w - R}" y1="${h - B}" y2="${h - B}" class="axis"/>` + axisBreak(L, h - B);
    cfg.xt.forEach(([u, lab]) => { s += txt(X(u), h - B + 18, lab, "tick", 'text-anchor="middle"'); });
    s += txt((L + w - R) / 2, h - 6, tr(cfg.xlabel), "tick", 'text-anchor="middle"');
    s += `<line x1="${L}" x2="${w - R}" y1="${y(cfg.scratch)}" y2="${y(cfg.scratch)}" class="ref"/>`;
    s += txt(w - R - 4, y(cfg.scratch) - 6, `${tr("Scratch")} ${cfg.scratch.toFixed(2)}`, "refl", 'text-anchor="end"');
    const P = cfg.series.map((r) => r.pts.map((v, i) => [X(cfg.x[i]), y(v)]));
    if (cfg.band) {
      const d = "M" + P[0].map((p) => p.join(",")).join(" L") + " L" + [...P[1]].reverse().map((p) => p.join(",")).join(" L") + " Z";
      s += `<path d="${d}" fill="${col(cfg.series[0].c)}" class="band"/>`;
    }
    cfg.series.forEach((r, k) => {
      const c = col(r.c), pts = P[k];
      s += `<path d="${pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ")}" pathLength="1" stroke="${c}" class="ln" style="--i:${k}"/>`;
      pts.forEach(([px, py], i) => {
        s += k === 0 ? `<circle cx="${px}" cy="${py}" r="5.5" fill="${c}" class="dot pop" style="--i:${i + 2}"/>`
          : k === 1 ? `<rect x="${px - 5}" y="${py - 5}" width="10" height="10" fill="${c}" class="dot pop" style="--i:${i + 2}"/>`
          : `<rect x="${px - 5}" y="${py - 5}" width="10" height="10" fill="${c}" class="dot pop" style="--i:${i + 2}" transform="rotate(45 ${px.toFixed(1)} ${py.toFixed(1)})"/>`;
        // A point is labeled above unless another series passes just over it, so that labels never meet.
        const near = (cfg.hi - cfg.lo) * 0.09;
        const above = cfg.series.every((o, j) => j === k || o.pts[i] <= r.pts[i] || o.pts[i] - r.pts[i] > near);
        if (!cfg.endLabels) s += `<g class="pop" style="--i:${i + 3}">` + txt(px, py + (above ? -11 : 21), r.pts[i].toFixed(2), "val", 'text-anchor="middle"') + "</g>";
      });
      if (cfg.endLabels) {
        const [px, py] = pts[pts.length - 1], last = r.pts[r.pts.length - 1];
        const above = last >= cfg.series[1 - k].pts[r.pts.length - 1];
        s += `<g class="pop" style="--i:7">` + txt(px + 9, py + (above ? -3 : 11), last.toFixed(2), "val", `fill="${c}"`) + "</g>";
      }
    });
    // One hover column per checkpoint, with a guide line and the values of both series in the tooltip.
    const xs = cfg.x.map(X);
    xs.forEach((px, i) => {
      const a = i ? (xs[i - 1] + px) / 2 : L, b = i < xs.length - 1 ? (px + xs[i + 1]) / 2 : w - R;
      const tip = [cfg.tips[i], ...cfg.series.map((r) => `${r.c}=${tr(r.label)} ${r.pts[i].toFixed(2)}`), `scratch=${tr("Scratch")} ${cfg.scratch.toFixed(2)}`].join("|");
      s += `<g class="colg" data-tip="${esc(tip)}"><rect x="${a}" y="${T}" width="${b - a}" height="${h - T - B}" class="hit"/><line x1="${px}" x2="${px}" y1="${T}" y2="${h - B}" class="guide"/></g>`;
    });
    return svg(w, h, s, `${tr(cfg.sub)}. ` + cfg.series.map((r) => `${tr(r.label)} ${r.pts.join(", ")}`).join(". ") + `. ${tr("Scratch")} ${cfg.scratch}.`);
  };
  const stepChart = (c) => lines({ ...c, x: [0, 0.5, 1], xt: c.xs.map((l, i) => [i / 2, l]), tips: c.xs.map((l) => `${l} ${tr("steps")}`) });
  const scaleChart = (c) => {
    const m = (k) => (k * 1000 * 1024) / 1e6, lo = Math.log(8.5), hi = Math.log(112);
    const u = (v) => (Math.log(v) - lo) / (hi - lo);
    return lines({ sub: c.sub, lo: c.lo, hi: c.hi, ticks: c.ticks, scratch: c.scratch, xlabel: "Pretraining samples", band: true, endLabels: true,
      x: D.steps.map((k) => u(m(k))), xt: [10, 20, 50, 100].map((v) => [u(v), `${v}M`]), tips: D.steps.map((k) => `${k}k ${tr("steps")}, ${m(k).toFixed(1)}M ${tr("samples")}`),
      series: [{ label: "Egocentric", pts: c.ego, c: "human" }, { label: "Robot", pts: c.robot, c: "robot" }] });
  };

  // ---------------------------------------------------------------- Ranked horizontal bars, one row per method
  const rank = (cfg) => (w) => {
    const RH = 32, T = 6, B = 26, R = 50;
    const names = Math.min(w * 0.56, Math.max(...cfg.rows.map((r) => r[0].length)) * 6.9 + 14);
    const h = T + cfg.rows.length * RH + B;
    const x = (v) => names + (v / cfg.max) * (w - names - R);
    const ours = cfg.rows.find((r) => r[0] === "Ours")[1];
    let s = cfg.ticks.map((v) => `<line x1="${x(v)}" x2="${x(v)}" y1="${T}" y2="${h - B}" class="grid"/>` + txt(x(v), h - 8, v, "tick", 'text-anchor="middle"')).join("");
    cfg.rows.forEach(([name, v, kind], i) => {
      const y = T + i * RH, me = name === "Ours";
      s += `<g class="row" data-tip="${esc(`${tr(name)}|${kind}=${v.toFixed(cfg.digits)}`)}"><rect x="0" y="${y}" width="${w}" height="${RH}" class="hit"/>`;
      if (me) s += `<rect x="0" y="${y + 2}" width="${w}" height="${RH - 4}" rx="6" class="ours"/>`;
      s += txt(names - 10, y + RH / 2 + 4.5, tr(name), me ? "lab strong" : "lab", 'text-anchor="end"');
      s += `<rect x="${names}" y="${y + 7}" width="${Math.max(2, x(v) - names)}" height="${RH - 14}" rx="4" fill="${col(kind)}" class="hbar" style="--i:${i}"/>`;
      // A value that would sit on our dashed line moves to just right of it.
      const lx = !me && v < ours && x(ours) - x(v) < 46 ? x(ours) + 7 : x(v) + 7;
      s += `<g class="pop" style="--i:${i}">` + txt(lx, y + RH / 2 + 4.5, v.toFixed(cfg.digits), me ? "val" : "lab") + "</g></g>";
    });
    s += `<line x1="${x(ours)}" x2="${x(ours)}" y1="${T}" y2="${h - B}" class="mine"/>`;
    return svg(w, h, s, cfg.rows.map((r) => `${tr(r[0])} ${r[1]}`).join(", "));
  };

  // ---------------------------------------------------------------- Ring of processed hours by source
  const RING = { EgoStandard: "#26331f", EgoVerse: "#3f6b2e", "Gen-HumanEgo": "#5f8a4c", OpenAoE: "#86ac72", EgoDex: "#b9d8a6", EgoPro: "#d6e8ca",
    "Egocentric-10K": "#8a9185", Ego4D: "#c4c8c0" };
  const ring = (el) => {
    const total = D.sources.reduce((s, x) => s + x.h, 0), R = 100, r = 62, c = 110;
    const pol = (rad, a) => [c + rad * Math.cos(a), c + rad * Math.sin(a)];
    // The ring is drawn through a mask whose stroke runs once around the circle.
    let acc = 0, s = `<defs><mask id="ring-wipe" maskUnits="userSpaceOnUse" x="0" y="0" width="220" height="220"><circle cx="${c}" cy="${c}" r="${(R + r) / 2}" fill="none" stroke="#fff" stroke-width="${R - r + 4}" pathLength="1" transform="rotate(-90 ${c} ${c})" class="wipe"/></mask></defs><g mask="url(#ring-wipe)">`;
    D.sources.forEach((x) => {
      const a0 = -Math.PI / 2 + (acc / total) * 2 * Math.PI + 0.008; acc += x.h;
      const a1 = -Math.PI / 2 + (acc / total) * 2 * Math.PI - 0.008, big = a1 - a0 > Math.PI ? 1 : 0;
      const [p0, p1, p2, p3] = [pol(R, a0), pol(R, a1), pol(r, a1), pol(r, a0)];
      s += `<path d="M${p0} A${R},${R} 0 ${big} 1 ${p1} L${p2} A${r},${r} 0 ${big} 0 ${p3} Z" fill="${RING[x.name]}"/>`;
    });
    s += "</g>" + txt(c, c + 4, (total / 1000).toFixed(1) + "k", "ring-n", `text-anchor="middle" data-count="${(total / 1000).toFixed(1)}" data-suffix="k"`) + txt(c, c + 24, tr("processed hours"), "tick", 'text-anchor="middle"');
    el.innerHTML = `<div class="ring">${svg(220, 220, s, `${tr("Processed hours by source")}, ${(total / 1000).toFixed(1)}k`)}</div><ul class="ring-list">` +
      D.sources.map((x, i) => `<li style="--i:${i}"><i style="background:${RING[x.name]}"></i><span>${x.name}${x.own ? "<sup>†</sup>" : ""}</span><b>${x.h.toLocaleString("en-US", { minimumFractionDigits: 1 })} ${tr("h")}</b></li>`).join("") + "</ul>";
  };

  // ---------------------------------------------------------------- Share of the robot gain, as a filled track
  const share = (el) => {
    el.innerHTML = D.scaling.map((b) => {
      const e = b.ego[4], r = b.robot[4], p = ((e - b.scratch) / (r - b.scratch)) * 100;
      return `<div class="share"><div><p class="share-name">${tr(b.sub)}</p>
        <div class="track"><i style="--w:${p.toFixed(1)}%"></i></div>
        <p class="share-ends"><span>${tr("Scratch")} ${b.scratch.toFixed(2)}</span><span>${tr("Egocentric")} ${e.toFixed(2)}</span><span>${tr("Robot")} ${r.toFixed(2)}</span></p></div>
        <b data-count="${Math.round(p)}" data-suffix="%">${Math.round(p)}%</b></div>`;
    }).join("");
  };

  // ---------------------------------------------------------------- Tooltip
  // A hovered mark carries "title|key=text|key=text" in data-tip. The key names the color of the swatch.
  const tip = document.createElement("div");
  tip.className = "tip";
  tip.hidden = true;
  tip.setAttribute("role", "status");
  document.body.append(tip);
  const point = (e) => {
    const t = e.target.closest ? e.target.closest("[data-tip]") : null;
    if (!t) { tip.hidden = true; return; }
    const [head, ...rows] = t.dataset.tip.split("|");
    tip.innerHTML = `<b>${esc(head)}</b>` + rows.map((r) => { const [k, v] = r.split("="); return `<span><i style="background:${col(k)}"></i>${esc(v)}</span>`; }).join("");
    tip.hidden = false;
    const x = Math.min(innerWidth - tip.offsetWidth - 8, Math.max(8, e.clientX + 14));
    const y = e.clientY - tip.offsetHeight - 14;
    tip.style.transform = `translate(${x}px, ${y < 8 ? e.clientY + 18 : y}px)`;
  };
  document.addEventListener("pointermove", point);
  document.addEventListener("pointerdown", point);
  addEventListener("scroll", () => { tip.hidden = true; }, { passive: true });

  // ---------------------------------------------------------------- Mounting
  const redraw = [];
  window.CHARTS_REDRAW = () => redraw.forEach((f) => f());
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.3 });
  const mount = (id, draw) => {
    const el = document.getElementById(id);
    if (!el) return;
    let last = 0;
    const render = () => { const w = Math.floor(el.clientWidth); if (w && w !== last) { last = w; el.innerHTML = draw(w); } };
    new ResizeObserver(render).observe(el);
    redraw.push(() => { last = 0; render(); });
    render();
    seen.observe(el);
  };
  const once = (id, fill) => { const el = document.getElementById(id); if (el) { fill(el); seen.observe(el); redraw.push(() => fill(el)); } };

  mount("c-q1", bars(D.q1));
  mount("c-q2a", bars(D.q2a));
  mount("c-q2b", bars(D.q2b));
  mount("c-q3", stepChart(D.q3));
  mount("c-q4", stepChart(D.q4));
  mount("c-q5a", bars(D.q5a));
  mount("c-q5b", bars(D.q5b));
  mount("c-scale0", scaleChart(D.scaling[0]));
  mount("c-scale1", scaleChart(D.scaling[1]));
  mount("c-robotwin", rank(D.robotwin));
  mount("c-liberoplus", rank(D.liberoplus));
  mount("c-liberopro", rank(D.liberopro));
  mount("c-robodojo", rank(D.robodojo));
  once("c-ring", ring);
  once("c-share", share);
})();
