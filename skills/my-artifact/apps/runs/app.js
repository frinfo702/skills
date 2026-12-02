/* runs app: W&B-style workspace rendered from JSON (see GUIDE.md). */
(() => {
  const { data, h, s, md, slug } = window.Kit;
  const D = data();
  const PALETTE = ["#E87B9F", "#5BC5DB", "#A0C75C", "#DA4C4C", "#7E6FD9", "#E89D3E", "#229487", "#D85FBE", "#5A8DEE", "#8B6E4E"];
  const runs = (D.runs || []).map((r, i) => ({
    ...r,
    id: r.id || slug(r.name, `run-${i + 1}`),
    color: r.color || PALETTE[i % PALETTE.length],
    visible: r.visible !== false,
    history: r.history || {},
  }));
  const state = { smooth: Number(D.smoothing || 0), x: D.x || "step", hl: null, view: "workspace", diffOnly: true };

  document.querySelector(".wb-project").textContent = D.project || D.title || "scratch";
  const allKeys = [...new Set(runs.flatMap((r) => Object.keys(r.history)))];
  const xKeys = allKeys.filter((k) => /^(_?step|epoch|global_step|_runtime|time|tokens|samples)$/i.test(k));
  if (!xKeys.includes("step")) xKeys.unshift("step");
  const metricKeys = allKeys.filter((k) => !xKeys.includes(k));

  // ---------------------------------------------------------------- controls
  const xSel = document.getElementById("wb-x");
  xKeys.forEach((k) => xSel.append(h("option", { value: k, selected: k === state.x }, k === "step" ? "Step" : k)));
  xSel.addEventListener("change", () => { state.x = xSel.value; redraw(); });
  const sm = document.getElementById("wb-smooth");
  const smv = document.getElementById("wb-smooth-val");
  sm.value = state.smooth; smv.textContent = state.smooth;
  sm.addEventListener("input", () => { state.smooth = Number(sm.value); smv.textContent = sm.value; redraw(); });
  document.querySelectorAll(".wb-tabs button").forEach((b) => b.addEventListener("click", () => {
    state.view = b.dataset.view;
    document.querySelectorAll(".wb-tabs button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    document.querySelector(".wb-workspace").hidden = state.view !== "workspace";
    document.querySelector(".wb-report").hidden = state.view !== "workspace" || !hasReport;
    document.querySelector(".wb-table").hidden = state.view !== "table";
    if (state.view === "table") renderTable();
  }));

  // ---------------------------------------------------------------- run list
  const list = document.querySelector(".wb-runlist");
  const eye = (on) => on
    ? '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8s-2.4 4.5-6.5 4.5S1.5 8 1.5 8Z"/><circle cx="8" cy="8" r="2"/></svg>'
    : '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M2 2l12 12M6.3 4c.5-.2 1.1-.3 1.7-.3 4.1 0 6.5 4.3 6.5 4.3s-.7 1.3-2 2.5M4 5.3C2.4 6.5 1.5 8 1.5 8s2.4 4.5 6.5 4.5c1 0 1.9-.3 2.7-.7"/></svg>';
  function renderRuns() {
    const q = document.getElementById("wb-search").value.trim().toLowerCase();
    list.innerHTML = "";
    let lastGroup;
    const shown = runs.filter((r) => !q || `${r.name} ${(r.tags || []).join(" ")} ${r.group || ""}`.toLowerCase().includes(q));
    shown.forEach((r) => {
      if (r.group && r.group !== lastGroup) { list.append(h("li", { class: "wb-group-label" }, r.group)); lastGroup = r.group; }
      const btn = h("button", { class: "wb-eye", type: "button", "aria-label": r.visible ? `Hide ${r.name}` : `Show ${r.name}`, html: eye(r.visible) });
      btn.addEventListener("click", () => { r.visible = !r.visible; renderRuns(); redraw(); });
      const li = h("li", { class: `wb-run${r.visible ? "" : " off"}${state.hl === r.id ? " hl" : ""}`, "data-fb": `run/${r.id}`, title: r.notes || "" },
        btn, h("span", { class: "wb-dot", style: `background:${r.color}` }),
        h("span", { class: "wb-name" }, r.name),
        h("span", { class: `wb-state ${r.state || ""}` }, r.state && r.state !== "finished" ? r.state : ""));
      li.addEventListener("mouseenter", () => { state.hl = r.id; redraw(); });
      li.addEventListener("mouseleave", () => { state.hl = null; redraw(); });
      list.append(li);
    });
    document.querySelector(".wb-count").textContent = `${runs.filter((r) => r.visible).length} of ${runs.length} visible`;
  }
  document.getElementById("wb-search").addEventListener("input", renderRuns);

  // ---------------------------------------------------------------- report
  const hasReport = Boolean(D.report || (D.questions && D.questions.length));
  if (hasReport) {
    const rep = document.querySelector(".wb-report");
    rep.hidden = false;
    rep.dataset.fb = "report";
    const r = D.report || {};
    if (r.title) rep.append(h("h2", {}, r.title));
    if (r.summary) rep.append(h("p", { html: md(r.summary), "data-fb": "report/summary" }));
    if (r.findings?.length) rep.append(h("ul", {}, r.findings.map((f, i) => h("li", { html: md(f), "data-fb": `report/finding-${i + 1}` }))));
    (D.questions || []).forEach((q, i) => rep.append(h("p", { class: "q", "data-fb": `question/q${i + 1}` }, h("strong", {}, `Q${i + 1}. `), h("span", { html: md(q) }))));
  }

  // ---------------------------------------------------------------- panels
  const sections = D.sections || autoSections();
  function autoSections() {
    const groups = {};
    metricKeys.forEach((k) => {
      const g = k.includes("/") ? k.split("/")[0] : "Charts";
      (groups[g] ||= []).push({ metric: k });
    });
    return Object.entries(groups).map(([name, panels]) => ({ name, panels }));
  }
  const ws = document.querySelector(".wb-workspace");
  const panelEls = [];
  sections.forEach((sec) => {
    const grid = h("div", { class: "wb-grid" });
    const det = h("details", { class: "wb-section", open: sec.collapsed ? null : true, "data-fb": `section/${slug(sec.name)}` },
      h("summary", {}, sec.name, h("span", { class: "wb-n" }, String(sec.panels.length))), grid);
    sec.panels.forEach((p) => {
      const metrics = p.metrics || [p.metric];
      const type = p.type || "line";
      const title = p.title || metrics.join(", ");
      const svg = s("svg", { role: "img", "aria-label": `${title} chart` });
      const logBtn = type === "line" ? h("button", { class: "wb-panel-btn", type: "button", "aria-pressed": String(Boolean(p.log)) }, "log") : null;
      const el = h("div", { class: `wb-panel${p.flag ? " flag" : ""}`, "data-fb": `panel/${slug(title)}` },
        h("div", { class: "wb-panel-head" }, h("span", { class: "wb-panel-title", title }, title), logBtn),
        p.note ? h("div", { class: "note", html: md(p.note) }) : null,
        svg);
      const entry = { el, svg, metrics, type, log: Boolean(p.log), title, yRange: p.y };
      if (logBtn) logBtn.addEventListener("click", () => { entry.log = !entry.log; logBtn.setAttribute("aria-pressed", String(entry.log)); draw(entry); });
      panelEls.push(entry);
      grid.append(el);
    });
    ws.append(det);
  });

  // ---------------------------------------------------------------- drawing
  const M = { l: 46, r: 10, t: 8, b: 22 };
  function ema(ys, a) {
    if (!a) return ys;
    // Debiased EMA, close to W&B's default smoothing.
    let v = 0, w = 0;
    return ys.map((y) => {
      if (y == null || Number.isNaN(y)) return null;
      v = a * v + (1 - a) * y; w = a * w + (1 - a);
      return v / w;
    });
  }
  function ticks(lo, hi, n = 5) {
    if (lo === hi) return [lo];
    const span = hi - lo, step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((x) => span / x <= n) || mag * 10;
    const out = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) out.push(+v.toPrecision(12));
    return out;
  }
  function logTicks(lo, hi) {
    const all = [];
    for (let e = Math.floor(Math.log10(lo)); e <= Math.ceil(Math.log10(hi)); e++) {
      for (const m of [1, 2, 5]) {
        const v = +(m * 10 ** e).toPrecision(6);
        if (v >= lo * 0.999 && v <= hi * 1.001) all.push({ v, m });
      }
    }
    return (all.length > 6 ? all.filter((t) => t.m === 1) : all).map((t) => t.v);
  }
  const fmt = (v) => {
    if (v == null || Number.isNaN(v)) return "–";
    const a = Math.abs(v);
    if (a !== 0 && (a >= 1e5 || a < 1e-3)) return v.toExponential(1);
    if (a >= 1000) return `${+(v / 1000).toFixed(1)}k`;
    return String(+v.toPrecision(4));
  };
  function series(r, metric) {
    const ys = r.history[metric];
    if (!ys) return null;
    const xs = r.history[state.x] || ys.map((_, i) => i);
    return { xs, ys, sm: ema(ys, state.smooth) };
  }

  function draw(p) {
    const { svg } = p;
    svg.innerHTML = "";
    const W = svg.clientWidth || 360, H = svg.clientHeight || 220;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const vis = runs.filter((r) => r.visible);
    if (p.type === "bar") return drawBar(p, vis, W, H);

    const lines = [];
    vis.forEach((r) => p.metrics.forEach((m) => { const sr = series(r, m); if (sr) lines.push({ r, m, ...sr }); }));
    if (!lines.length) { svg.append(s("text", { x: W / 2, y: H / 2, "text-anchor": "middle", fill: "var(--wb-sub)" }, "No data for visible runs")); return; }
    const xsAll = lines.flatMap((l) => l.xs).filter(Number.isFinite);
    let ysAll = lines.flatMap((l) => l.ys).filter(Number.isFinite);
    if (p.log) ysAll = ysAll.filter((v) => v > 0);
    const x0 = Math.min(...xsAll), x1 = Math.max(...xsAll);
    let y0 = p.yRange ? p.yRange[0] : Math.min(...ysAll), y1 = p.yRange ? p.yRange[1] : Math.max(...ysAll);
    if (y0 === y1) { y0 -= 1; y1 += 1; }
    const ty = (v) => (p.log ? Math.log10(v) : v);
    const Y0 = ty(y0), Y1 = ty(y1), pad = (Y1 - Y0) * 0.05;
    const sx = (x) => M.l + ((x - x0) / (x1 - x0 || 1)) * (W - M.l - M.r);
    const sy = (y) => H - M.b - ((ty(y) - (Y0 - pad)) / (Y1 - Y0 + 2 * pad)) * (H - M.t - M.b);

    const grid = s("g", { class: "grid" }), axis = s("g", { class: "axis" });
    const yt = p.log ? logTicks(y0, y1) : ticks(y0, y1, 4);
    (yt.length ? yt : [y0, y1]).forEach((v) => {
      grid.append(s("line", { x1: M.l, x2: W - M.r, y1: sy(v), y2: sy(v) }));
      axis.append(s("text", { x: M.l - 6, y: sy(v) + 3.5, "text-anchor": "end" }, fmt(v)));
    });
    ticks(x0, x1, Math.max(2, Math.floor(W / 90))).forEach((v) => {
      axis.append(s("text", { x: sx(v), y: H - 6, "text-anchor": "middle" }, fmt(v)));
    });
    svg.append(grid, axis);
    p.el.classList.toggle("dim", Boolean(state.hl));
    const path = (xs, ys) => {
      let d = "", pen = false;
      xs.forEach((x, i) => {
        const y = ys[i];
        if (y == null || !Number.isFinite(y) || (p.log && y <= 0)) { pen = false; return; }
        d += `${pen ? "L" : "M"}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`;
        pen = true;
      });
      return d;
    };
    lines.forEach((l) => {
      const dash = p.metrics.length > 1 && p.metrics.indexOf(l.m) > 0 ? "4 3" : null;
      if (state.smooth) svg.append(s("path", { class: "line raw", d: path(l.xs, l.ys), stroke: l.r.color }));
      svg.append(s("path", { class: `line${state.hl === l.r.id ? " hl" : ""}`, d: path(l.xs, l.sm), stroke: l.r.color, "stroke-dasharray": dash }));
    });
    const cross = s("line", { class: "cross", y1: M.t, y2: H - M.b, visibility: "hidden" });
    svg.append(cross);
    const tip = document.querySelector(".wb-tip");
    svg.onmousemove = (e) => {
      const rect = svg.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * W;
      const xv = x0 + ((px - M.l) / (W - M.l - M.r)) * (x1 - x0);
      cross.setAttribute("x1", sx(Math.max(x0, Math.min(x1, xv))));
      cross.setAttribute("x2", sx(Math.max(x0, Math.min(x1, xv))));
      cross.setAttribute("visibility", "visible");
      const rows = lines.map((l) => {
        let bi = 0, bd = Infinity;
        l.xs.forEach((x, i) => { const d = Math.abs(x - xv); if (d < bd) { bd = d; bi = i; } });
        return { l, v: l.sm[bi], x: l.xs[bi] };
      }).sort((a, b) => (b.v ?? -Infinity) - (a.v ?? -Infinity));
      tip.innerHTML = "";
      tip.append(h("div", { class: "t-head" }, `${state.x} ${fmt(rows[0]?.x)}`));
      rows.forEach(({ l, v }) => tip.append(h("div", { class: "t-row" },
        h("span", { class: "wb-dot", style: `background:${l.r.color}` }),
        h("span", {}, p.metrics.length > 1 ? `${l.r.name} · ${l.m}` : l.r.name),
        h("span", {}, fmt(v)))));
      tip.hidden = false;
      const tx = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8);
      tip.style.left = `${tx}px`;
      tip.style.top = `${Math.min(e.clientY + 14, innerHeight - tip.offsetHeight - 8)}px`;
    };
    svg.onmouseleave = () => { cross.setAttribute("visibility", "hidden"); tip.hidden = true; };
  }

  function drawBar(p, vis, W, H) {
    const { svg } = p;
    const m = p.metrics[0];
    const rows = vis.map((r) => ({ r, v: r.summary?.[m] })).filter((x) => Number.isFinite(x.v));
    if (!rows.length) return;
    const hi = Math.max(...rows.map((x) => x.v), 0), lo = Math.min(...rows.map((x) => x.v), 0);
    const bh = Math.min(22, (H - 10) / rows.length - 6), labelW = Math.min(150, W * 0.38);
    const sx = (v) => labelW + ((v - lo) / (hi - lo || 1)) * (W - labelW - 50);
    rows.forEach(({ r, v }, i) => {
      const y = 6 + i * (bh + 6);
      const g = s("g", { class: "bar" },
        s("text", { x: labelW - 8, y: y + bh / 2 + 4, "text-anchor": "end" }, r.name.length > 22 ? `${r.name.slice(0, 21)}…` : r.name),
        s("rect", { x: Math.min(sx(0), sx(v)), y, width: Math.abs(sx(v) - sx(0)) || 1, height: bh, rx: 2, fill: r.color, opacity: state.hl && state.hl !== r.id ? 0.25 : 1 }),
        s("text", { class: "val", x: Math.max(sx(0), sx(v)) + 6, y: y + bh / 2 + 4 }, fmt(v)));
      svg.append(g);
    });
  }

  function redraw() { panelEls.forEach(draw); if (state.view === "table") renderTable(); }
  new ResizeObserver(() => panelEls.forEach(draw)).observe(ws);

  // ---------------------------------------------------------------- table
  function renderTable() {
    const box = document.querySelector(".wb-table");
    box.innerHTML = "";
    const cfgKeys = [...new Set(runs.flatMap((r) => Object.keys(r.config || {})))];
    const differs = (k) => new Set(runs.map((r) => JSON.stringify(r.config?.[k]))).size > 1;
    const cfgCols = state.diffOnly ? cfgKeys.filter(differs) : cfgKeys;
    const sumKeys = [...new Set(runs.flatMap((r) => Object.keys(r.summary || {})))];
    const goal = D.goals || {}; // { "val/acc": "max", "val/loss": "min" }
    const best = {};
    sumKeys.forEach((k) => {
      const vals = runs.map((r) => r.summary?.[k]).filter(Number.isFinite);
      if (!vals.length || !goal[k]) return;
      best[k] = goal[k] === "min" ? Math.min(...vals) : Math.max(...vals);
    });
    const cb = h("input", { type: "checkbox", id: "wb-diffonly", checked: state.diffOnly });
    cb.addEventListener("change", () => { state.diffOnly = cb.checked; renderTable(); });
    box.append(h("div", { class: "wb-table-bar" },
      h("label", {}, cb, " Only config keys that differ"),
      h("span", {}, `${runs.length} runs · ${cfgCols.length} config · ${sumKeys.length} summary`)));
    const thead = h("tr", {}, h("th", {}, "Name"), h("th", {}, "State"),
      cfgCols.map((k) => h("th", { class: "grp-config" }, k)),
      sumKeys.map((k) => h("th", { class: "grp-summary" }, goal[k] ? `${k} ${goal[k] === "min" ? "↓" : "↑"}` : k)));
    const tbody = h("tbody");
    runs.forEach((r) => tbody.append(h("tr", { "data-fb": `table/${r.id}` },
      h("td", {}, h("span", { class: "wb-dot", style: `display:inline-block;margin-right:8px;background:${r.color}` }), r.name),
      h("td", {}, r.state || "finished"),
      cfgCols.map((k) => h("td", { class: differs(k) ? "diff" : "" }, fmtCell(r.config?.[k]))),
      sumKeys.map((k) => h("td", { class: best[k] === r.summary?.[k] ? "best" : "" }, fmt(r.summary?.[k]))))));
    box.append(h("table", {}, h("thead", {}, thead), tbody));
  }
  const fmtCell = (v) => (v == null ? "–" : typeof v === "object" ? JSON.stringify(v) : typeof v === "number" ? fmt(v) : String(v));

  renderRuns();
  requestAnimationFrame(redraw);
})();
