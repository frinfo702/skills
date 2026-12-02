// Shared feedback layer for every my-artifact page.
// Bundles React + Agentation into one IIFE (kit/feedback.js) so a plain HTML
// page can get element-level comments without a build step or a CDN.
//
// Page-side configuration (all optional), read from <meta> tags:
//   <meta name="scratch:app" content="doc">              which app shell rendered the page
//   <meta name="scratch:source" content="/abs/path.json"> file the agent should edit
//   <meta name="agentation-endpoint" content="http://localhost:4747">  Agentation MCP sync
import React from "react";
import { createRoot } from "react-dom/client";
import { Agentation } from "agentation";

function meta(name) {
  const el = document.querySelector(`meta[name="${name}"]`);
  return el ? el.getAttribute("content") : null;
}

// Sandboxed iframes (claude.ai artifacts, some previewers) throw on storage
// access. Agentation persists notes in localStorage, so fall back to memory.
function ensureStorage() {
  try {
    const k = "__scratch_probe__";
    window.localStorage.setItem(k, "1");
    window.localStorage.removeItem(k);
  } catch {
    const mem = new Map();
    const shim = {
      getItem: (k) => (mem.has(k) ? mem.get(k) : null),
      setItem: (k, v) => mem.set(k, String(v)),
      removeItem: (k) => mem.delete(k),
      clear: () => mem.clear(),
      key: (i) => Array.from(mem.keys())[i] ?? null,
      get length() { return mem.size; },
    };
    try { Object.defineProperty(window, "localStorage", { value: shim, configurable: true }); } catch {}
  }
}

function header() {
  const lines = ["## Feedback on scratch page"];
  lines.push(`- Page: ${document.title || "(untitled)"}`);
  const app = meta("scratch:app");
  if (app) lines.push(`- App: ${app}`);
  const src = meta("scratch:source");
  if (src) lines.push(`- Source: ${src}`);
  lines.push("- Elements are identified by `data-fb` where present; edit the matching item in the source.");
  return lines.join("\n") + "\n\n";
}

const STYLE = `
.scratch-fb-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483000;
  background:#111;color:#fff;font:13px/1.4 -apple-system,BlinkMacSystemFont,"Inter",sans-serif;
  padding:9px 14px;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.2);display:flex;gap:12px;align-items:center}
.scratch-fb-toast button{all:unset;cursor:pointer;color:#9cc3ff}
.scratch-fb-modal{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.35);display:grid;place-items:center}
.scratch-fb-modal>div{background:#fff;color:#111;width:min(720px,92vw);border-radius:12px;padding:16px;
  font:13px/1.5 -apple-system,BlinkMacSystemFont,"Inter",sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.25)}
.scratch-fb-modal textarea{width:100%;height:50vh;margin:10px 0;font:12px/1.5 ui-monospace,Menlo,monospace;
  border:1px solid #ddd;border-radius:8px;padding:10px;box-sizing:border-box}
.scratch-fb-modal .row{display:flex;justify-content:flex-end;gap:8px}
.scratch-fb-modal button{font:inherit;border:1px solid #ddd;background:#fafafa;border-radius:8px;padding:6px 12px;cursor:pointer}
@media print{.scratch-fb-toast,.scratch-fb-modal,[data-agentation-root]{display:none!important}}
`;

function showModal(text) {
  const wrap = document.createElement("div");
  wrap.className = "scratch-fb-modal";
  wrap.innerHTML = `<div><strong>Copy this and paste it to the agent</strong>
    <textarea readonly></textarea><div class="row"><button data-act="close">Close</button></div></div>`;
  const ta = wrap.querySelector("textarea");
  ta.value = text;
  wrap.addEventListener("click", (e) => {
    if (e.target === wrap || e.target.dataset.act === "close") wrap.remove();
  });
  document.body.appendChild(wrap);
  ta.focus();
  ta.select();
}

function toast(text, full) {
  document.querySelectorAll(".scratch-fb-toast").forEach((t) => t.remove());
  const t = document.createElement("div");
  t.className = "scratch-fb-toast";
  t.innerHTML = `<span></span><button>Show text</button>`;
  t.querySelector("span").textContent = text;
  t.querySelector("button").onclick = () => { t.remove(); showModal(full); };
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 5000);
}

async function deliver(output) {
  const full = header() + output;
  window.__scratchFeedback = full; // reachable from devtools / browser automation
  try {
    await navigator.clipboard.writeText(full);
    toast("Feedback copied. Paste it to the agent.", full);
  } catch {
    showModal(full); // clipboard is often blocked inside sandboxed iframes
  }
}

function mount() {
  if (document.querySelector("[data-scratch-feedback]")) return;
  ensureStorage();
  const style = document.createElement("style");
  style.textContent = STYLE;
  document.head.appendChild(style);
  const host = document.createElement("div");
  host.setAttribute("data-scratch-feedback", "");
  document.body.appendChild(host);
  const endpoint = meta("agentation-endpoint") || undefined;
  createRoot(host).render(
    <Agentation
      appName={document.title || "scratch"}
      identifyingAttributes={["data-fb", "data-id", "data-testid"]}
      copyToClipboard={false}
      onCopy={deliver}
      onSubmit={endpoint ? undefined : (out) => deliver(out)}
      endpoint={endpoint}
    />
  );
}

window.ScratchFeedback = { mount, deliver };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
else mount();
