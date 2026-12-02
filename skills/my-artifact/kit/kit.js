/* my-artifact shared helpers, inlined before every app's own script. */
window.Kit = (() => {
  /** Parse the page's <script type="application/json" id="data"> block. */
  function data() {
    const el = document.getElementById("data");
    if (!el) return {};
    try {
      return JSON.parse(el.textContent);
    } catch (e) {
      fail(`The page data is not valid JSON: ${e.message}`);
      return {};
    }
  }

  /** Tiny element builder: h("div", {class: "x", "data-fb": "id"}, child, "text"). */
  function h(tag, attrs, ...children) {
    const el = document.createElementNS(
      tag === "svg" || attrs?.__svg ? "http://www.w3.org/2000/svg" : "http://www.w3.org/1999/xhtml",
      tag
    );
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "__svg" || v == null || v === false) continue;
      if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
      else if (k === "html") el.innerHTML = v;
      else if (k === "text") el.textContent = v;
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat()) {
      if (c == null || c === false) continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  }

  /** SVG element builder. */
  function s(tag, attrs, ...children) {
    return h(tag, { ...(attrs || {}), __svg: true }, ...children);
  }

  /** Inline markdown-lite for short strings in JSON data: **bold**, `code`, [text](url). */
  function md(text) {
    const esc = String(text ?? "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    return esc
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/\n/g, "<br>");
  }

  /** Stable slug for ids and data-fb values. */
  function slug(text, fallback = "item") {
    const s = String(text || "")
      .toLowerCase()
      .replace(/<[^>]+>/g, "")
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48);
    return s || fallback;
  }

  /** Copy text; falls back to a selectable textarea when the clipboard is blocked. */
  async function copy(text, label = "Copied") {
    try {
      await navigator.clipboard.writeText(text);
      toast(label);
    } catch {
      if (window.ScratchFeedback) {
        const ta = document.createElement("textarea");
        ta.value = text;
        Object.assign(ta.style, { position: "fixed", left: "-9999px" });
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try { ok = document.execCommand("copy"); } catch {}
        ta.remove();
        if (ok) return toast(label);
      }
      prompt(text);
    }
  }

  function prompt(text) {
    const wrap = h("div", { class: "kit-modal" },
      h("div", {},
        h("strong", {}, "Copy this and paste it to the agent"),
        h("textarea", { readonly: true }),
        h("div", { class: "kit-row" }, h("button", { type: "button" }, "Close"))));
    const ta = wrap.querySelector("textarea");
    ta.value = text;
    wrap.addEventListener("click", (e) => {
      if (e.target === wrap || e.target.tagName === "BUTTON") wrap.remove();
    });
    document.body.appendChild(wrap);
    ta.focus();
    ta.select();
  }

  function toast(text) {
    document.querySelectorAll(".kit-toast").forEach((t) => t.remove());
    const t = h("div", { class: "kit-toast", role: "status" }, text);
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2400);
  }

  function fail(msg) {
    const box = h("div", { class: "kit-error" }, msg);
    (document.body || document.documentElement).prepend(box);
  }

  /** Load a script from an allowed CDN once (Artifact CSP admits cdnjs/jsdelivr/unpkg). */
  const loaded = {};
  function load(src) {
    if (!loaded[src]) {
      loaded[src] = new Promise((res, rej) => {
        const el = document.createElement("script");
        el.src = src;
        el.onload = res;
        el.onerror = () => rej(new Error(`could not load ${src}`));
        document.head.appendChild(el);
      });
    }
    return loaded[src];
  }

  const css = `
.kit-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);
  z-index:2147482000;background:var(--fg);color:var(--bg);font-size:13px;padding:8px 14px;border-radius:10px;box-shadow:var(--shadow)}
.kit-modal{position:fixed;inset:0;z-index:2147482001;background:rgba(0,0,0,.35);display:grid;place-items:center}
.kit-modal>div{background:var(--card);color:var(--fg);width:min(720px,92vw);border-radius:12px;padding:16px;box-shadow:var(--shadow)}
.kit-modal textarea{width:100%;height:50vh;margin:10px 0;font:12px/1.5 var(--font-mono);background:var(--panel);color:var(--fg);
  border:1px solid var(--line);border-radius:8px;padding:10px}
.kit-row{display:flex;justify-content:flex-end}
.kit-row button{font:inherit;border:1px solid var(--line);background:var(--panel);color:var(--fg);border-radius:8px;padding:6px 12px;cursor:pointer}
.kit-error{margin:12px;padding:10px 12px;border-radius:8px;background:var(--bad-soft);color:var(--bad);font:13px/1.4 var(--font-mono)}`;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  return { data, h, s, md, slug, copy, toast, fail, load };
})();
