/* canvas app: Figma-like infinite canvas of HTML frames (see GUIDE.md). */
(() => {
  const { h, slug } = window.Kit;
  const canvas = document.querySelector(".fg-canvas");
  const world = document.querySelector(".fg-world");
  const DEVICES = { mobile: [390, 844], tablet: [834, 1112], desktop: [1280, 800], card: [480, 320], square: [600, 600] };

  const h1 = world.querySelector("h1");
  document.querySelector(".fg-name").textContent = h1 ? h1.textContent : document.title;

  // ---------------------------------------------------------------- layout
  const frames = [...world.querySelectorAll(":scope > .frame, :scope > section > .frame")].map((el, i) => {
    const name = el.dataset.name || `Frame ${i + 1}`;
    const [dw, dh] = DEVICES[el.dataset.device] || DEVICES[el.dataset.w ? "" : "desktop"] || [];
    const w = Number(el.dataset.w) || dw || 1280;
    const autoH = el.dataset.h === "auto";
    const hgt = autoH ? null : Number(el.dataset.h) || dh || 800;
    const row = el.dataset.row || el.closest("section")?.dataset.name || "";
    el.dataset.fb ||= `frame/${slug(name, `frame-${i + 1}`)}`;
    [...el.children].forEach((c, j) => { c.dataset.fb ||= `${el.dataset.fb}/${c.dataset.name ? slug(c.dataset.name) : j + 1}`; });
    el.querySelectorAll("[data-name]").forEach((c) => { c.dataset.fb ||= `${el.dataset.fb}/${slug(c.dataset.name)}`; });
    el.style.width = `${w}px`;
    if (hgt) el.style.height = `${hgt}px`;
    return { el, name, w, h: hgt, autoH, row, x: el.dataset.x, y: el.dataset.y };
  });
  // Unwrap <section data-name> row containers: frames are positioned in world space.
  world.querySelectorAll(":scope > section").forEach((sec) => { sec.replaceWith(...sec.childNodes); });

  const rows = [];
  frames.forEach((f) => {
    let r = rows.find((x) => x.name === f.row);
    if (!r) rows.push((r = { name: f.row, frames: [] }));
    r.frames.push(f);
  });
  let cy = 0;
  rows.forEach((r) => {
    let cx = 0, rowH = 0;
    r.frames.forEach((f) => {
      f.h ||= f.el.offsetHeight || 600;
      f.x = f.x != null ? Number(f.x) : cx;
      f.y = f.y != null ? Number(f.y) : cy;
      Object.assign(f.el.style, { left: `${f.x}px`, top: `${f.y}px` });
      cx = f.x + f.w + 100;
      rowH = Math.max(rowH, f.y - cy + f.h);
    });
    cy += rowH + 180;
  });

  // ---------------------------------------------------------------- view
  const view = { x: 0, y: 0, z: 1 };
  const overlay = h("div", { class: "fg-overlay", style: "position:absolute;inset:0;pointer-events:none" });
  canvas.append(overlay);
  const zoomBtn = document.querySelector(".fg-zoom");
  let selected = null;

  function apply() {
    world.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.z})`;
    zoomBtn.textContent = `${Math.round(view.z * 100)}%`;
    overlay.innerHTML = "";
    frames.forEach((f) => {
      const sx = view.x + f.x * view.z, sy = view.y + f.y * view.z;
      const lab = h("div", { class: `frame-label${selected === f ? " sel" : ""}`, style: `left:${sx}px;top:${sy - 20}px;pointer-events:auto;max-width:${Math.max(40, f.w * view.z)}px;overflow:hidden;text-overflow:ellipsis` }, f.name);
      lab.addEventListener("pointerdown", (e) => { e.stopPropagation(); select(f); });
      overlay.append(lab);
    });
    if (selected) {
      const f = selected;
      overlay.append(h("div", { class: "frame-sel", style: `left:${view.x + f.x * view.z}px;top:${view.y + f.y * view.z}px;width:${f.w * view.z}px;height:${f.h * view.z}px` },
        h("span", { class: "frame-size num" }, `${f.w} × ${Math.round(f.h)}`)));
    }
  }

  function fit(list = frames, pad = 60) {
    if (!list.length) return;
    const x0 = Math.min(...list.map((f) => f.x)), y0 = Math.min(...list.map((f) => f.y));
    const x1 = Math.max(...list.map((f) => f.x + f.w)), y1 = Math.max(...list.map((f) => f.y + f.h));
    const W = canvas.clientWidth, H = canvas.clientHeight;
    view.z = Math.min(2, Math.max(0.05, Math.min((W - pad * 2) / (x1 - x0), (H - pad * 2 - 20) / (y1 - y0))));
    view.x = (W - (x1 - x0) * view.z) / 2 - x0 * view.z;
    view.y = (H - (y1 - y0) * view.z) / 2 - y0 * view.z + 10;
    apply();
  }
  function zoomAt(z, cx, cy) {
    z = Math.min(8, Math.max(0.03, z));
    view.x = cx - ((cx - view.x) / view.z) * z;
    view.y = cy - ((cy - view.y) / view.z) * z;
    view.z = z;
    apply();
  }

  // ---------------------------------------------------------------- layers + inspector
  const layers = document.querySelector(".fg-layers");
  const frameIcon = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor"><path d="M3.5 1v10M8.5 1v10M1 3.5h10M1 8.5h10"/></svg>';
  rows.forEach((r) => {
    if (r.name) layers.append(h("li", { class: "fg-layer-group" }, r.name));
    r.frames.forEach((f) => {
      f.layer = h("li", { class: "fg-layer" }, h("span", { html: frameIcon }), h("span", { class: "nm" }, f.name),
        h("span", { class: "tag num" }, `${f.w}×${Math.round(f.h)}`));
      f.layer.addEventListener("click", () => { select(f); fit([f], 80); });
      layers.append(f.layer);
    });
  });
  const inspect = document.querySelector(".fg-inspect");
  function renderInspector() {
    inspect.innerHTML = "";
    if (!selected) {
      inspect.append(h("p", { class: "empty" }, `${frames.length} frames. Click a frame name to inspect it. Scroll to pan, ⌘/Ctrl + scroll to zoom, Shift+1 to fit.`));
      return;
    }
    const f = selected, d = f.el.dataset;
    inspect.append(h("h4", {}, f.name));
    inspect.append(h("div", { class: "row" },
      h("div", { class: "field num" }, h("span", {}, "W"), h("span", {}, String(f.w))),
      h("div", { class: "field num" }, h("span", {}, "H"), h("span", {}, String(Math.round(f.h))))));
    inspect.append(h("div", { class: "row" },
      h("div", { class: "field num" }, h("span", {}, "X"), h("span", {}, String(f.x))),
      h("div", { class: "field num" }, h("span", {}, "Y"), h("span", {}, String(f.y)))));
    if (d.note) inspect.append(h("div", { class: "sec" }, h("h4", {}, "Notes"), h("div", { class: "note" }, d.note)));
    if (d.colors) inspect.append(h("div", { class: "sec" }, h("h4", {}, "Colors"),
      d.colors.split(",").map((c) => h("div", { class: "swatch" }, h("i", { style: `background:${c.trim()}` }), h("span", { class: "num" }, c.trim())))));
    inspect.append(h("div", { class: "sec" }, h("h4", {}, "Fidelity"), h("div", {}, d.fidelity === "lo" ? "Wireframe" : "Visual")));
  }
  function select(f) {
    selected = f;
    frames.forEach((x) => x.layer.classList.toggle("sel", x === f));
    renderInspector();
    apply();
  }

  // ---------------------------------------------------------------- input
  let tool = "move", space = false, drag = null;
  const setTool = (t) => {
    tool = t;
    document.querySelectorAll(".fg-tool").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tool === t)));
    canvas.classList.toggle("hand", t === "hand");
  };
  document.querySelectorAll(".fg-tool").forEach((b) => b.addEventListener("click", () => setTool(b.dataset.tool)));
  zoomBtn.addEventListener("click", () => fit());

  const agentationActive = () => document.querySelector("[data-scratch-feedback] [data-active='true'], [data-feedback-toolbar][data-active='true']") != null;
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) zoomAt(view.z * Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
    else { view.x -= e.deltaX; view.y -= e.deltaY; apply(); }
  }, { passive: false });
  canvas.addEventListener("pointerdown", (e) => {
    const onFrame = e.target.closest(".frame");
    if (e.button === 1 || tool === "hand" || space || !onFrame) {
      if (agentationActive() && onFrame) return;
      drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false };
      canvas.setPointerCapture(e.pointerId);
      canvas.classList.add("panning");
    } else if (onFrame && tool === "move") {
      const f = frames.find((x) => x.el === onFrame);
      if (f && f !== selected) select(f);
    }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    view.x = drag.vx + e.clientX - drag.x;
    view.y = drag.vy + e.clientY - drag.y;
    drag.moved = true;
    apply();
  });
  const endDrag = () => {
    if (drag && !drag.moved && selected) { selected = null; frames.forEach((x) => x.layer.classList.remove("sel")); renderInspector(); apply(); }
    drag = null; canvas.classList.remove("panning");
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, [contenteditable]")) return;
    if (e.code === "Space") { space = true; canvas.classList.add("hand"); }
    if (e.shiftKey && e.code === "Digit1") fit();
    if (e.shiftKey && e.code === "Digit2" && selected) fit([selected], 80);
    if (e.shiftKey && e.code === "Digit0") { const r = canvas.getBoundingClientRect(); zoomAt(1, r.width / 2, r.height / 2); }
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {
      if (e.key === "v") setTool("move");
      if (e.key === "h") setTool("hand");
    }
  });
  document.addEventListener("keyup", (e) => { if (e.code === "Space") { space = false; canvas.classList.toggle("hand", tool === "hand"); } });
  new ResizeObserver(() => apply()).observe(canvas);

  renderInspector();
  requestAnimationFrame(() => fit());
})();
