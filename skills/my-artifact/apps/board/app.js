/* board app: FigJam-like whiteboard from JSON (see GUIDE.md). */
(() => {
  const { data, h, s, slug, copy } = window.Kit;
  const D = data();
  const canvas = document.querySelector(".bd-canvas");
  const world = document.querySelector(".bd-world");
  const svg = document.querySelector(".bd-edges");
  document.querySelector(".bd-name").textContent = D.title || document.title;
  const dir = (D.layout || "LR").toUpperCase(); // LR | TB
  const SIZE = { sticky: [200, 200], box: [180, 72], circle: [120, 120], db: [150, 90], diamond: [150, 110], text: [260, 40] };

  const nodes = (D.nodes || []).map((n, i) => {
    const kind = n.kind || (n.color ? "sticky" : "box");
    const [dw, dh] = SIZE[kind] || SIZE.box;
    return { ...n, id: String(n.id ?? slug(n.text, `n${i + 1}`)), kind, w: n.w || dw, h: n.h || dh, placed: n.x != null && n.y != null };
  });
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const edges = (D.edges || []).filter((e) => byId.has(String(e.from)) && byId.has(String(e.to)))
    .map((e) => ({ ...e, from: String(e.from), to: String(e.to) }));
  const sections = (D.sections || []).map((sec, i) => ({ ...sec, id: String(sec.id ?? slug(sec.title, `s${i + 1}`)) }));

  // ---------------------------------------------------------------- auto layout
  (function layout() {
    const todo = nodes.filter((n) => !n.placed);
    if (!todo.length) return;
    const linked = new Set(edges.flatMap((e) => [e.from, e.to]));
    const graphNodes = todo.filter((n) => linked.has(n.id));
    const loose = todo.filter((n) => !linked.has(n.id));
    const GAP_MAIN = 110, GAP_CROSS = 50;
    let extent = { x: 0, y: 0 };
    const placedBox = nodes.filter((n) => n.placed);
    if (placedBox.length) extent = { x: Math.max(...placedBox.map((n) => n.x + n.w)) + 200, y: 0 };

    if (graphNodes.length) {
      // Longest-path ranks; DFS marks back edges so cycles don't loop forever.
      const out = new Map(graphNodes.map((n) => [n.id, []]));
      const state = new Map(), back = new Set();
      edges.forEach((e) => out.get(e.from)?.push(e));
      const visit = (id) => {
        state.set(id, 1);
        for (const e of out.get(id) || []) {
          if (state.get(e.to) === 1) back.add(e);
          else if (!state.get(e.to)) visit(e.to);
        }
        state.set(id, 2);
      };
      graphNodes.forEach((n) => { if (!state.get(n.id)) visit(n.id); });
      const rank = new Map(graphNodes.map((n) => [n.id, 0]));
      for (let k = 0; k < graphNodes.length; k++) {
        edges.forEach((e) => {
          if (back.has(e) || !rank.has(e.from) || !rank.has(e.to)) return;
          if (rank.get(e.to) < rank.get(e.from) + 1) rank.set(e.to, rank.get(e.from) + 1);
        });
      }
      // Each section gets its own band across the flow, so sections never overlap;
      // inside a band, nodes of the same rank stack along the cross axis.
      const bandKeys = [...new Set([...sections.map((sc) => sc.id), ...graphNodes.map((n) => n.section || "")])]
        .filter((k) => graphNodes.some((n) => (n.section || "") === k));
      const maxRank = Math.max(...graphNodes.map((n) => rank.get(n.id)));
      const thick = [];
      for (let r = 0; r <= maxRank; r++) {
        thick[r] = Math.max(0, ...graphNodes.filter((n) => rank.get(n.id) === r).map((n) => (dir === "LR" ? n.w : n.h)));
      }
      const mainAt = [];
      thick.reduce((acc, t, r) => { mainAt[r] = acc; return acc + t + GAP_MAIN; }, extent.x);
      let crossStart = 0;
      bandKeys.forEach((key) => {
        const band = graphNodes.filter((n) => (n.section || "") === key);
        let bandSize = 0;
        for (let r = 0; r <= maxRank; r++) {
          const layer = band.filter((n) => rank.get(n.id) === r);
          let cross = crossStart;
          layer.forEach((n) => {
            if (dir === "LR") { n.x = mainAt[r] + (thick[r] - n.w) / 2; n.y = cross; cross += n.h + GAP_CROSS; }
            else { n.y = mainAt[r] + (thick[r] - n.h) / 2; n.x = cross; cross += n.w + GAP_CROSS; }
            n.placed = true;
          });
          bandSize = Math.max(bandSize, cross - crossStart - GAP_CROSS);
        }
        // Centre short layers inside the band so single nodes line up.
        for (let r = 0; r <= maxRank; r++) {
          const layer = band.filter((n) => rank.get(n.id) === r);
          if (!layer.length) continue;
          const used = layer.reduce((a, n) => a + (dir === "LR" ? n.h : n.w), 0) + GAP_CROSS * (layer.length - 1);
          const shift = (bandSize - used) / 2;
          layer.forEach((n) => { if (dir === "LR") n.y += shift; else n.x += shift; });
        }
        crossStart += bandSize + (key ? 140 : 90);
      });
      const all = graphNodes;
      extent = { x: Math.max(...all.map((n) => n.x + n.w)) + 160, y: Math.min(...all.map((n) => n.y)) };
    }

    if (loose.length) {
      // Unconnected items (brainstorms): one grid per section, side by side.
      const groups = new Map();
      loose.forEach((n) => { const k = n.section || ""; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(n); });
      let gx = extent.x, gy = graphNodes.length ? extent.y : 0;
      groups.forEach((list) => {
        const cols = Math.min(list.length, Math.max(2, Math.ceil(Math.sqrt(list.length))));
        const cw = Math.max(...list.map((n) => n.w)), ch = Math.max(...list.map((n) => n.h));
        list.forEach((n, i) => { n.x = gx + (i % cols) * (cw + 24); n.y = gy + Math.floor(i / cols) * (ch + 24); n.placed = true; });
        gx += cols * (cw + 24) + 120;
      });
    }
  })();

  // ---------------------------------------------------------------- render
  const secEls = new Map(), nodeEls = new Map();
  function sectionBox(sec) {
    const members = nodes.filter((n) => n.section === sec.id);
    if (sec.x != null && sec.y != null && sec.w && sec.h) return sec;
    if (!members.length) return { x: sec.x || 0, y: sec.y || 0, w: sec.w || 300, h: sec.h || 200 };
    const P = 36;
    const x0 = Math.min(...members.map((n) => n.x)) - P, y0 = Math.min(...members.map((n) => n.y)) - P;
    const x1 = Math.max(...members.map((n) => n.x + n.w)) + P, y1 = Math.max(...members.map((n) => n.y + n.h)) + P;
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  sections.forEach((sec) => {
    const el = h("div", { class: "bd-section", "data-fb": `section/${sec.id}` }, h("span", { class: "t" }, sec.title || sec.id));
    if (sec.color) el.style.background = `var(--sec-${sec.color}, ${sec.color})`;
    world.insertBefore(el, svg);
    secEls.set(sec.id, el);
    el.querySelector(".t").addEventListener("pointerdown", (e) => startDrag(e, { section: sec }));
  });
  const nodeText = (n) => [n.text ?? "", n.sub ? h("span", { class: "sub" }, n.sub) : null];
  function makeNode(n) {
    const el = h("div", { class: `bd-node ${n.kind}`, "data-fb": `node/${n.id}`, title: n.note || null }, h("span", { class: "tx" }, ...nodeText(n)));
    if (n.kind === "sticky") el.style.background = `var(--st-${n.color || "yellow"}, ${n.color || "#ffe480"})`;
    else if (n.color) el.style.background = `var(--st-${n.color}, ${n.color})`;
    if (n.author) el.append(h("span", { class: "author" }, n.author));
    el.addEventListener("pointerdown", (e) => { if (el.isContentEditable) return; startDrag(e, { node: n }); });
    el.addEventListener("dblclick", (e) => { e.stopPropagation(); edit(n); });
    world.append(el);
    nodeEls.set(n.id, el);
    return el;
  }
  nodes.forEach(makeNode);
  const labelEls = edges.map((e) => {
    if (!e.label) return null;
    const el = h("span", { class: "bd-elabel", "data-fb": `edge/${e.from}-${e.to}` }, e.label);
    world.append(el);
    return el;
  });

  function anchor(n, toward) {
    const cx = n.x + n.w / 2, cy = n.y + n.h / 2;
    const dx = toward.x - cx, dy = toward.y - cy;
    if (Math.abs(dx) * n.h > Math.abs(dy) * n.w) return { x: cx + Math.sign(dx) * n.w / 2, y: cy, hz: true, s: Math.sign(dx) };
    return { x: cx, y: cy + Math.sign(dy || 1) * n.h / 2, hz: false, s: Math.sign(dy || 1) };
  }
  function draw() {
    sections.forEach((sec) => {
      const b = sectionBox(sec), el = secEls.get(sec.id);
      Object.assign(el.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` });
    });
    nodes.forEach((n) => {
      const el = nodeEls.get(n.id);
      Object.assign(el.style, { left: `${n.x}px`, top: `${n.y}px`, width: `${n.w}px`, minHeight: `${n.h}px` });
      el.classList.toggle("sel", selected === n);
    });
    [...svg.querySelectorAll("path.e")].forEach((p) => p.remove());
    // Size the SVG to the content: an outer <svg> clips at its own box in some engines.
    const bb = bounds();
    const vb = { x: bb.x0 - 200, y: bb.y0 - 200, w: bb.x1 - bb.x0 + 400, h: bb.y1 - bb.y0 + 400 };
    Object.assign(svg.style, { left: `${vb.x}px`, top: `${vb.y}px`, width: `${vb.w}px`, height: `${vb.h}px` });
    svg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    edges.forEach((e, i) => {
      const a = byId.get(e.from), b = byId.get(e.to);
      const ca = { x: a.x + a.w / 2, y: a.y + a.h / 2 }, cb = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
      const p1 = anchor(a, cb), p2 = anchor(b, ca);
      const k = Math.max(40, Math.hypot(p2.x - p1.x, p2.y - p1.y) / 2.5);
      const c1 = p1.hz ? { x: p1.x + p1.s * k, y: p1.y } : { x: p1.x, y: p1.y + p1.s * k };
      const c2 = p2.hz ? { x: p2.x + p2.s * k, y: p2.y } : { x: p2.x, y: p2.y + p2.s * k };
      const d = `M${p1.x},${p1.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${p2.x},${p2.y}`;
      const arrow = e.dir ?? "->";
      const path = s("path", { class: `e ${e.style || ""}`, d,
        "marker-end": arrow.endsWith(">") ? "url(#bd-arrow)" : null,
        "marker-start": arrow.startsWith("<") ? "url(#bd-arrow)" : null });
      if (e.color) path.style.stroke = e.color;
      svg.append(path);
      if (labelEls[i]) {
        // Midpoint of the cubic at t = 0.5.
        const mx = (p1.x + 3 * c1.x + 3 * c2.x + p2.x) / 8, my = (p1.y + 3 * c1.y + 3 * c2.y + p2.y) / 8;
        Object.assign(labelEls[i].style, { left: `${mx}px`, top: `${my}px` });
      }
    });
  }

  // ---------------------------------------------------------------- view
  const view = { x: 0, y: 0, z: 1 };
  const zoomBtn = document.querySelector(".bd-zoom");
  function apply() {
    world.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.z})`;
    const g = 24 * view.z;
    canvas.style.backgroundSize = `${g}px ${g}px`;
    canvas.style.backgroundPosition = `${view.x}px ${view.y}px`;
    zoomBtn.textContent = `${Math.round(view.z * 100)}%`;
  }
  function bounds() {
    const boxes = [...nodes, ...sections.map(sectionBox)];
    if (!boxes.length) return { x0: 0, y0: 0, x1: 100, y1: 100 };
    return {
      x0: Math.min(...boxes.map((b) => b.x)), y0: Math.min(...boxes.map((b) => b.y)) - 34,
      x1: Math.max(...boxes.map((b) => b.x + b.w)), y1: Math.max(...boxes.map((b) => b.y + b.h)),
    };
  }
  function fit() {
    const b = bounds(), W = canvas.clientWidth, H = canvas.clientHeight, pad = 80;
    view.z = Math.min(1.25, Math.max(0.1, Math.min((W - pad * 2) / (b.x1 - b.x0), (H - pad * 2 - 60) / (b.y1 - b.y0))));
    view.x = (W - (b.x1 - b.x0) * view.z) / 2 - b.x0 * view.z;
    view.y = (H - 60 - (b.y1 - b.y0) * view.z) / 2 - b.y0 * view.z + 20;
    apply();
  }
  function zoomAt(z, cx, cy) {
    z = Math.min(4, Math.max(0.08, z));
    view.x = cx - ((cx - view.x) / view.z) * z;
    view.y = cy - ((cy - view.y) / view.z) * z;
    view.z = z;
    apply();
  }
  const toWorld = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left - view.x) / view.z, y: (e.clientY - r.top - view.y) / view.z };
  };

  // ---------------------------------------------------------------- interaction
  let selected = null, drag = null, tool = "select";
  const setTool = (t) => {
    tool = t;
    document.querySelectorAll(".bd-dock [data-tool]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tool === t)));
  };
  function startDrag(e, target) {
    if (e.button !== 0) return;
    e.stopPropagation();
    const p = toWorld(e);
    const items = target.node ? [target.node] : nodes.filter((n) => n.section === target.section.id);
    if (target.section) {
      const b = sectionBox(target.section);
      Object.assign(target.section, { x: b.x, y: b.y, w: b.w, h: b.h });
      items.push(target.section);
    }
    drag = { kind: "move", p, start: items.map((n) => ({ n, x: n.x, y: n.y })), moved: false };
    if (target.node) { selected = target.node; draw(); }
    canvas.setPointerCapture(e.pointerId);
  }
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.button !== 1) return;
    if (tool === "sticky" && e.button === 0) { addSticky(toWorld(e)); setTool("select"); return; }
    drag = { kind: "pan", x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add("panning");
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    drag.moved = true;
    if (drag.kind === "pan") {
      view.x = drag.vx + e.clientX - drag.x; view.y = drag.vy + e.clientY - drag.y; apply();
    } else {
      const p = toWorld(e), dx = p.x - drag.p.x, dy = p.y - drag.p.y;
      drag.start.forEach(({ n, x, y }) => { n.x = Math.round(x + dx); n.y = Math.round(y + dy); });
      draw();
    }
  });
  const end = () => {
    if (drag?.kind === "pan" && !drag.moved && selected) { selected = null; draw(); }
    drag = null; canvas.classList.remove("panning");
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) zoomAt(view.z * Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
    else { view.x -= e.deltaX; view.y -= e.deltaY; apply(); }
  }, { passive: false });
  canvas.addEventListener("dblclick", (e) => { if (!e.target.closest(".bd-node, .bd-section .t")) addSticky(toWorld(e)); });

  let added = 0;
  function addSticky(p) {
    const n = { id: `new-${++added}`, kind: "sticky", text: "", color: "yellow", w: 200, h: 200, x: Math.round(p.x - 100), y: Math.round(p.y - 100), added: true };
    const sec = sections.find((sc) => { const b = sectionBox(sc); return p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h; });
    if (sec) n.section = sec.id;
    nodes.push(n); byId.set(n.id, n);
    makeNode(n); selected = n; draw(); edit(n);
  }
  function edit(n) {
    const el = nodeEls.get(n.id), tx = el.querySelector(".tx");
    el.contentEditable = "true";
    tx.textContent = n.text || "";
    el.focus();
    const range = document.createRange(); range.selectNodeContents(tx); range.collapse(false);
    const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
    el.addEventListener("blur", () => {
      el.contentEditable = "false";
      const t = tx.innerText.trim();
      if (t !== (n.text || "")) { n.text = t; n.edited = true; }
      tx.replaceChildren(...nodeText(n).filter(Boolean));
    }, { once: true });
  }

  document.addEventListener("keydown", (e) => {
    if (document.activeElement?.isContentEditable) { if (e.key === "Escape") document.activeElement.blur(); return; }
    if (e.target.closest("input, textarea")) return;
    if (e.shiftKey && e.code === "Digit1") fit();
    if (!e.metaKey && !e.ctrlKey && e.key === "s") setTool("sticky");
    if (!e.metaKey && !e.ctrlKey && e.key === "v") setTool("select");
    if ((e.key === "Backspace" || e.key === "Delete") && selected) {
      nodeEls.get(selected.id).remove(); nodeEls.delete(selected.id);
      nodes.splice(nodes.indexOf(selected), 1); byId.delete(selected.id);
      for (let i = edges.length - 1; i >= 0; i--) if (edges[i].from === selected.id || edges[i].to === selected.id) { labelEls[i]?.remove(); edges.splice(i, 1); labelEls.splice(i, 1); }
      removed.push(selected.id); selected = null; draw();
    }
  });
  const removed = [];

  document.querySelectorAll(".bd-dock [data-tool]").forEach((b) => b.addEventListener("click", () => setTool(b.dataset.tool)));
  document.querySelector('.bd-dock [data-act="fit"]').addEventListener("click", fit);
  document.querySelector('.bd-dock [data-act="copy"]').addEventListener("click", () => {
    const strip = ({ placed, _key, ...n }) => n;
    const out = {
      title: D.title, layout: D.layout,
      changes: {
        added: nodes.filter((n) => n.added).map((n) => n.id),
        edited: nodes.filter((n) => n.edited && !n.added).map((n) => n.id),
        removed,
      },
      sections: sections.map(({ x, y, w, h: hh, ...sc }) => sc),
      nodes: nodes.map(strip),
      edges,
    };
    copy(`## Board state from the user\n\n\`\`\`json\n${JSON.stringify(out, null, 1)}\n\`\`\``, "Board copied");
  });

  draw();
  new ResizeObserver(() => apply()).observe(canvas);
  requestAnimationFrame(fit);
})();
