/* form app: Google-Forms-style decision form; answers are copied back as markdown. */
(() => {
  const { data, h, md, slug } = window.Kit;
  const D = data();
  const form = document.querySelector(".gf-form");
  const KEY = `scratch-form:${D.title || ""}`;

  document.querySelector(".gf-title").textContent = D.title || "Questions";
  const desc = document.querySelector(".gf-desc");
  String(D.description || "").split(/\n{2,}/).filter(Boolean).forEach((p) => desc.append(h("p", { html: md(p) })));

  const qs = (D.questions || []).map((q, i) => ({ ...q, id: String(q.id || `q${i + 1}`), type: q.type || (q.options ? "single" : "text") }));
  const host = document.querySelector(".gf-qs");

  qs.forEach((q, qi) => {
    const name = `gf-${q.id}`;
    const card = h("section", { class: "gf-card gf-q", "data-fb": `question/${q.id}`, "data-q": q.id },
      h("h2", {}, `${qi + 1}. ${q.title || ""}`, q.required ? h("span", { class: "star" }, "*") : null));
    if (q.detail) card.append(h("div", { class: "detail", html: md(q.detail) }));

    if (q.type === "single" || q.type === "multi") {
      const box = h("div", { class: "gf-opts" });
      (q.options || []).forEach((o, oi) => {
        const opt = typeof o === "string" ? { label: o } : o;
        const val = String(opt.id || slug(opt.label, `o${oi + 1}`));
        const id = `${name}-${val}`;
        box.append(h("label", { class: "gf-opt", for: id, "data-fb": `question/${q.id}/${val}` },
          h("input", { type: q.type === "multi" ? "checkbox" : "radio", name, id, value: val, "data-label": opt.label }),
          h("span", {},
            h("span", { class: "lab" }, opt.label, opt.recommended ? h("span", { class: "rec" }, "Recommended") : null),
            opt.detail ? h("div", { class: "od", html: md(opt.detail) }) : null,
            opt.preview ? h("div", { class: "preview" }, h("pre", {}, opt.preview)) : null)));
      });
      if (q.allowOther !== false) {
        const id = `${name}-other`;
        box.append(h("label", { class: "gf-opt gf-other-row", for: id },
          h("input", { type: q.type === "multi" ? "checkbox" : "radio", name, id, value: "__other", "data-label": "Other" }),
          h("span", { class: "gf-other" }, h("span", {}, "Other:"),
            h("input", { type: "text", id: `${id}-text`, "aria-label": "Other answer", oninput: () => { document.getElementById(id).checked = true; } }))));
      }
      card.append(box);
    } else if (q.type === "scale") {
      const min = q.min ?? 1, max = q.max ?? 5;
      const row = h("div", { class: "gf-scale" }, h("span", { class: "end" }, q.labels?.[0] || ""));
      for (let v = min; v <= max; v++) {
        row.append(h("label", { for: `${name}-${v}` }, String(v), h("input", { type: "radio", name, id: `${name}-${v}`, value: String(v), "data-label": String(v) })));
      }
      row.append(h("span", { class: "end" }, q.labels?.[1] || ""));
      card.append(row);
    } else if (q.type === "rank") {
      const ol = h("ol", { class: "gf-rank", id: name });
      const items = (q.options || []).map((o, oi) => (typeof o === "string" ? { label: o, id: slug(o, `o${oi + 1}`) } : { ...o, id: o.id || slug(o.label, `o${oi + 1}`) }));
      const draw = () => {
        ol.innerHTML = "";
        items.forEach((it, k) => {
          const up = h("button", { type: "button", "aria-label": `Move ${it.label} up`, disabled: k === 0 }, "↑");
          const dn = h("button", { type: "button", "aria-label": `Move ${it.label} down`, disabled: k === items.length - 1 }, "↓");
          up.onclick = () => { [items[k - 1], items[k]] = [items[k], items[k - 1]]; draw(); save(); };
          dn.onclick = () => { [items[k + 1], items[k]] = [items[k], items[k + 1]]; draw(); save(); };
          ol.append(h("li", { "data-id": it.id, "data-fb": `question/${q.id}/${it.id}` }, h("span", { class: "pos" }, `${k + 1}`), h("span", {}, it.label), h("span", {}, up, " ", dn)));
        });
      };
      q._items = items; q._draw = draw;
      draw();
      card.append(ol);
    } else {
      card.append(h("textarea", { class: "gf-text", id: name, name, rows: 2, placeholder: q.placeholder || "Your answer" }));
    }
    if (q.comment !== false && q.type !== "text") {
      card.append(h("textarea", { class: "gf-text", id: `${name}-comment`, rows: 1, placeholder: "Comment (optional)" }));
    }
    card.append(h("div", { class: "err" }, "This question is required."));
    card.addEventListener("focusin", () => { document.querySelectorAll(".gf-q.focus").forEach((c) => c.classList.remove("focus")); card.classList.add("focus"); });
    host.append(card);
  });

  // ---------------------------------------------------------------- answers
  function collect() {
    return qs.map((q) => {
      const name = `gf-${q.id}`;
      let answer = [];
      if (q.type === "rank") answer = q._items.map((it) => it.label);
      else if (q.type === "text") answer = [document.getElementById(name).value.trim()].filter(Boolean);
      else {
        answer = [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((el) =>
          el.value === "__other" ? `Other: ${document.getElementById(`${el.id}-text`).value.trim()}` : `${el.dataset.label}${q.type !== "scale" ? ` (${el.value})` : ""}`);
      }
      const comment = document.getElementById(`${name}-comment`)?.value.trim() || "";
      return { q, answer, comment };
    });
  }
  function toMarkdown(rows) {
    const out = [`## Answers: ${D.title || "form"}`, ""];
    rows.forEach(({ q, answer, comment }, i) => {
      const a = answer.length ? (q.type === "rank" ? answer.map((x, k) => `${k + 1}. ${x}`).join(" → ") : answer.join(", ")) : "(no answer)";
      out.push(`- **${i + 1}. ${q.title}** [${q.id}]: ${a}`);
      if (comment) out.push(`  - comment: ${comment}`);
    });
    return out.join("\n");
  }

  // Keep a draft per viewer so a reload doesn't lose answers.
  function save() {
    try {
      const st = {};
      form.querySelectorAll("input, textarea").forEach((el) => { if (el.id) st[el.id] = el.type === "radio" || el.type === "checkbox" ? el.checked : el.value; });
      qs.filter((q) => q.type === "rank").forEach((q) => { st[`rank:${q.id}`] = q._items.map((it) => it.id); });
      localStorage.setItem(KEY, JSON.stringify(st));
    } catch {}
  }
  function restore() {
    let st;
    try { st = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { st = null; }
    if (!st) return;
    Object.entries(st).forEach(([id, v]) => {
      if (id.startsWith("rank:")) {
        const q = qs.find((x) => x.id === id.slice(5));
        if (q) { q._items.sort((a, b) => v.indexOf(a.id) - v.indexOf(b.id)); q._draw(); }
        return;
      }
      const el = document.getElementById(id);
      if (!el || el.id === "gf-out-text") return;
      if (el.type === "radio" || el.type === "checkbox") el.checked = v; else el.value = v;
    });
  }
  restore();
  form.addEventListener("input", save);
  form.addEventListener("change", save);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const rows = collect();
    let firstBad = null;
    rows.forEach(({ q, answer }) => {
      const card = form.querySelector(`[data-q="${CSS.escape(q.id)}"]`);
      const bad = q.required && !answer.length;
      card.classList.toggle("invalid", bad);
      if (bad && !firstBad) firstBad = card;
    });
    if (firstBad) { firstBad.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    const text = toMarkdown(rows);
    const out = document.querySelector(".gf-out");
    const ta = document.getElementById("gf-out-text");
    ta.value = text;
    out.hidden = false;
    try {
      await navigator.clipboard.writeText(text);
      window.Kit.toast("Answers copied");
    } catch {
      document.querySelector(".gf-out-head").textContent = "Copy this and paste it to the agent:";
      ta.focus(); ta.select();
    }
    out.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  document.querySelector(".gf-clear").addEventListener("click", () => {
    form.querySelectorAll("input, textarea").forEach((el) => { if (el.type === "radio" || el.type === "checkbox") el.checked = false; else el.value = ""; });
    form.querySelectorAll(".invalid").forEach((c) => c.classList.remove("invalid"));
    document.querySelector(".gf-out").hidden = true;
    try { localStorage.removeItem(KEY); } catch {}
  });
})();
