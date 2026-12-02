/* doc app: turns a plain HTML fragment into the benji-style reading page. */
(() => {
  const { h, slug, copy, load } = window.Kit;
  const doc = document.getElementById("doc");
  if (!doc) return;
  const isJa = (t) => /[぀-ヿ㐀-鿿]/.test(t || "");

  // --- headings, ids and the table of contents ---------------------------
  const h1 = doc.querySelector("h1");
  document.querySelector(".toc-title").textContent = h1 ? h1.textContent : document.title;
  const list = document.querySelector(".toc-list");
  const seen = new Set();
  const uniq = (base) => {
    let id = base, n = 2;
    while (seen.has(id)) id = `${base}-${n++}`;
    seen.add(id);
    return id;
  };
  const heads = [...doc.querySelectorAll("h2, h3")];
  heads.forEach((el, i) => {
    if (!el.id) el.id = uniq(slug(el.textContent, `section-${i + 1}`));
    else seen.add(el.id);
    const li = h("li", { class: el.tagName === "H3" ? "sub" : "" },
      h("a", { href: `#${el.id}` }, el.textContent));
    if (el.tagName === "H2" || heads.filter((x) => x.tagName === "H2").length < 4) list.append(li);
  });

  // --- feedback ids: every block gets "section/kind-n" -------------------
  let section = "intro";
  const counters = {};
  for (const el of doc.children) {
    if (el.tagName === "H2") section = el.id;
    if (el.dataset.fb) continue;
    const kind = el.classList.contains("questions") ? "questions"
      : el.tagName === "PRE" ? "code"
      : el.tagName === "FIGURE" ? "figure"
      : el.tagName === "TABLE" ? "table"
      : el.tagName.toLowerCase();
    const key = `${section}/${kind}`;
    counters[key] = (counters[key] || 0) + 1;
    el.dataset.fb = el.tagName.match(/^H[1-3]$/) ? `${section}/heading` : `${key}-${counters[key]}`;
  }
  doc.querySelectorAll(".option").forEach((el, i) => {
    if (!el.dataset.fb) {
      const t = el.querySelector("h4");
      el.dataset.fb = `option/${slug(t ? t.textContent : "", String(i + 1))}`;
    }
  });
  doc.querySelectorAll(".questions li").forEach((el, i) => { el.dataset.fb ||= `questions/q${i + 1}`; });
  doc.querySelectorAll("table").forEach((t) => {
    const base = t.dataset.fb || t.closest("[data-fb]")?.dataset.fb || "table";
    t.querySelectorAll("tbody tr").forEach((tr, i) => { tr.dataset.fb ||= `${base}/row-${i + 1}`; });
  });

  // --- tables scroll inside their own box --------------------------------
  doc.querySelectorAll("table").forEach((t) => {
    if (t.parentElement.classList.contains("table-wrap")) return;
    const wrap = h("div", { class: "table-wrap" });
    t.replaceWith(wrap);
    wrap.append(t);
    if (t.dataset.fb) { wrap.dataset.fb = t.dataset.fb; t.removeAttribute("data-fb"); }
  });

  // --- code blocks: line numbers, light shell colouring, copy ------------
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  // Tokenise the raw text first, then escape each piece, so the markup we add
  // is never re-matched by a later rule.
  const shellish = (line) => {
    if (/^\s*#/.test(line)) return `<span class="tok-com">${esc(line)}</span>`;
    let first = true;
    return line.replace(/("[^"]*"|'[^']*')|(\s--?[\w-]+)|([^\s"']+)|(\s+)|(.)/g, (m, str, flag, word) => {
      if (str) return `<span class="tok-str">${esc(m)}</span>`;
      if (flag) return `<span class="tok-flag">${esc(m)}</span>`;
      if (word && first) { first = false; return `<span class="tok-cmd">${esc(m)}</span>`; }
      return esc(m);
    });
  };
  doc.querySelectorAll("pre").forEach((pre) => {
    if (pre.classList.contains("mermaid") || pre.closest("figure")?.querySelector(".mermaid") === pre) return;
    const code = pre.querySelector("code") || pre;
    const raw = code.textContent.replace(/\n$/, "");
    const lang = (code.className.match(/lang(?:uage)?-(\w+)/) || [])[1] || "";
    const color = /^(sh|bash|zsh|shell|console)$/.test(lang);
    const target = code === pre ? (pre.innerHTML = "", pre.appendChild(h("code"))) : code;
    target.innerHTML = raw.split("\n").map((l, i) =>
      `<span class="ln" data-n="${i + 1}"><span>${color ? shellish(l) : esc(l)}</span></span>`).join("");
    const btn = h("button", { class: "copy", type: "button", "aria-label": "Copy code" });
    btn.innerHTML = '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="5" y="5" width="9" height="9" rx="2"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5"/></svg>';
    btn.addEventListener("click", () => copy(raw, "Code copied"));
    pre.append(btn);
  });

  // --- handwritten margin notes ------------------------------------------
  doc.querySelectorAll("[data-note]").forEach((el) => {
    const text = el.getAttribute("data-note");
    el.append(h("span", { class: `mnote${isJa(text) ? " ja" : ""}`, "aria-hidden": "false" },
      h("span", { class: "bracket" }), h("span", { class: "hand" }, text)));
  });

  // --- scroll spy -----------------------------------------------------------
  const links = [...list.querySelectorAll("a")];
  const idOf = (a) => decodeURIComponent(a.hash.slice(1));
  const targets = links.map((a) => document.getElementById(idOf(a))).filter(Boolean);
  const spy = () => {
    let cur = targets[0];
    for (const t of targets) if (t.getBoundingClientRect().top < 140) cur = t;
    links.forEach((a) => a.classList.toggle("active", Boolean(cur) && idOf(a) === cur.id));
  };
  document.addEventListener("scroll", spy, { passive: true });
  spy();

  // --- optional renderers, loaded only when the content needs them --------
  const mer = [...doc.querySelectorAll(".mermaid")].filter((el) => !el.querySelector("svg"));
  if (mer.length) {
    load("https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js").then(() => {
      const dark = matchMedia("(prefers-color-scheme: dark)").matches && document.documentElement.dataset.theme !== "light";
      window.mermaid.initialize({ startOnLoad: false, theme: dark ? "dark" : "neutral", fontFamily: "Inter, sans-serif" });
      window.mermaid.run({ nodes: mer });
    }).catch(() => {});
  }
  if (/\$\$|\\\(|\\\[|\$[^$\s][^$]*\$/.test(doc.textContent)) {
    window.MathJax = {
      tex: { inlineMath: [["$", "$"], ["\\(", "\\)"]], displayMath: [["$$", "$$"], ["\\[", "\\]"]] },
      svg: { fontCache: "global" },
      options: { skipHtmlTags: ["script", "noscript", "style", "textarea", "pre", "code"] },
    };
    load("https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-svg.js").catch(() => {});
  }
})();
