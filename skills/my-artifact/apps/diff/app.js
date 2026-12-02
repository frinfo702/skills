/* diff app: GitHub-style review of code or prose changes (see GUIDE.md). */
(() => {
  const { data, h, md, slug } = window.Kit;
  const D = data();
  const SEV = { important: "Important", nit: "Nit", question: "Question", praise: "Good", note: "Note" };

  // ---------------------------------------------------------------- diff core
  function lcs(a, b, eq = (x, y) => x === y) {
    const n = a.length, m = b.length, w = m + 1;
    const T = new Int32Array((n + 1) * w);
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
      T[i * w + j] = eq(a[i], b[j]) ? T[(i + 1) * w + j + 1] + 1 : Math.max(T[(i + 1) * w + j], T[i * w + j + 1]);
    const ops = [];
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (eq(a[i], b[j])) { ops.push({ t: " ", a: i++, b: j++ }); }
      else if (T[(i + 1) * w + j] >= T[i * w + j + 1]) ops.push({ t: "-", a: i++ });
      else ops.push({ t: "+", b: j++ });
    }
    while (i < n) ops.push({ t: "-", a: i++ });
    while (j < m) ops.push({ t: "+", b: j++ });
    return ops;
  }
  const tokens = (s) => s.match(/[぀-ヿ㐀-鿿＀-￯]|[A-Za-z0-9_]+|\s+|[^\sA-Za-z0-9_぀-ヿ㐀-鿿＀-￯]/g) || [];
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  function wordDiff(a, b) {
    const ta = tokens(a), tb = tokens(b);
    const block = () => ({ a: `<del>${esc(a)}</del>`, b: `<ins>${esc(b)}</ins>`, both: (a ? `<del>${esc(a)}</del>` : "") + (b ? `<ins>${esc(b)}</ins>` : "") });
    if (!ta.length || !tb.length || ta.length * tb.length > 250000) return block();
    const ops = lcs(ta, tb);
    const same = ops.filter((o) => o.t === " ").length;
    // Mostly rewritten: one deletion + one insertion reads better than confetti.
    if ((2 * same) / (ta.length + tb.length) < 0.5) return block();
    // Group into runs, then fold tiny equal runs that sit between changes
    // (a shared particle like 「の」 shouldn't split a rewrite in two).
    const runs = [];
    ops.forEach((o) => {
      const kind = o.t === " " ? "eq" : "ch";
      const last = runs[runs.length - 1];
      const run = last && last.kind === kind ? last : (runs.push({ kind, a: "", b: "", n: 0 }), runs[runs.length - 1]);
      if (o.t === " ") { run.a += ta[o.a]; run.b += tb[o.b]; run.n++; }
      else if (o.t === "-") run.a += ta[o.a];
      else run.b += tb[o.b];
    });
    for (let i = 1; i < runs.length - 1; i++) {
      const r = runs[i];
      if (r.kind === "eq" && r.n <= 2 && runs[i - 1].kind === "ch" && runs[i + 1].kind === "ch") {
        const p = runs[i - 1], q = runs[i + 1];
        p.a += r.a + q.a; p.b += r.b + q.b;
        runs.splice(i, 2); i--;
      }
    }
    let A = "", B = "", both = "";
    runs.forEach((r) => {
      if (r.kind === "eq") { const x = esc(r.a); A += x; B += x; both += x; return; }
      const d = r.a ? `<del>${esc(r.a)}</del>` : "", n = r.b ? `<ins>${esc(r.b)}</ins>` : "";
      A += d; B += n; both += d + n;
    });
    return { a: A, b: B, both };
  }

  // Parse `git diff` output into the same structure as before/after files.
  function parsePatch(text) {
    const files = [];
    let f = null, hunk = null, o = 0, n = 0;
    text.split("\n").forEach((line) => {
      if (line.startsWith("diff --git")) { f = { path: line.split(" b/").pop(), hunks: [] }; files.push(f); return; }
      if (!f) return;
      if (line.startsWith("+++ ")) { const p = line.slice(4).replace(/^b\//, ""); if (p !== "/dev/null") f.path = p; return; }
      if (line.startsWith("--- ") || line.startsWith("index ") || /^(new|deleted) file/.test(line)) return;
      const m = line.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)/);
      if (m) { o = +m[1]; n = +m[2]; hunk = { head: line, rows: [] }; f.hunks.push(hunk); return; }
      if (!hunk || line.startsWith("\\")) return;
      const t = line[0] || " ", s = line.slice(1);
      if (t === "+") hunk.rows.push({ t, s, nb: n++ });
      else if (t === "-") hunk.rows.push({ t, s, na: o++ });
      else hunk.rows.push({ t: " ", s, na: o++, nb: n++ });
    });
    return files;
  }

  // before/after → hunks with 3 lines of context; the rest becomes expandable gaps.
  function buildHunks(file) {
    const a = (file.before ?? "").split("\n"), b = (file.after ?? "").split("\n");
    const ops = lcs(a, b).map((o) => o.t === "+" ? { t: "+", s: b[o.b], nb: o.b + 1 }
      : o.t === "-" ? { t: "-", s: a[o.a], na: o.a + 1 } : { t: " ", s: a[o.a], na: o.a + 1, nb: o.b + 1 });
    const keep = new Array(ops.length).fill(false);
    const cmtLines = new Set((file.comments || []).map((c) => `${c.side === "old" ? "a" : "b"}${c.line}`));
    ops.forEach((o, i) => {
      const hit = o.t !== " " || cmtLines.has(`b${o.nb}`) || cmtLines.has(`a${o.na}`);
      if (hit) for (let k = Math.max(0, i - 3); k <= Math.min(ops.length - 1, i + 3); k++) keep[k] = true;
    });
    const hunks = [];
    let cur = null, gap = [];
    ops.forEach((o, i) => {
      if (keep[i]) {
        if (!cur) { cur = { gapBefore: gap, rows: [] }; hunks.push(cur); gap = []; }
        cur.rows.push(o);
      } else { cur = null; gap.push(o); }
    });
    if (gap.length) hunks.push({ gapBefore: gap, rows: [] });
    return hunks;
  }

  // ---------------------------------------------------------------- header
  document.querySelector(".gh-title").textContent = D.title || "Review";
  const meta = document.querySelector(".gh-meta");
  meta.append(h("span", { class: "state" }, D.state || "Review"));
  if (D.subtitle) meta.append(h("span", {}, D.subtitle));
  const sum = document.querySelector(".gh-summary");
  sum.dataset.fb = "summary";
  if (D.summary) sum.append(h("p", { html: md(D.summary) }));
  if (D.points?.length) sum.append(h("ul", {}, D.points.map((p, i) => h("li", { html: md(p), "data-fb": `summary/point-${i + 1}` }))));
  (D.questions || []).forEach((q, i) => sum.append(h("p", { class: "q", "data-fb": `question/q${i + 1}` }, h("b", {}, `Q${i + 1}. `), h("span", { html: md(q) }))));

  const prose = D.mode === "prose";
  const files = D.patch ? parsePatch(D.patch).map((f, i) => ({ ...f, ...(D.files?.[i] || {}), hunks: f.hunks }))
    : (D.files || []);
  document.querySelector(".gh-count").textContent = files.length;
  const splitBox = document.getElementById("gh-split");
  if (prose) splitBox.parentElement.lastChild.textContent = " Result only";
  document.getElementById("gh-comments").addEventListener("change", (e) => document.body.classList.toggle("hide-comments", !e.target.checked));

  function commentEl(c, fid) {
    const sev = c.severity || "note";
    const body = h("div", { class: "cb" });
    String(c.body || "").split(/```(\w*)\n?([\s\S]*?)```/).forEach((part, i, arr) => {
      if (i % 3 === 0) { if (part.trim()) part.trim().split(/\n{2,}/).forEach((p) => body.append(h("p", { html: md(p) }))); }
      else if (i % 3 === 1) body.append(h("pre", { class: part === "suggestion" ? "suggest" : "" }, arr[i + 1].replace(/\n$/, "")));
    });
    return h("div", { class: "gh-cmt", "data-fb": `comment/${fid}/${c.id || `L${c.line ?? c.para}`}`, style: `--sev-color: var(--sev-${sev})` },
      h("div", { class: "ch" }, h("span", { class: "av" }), h("span", { class: "who" }, c.author || "agent"),
        h("span", { class: "sev", style: `color: var(--sev-${sev})` }, SEV[sev] || sev)),
      body);
  }

  // ---------------------------------------------------------------- code files
  function renderCode(file, fid, card) {
    const split = splitBox.checked;
    const cols = 4;
    const table = h("table", {}, h("colgroup", {}, split
      ? [h("col", { class: "n" }), h("col", {}), h("col", { class: "n" }), h("col", {})]
      : [h("col", { class: "n" }), h("col", { class: "n" }), h("col", { class: "m" }), h("col", {})]));
    const tbody = h("tbody");
    table.append(tbody);
    const cmts = file.comments || [];
    const cmtFor = (r) => cmts.filter((c) => (c.side === "old" ? r.na : r.nb) === c.line && (c.side === "old" ? r.t !== "+" : r.t !== "-"));
    const pushComments = (r, tr) => {
      const list = cmtFor(r);
      if (!list.length) return;
      tr.classList.add("flagged");
      tr.style.setProperty("--sev-color", `var(--sev-${list[0].severity || "note"})`);
      list.forEach((c) => tbody.append(h("tr", { class: "gh-cmt-row" }, h("td", { colspan: cols }, commentEl(c, fid)))));
    };
    const rowEl = (r, html) => {
      if (split) {
        const L = r.t === "+" ? [h("td", { class: "n empty" }), h("td", { class: "code empty" })]
          : [h("td", { class: `n ${r.t === "-" ? "del" : ""}` }, r.na), h("td", { class: `code ${r.t === "-" ? "del" : ""}`, html: html.a ?? esc(r.s) })];
        const R = r.t === "-" ? [h("td", { class: "n empty" }), h("td", { class: "code empty" })]
          : [h("td", { class: `n ${r.t === "+" ? "add" : ""}` }, r.nb), h("td", { class: `code ${r.t === "+" ? "add" : ""}`, html: html.b ?? esc(r.s) })];
        return h("tr", { "data-fb": `${fid}/L${r.nb ?? r.na}` }, L, R);
      }
      return h("tr", { class: r.t === "+" ? "add" : r.t === "-" ? "del" : "", "data-fb": `${fid}/${r.t === "-" ? "old" : "L"}${r.t === "-" ? r.na : r.nb}` },
        h("td", { class: "n" }, r.na ?? ""), h("td", { class: "n" }, r.nb ?? ""),
        h("td", { class: "m" }, r.t === " " ? "" : r.t), h("td", { class: "code", html: html.one ?? esc(r.s) }));
    };
    const emitRows = (rows) => {
      // Pair runs of deletions with the additions that follow, for word-level highlights.
      for (let i = 0; i < rows.length;) {
        if (rows[i].t === "-") {
          const dels = []; while (i < rows.length && rows[i].t === "-") dels.push(rows[i++]);
          const adds = []; while (i < rows.length && rows[i].t === "+") adds.push(rows[i++]);
          const wd = dels.map((d, k) => (adds[k] ? wordDiff(d.s, adds[k].s) : null));
          if (split) {
            for (let k = 0; k < Math.max(dels.length, adds.length); k++) {
              const d = dels[k], a = adds[k];
              const tr = h("tr", { "data-fb": `${fid}/L${a?.nb ?? d?.na}` },
                d ? [h("td", { class: "n del" }, d.na), h("td", { class: "code del", html: wd[k]?.a ?? esc(d.s) })] : [h("td", { class: "n empty" }), h("td", { class: "code empty" })],
                a ? [h("td", { class: "n add" }, a.nb), h("td", { class: "code add", html: wd[k]?.b ?? esc(a.s) })] : [h("td", { class: "n empty" }), h("td", { class: "code empty" })]);
              tbody.append(tr);
              if (d) pushComments(d, tr);
              if (a) pushComments(a, tr);
            }
          } else {
            dels.forEach((d, k) => { const tr = rowEl(d, { one: wd[k]?.a }); tbody.append(tr); pushComments(d, tr); });
            adds.forEach((a, k) => { const tr = rowEl(a, { one: wd[k]?.b }); tbody.append(tr); pushComments(a, tr); });
          }
        } else {
          const r = rows[i++], tr = rowEl(r, {});
          tbody.append(tr); pushComments(r, tr);
        }
      }
    };
    const hunks = file.hunks || buildHunks(file);
    hunks.forEach((hk) => {
      if (hk.head) tbody.append(h("tr", { class: "hunk" }, h("td", { colspan: cols }, hk.head)));
      if (hk.gapBefore?.length) {
        const gap = h("tr", { class: "gap" }, h("td", { colspan: cols }, `↕ Show ${hk.gapBefore.length} unchanged lines`));
        tbody.append(gap);
        gap.addEventListener("click", () => {
          const frag = document.createDocumentFragment();
          hk.gapBefore.forEach((r) => frag.append(rowEl(r, {})));
          tbody.insertBefore(frag, gap);
          gap.remove();
        });
      }
      emitRows(hk.rows);
    });
    card.append(h("div", { class: "gh-diff" }, table));
  }

  // ---------------------------------------------------------------- prose files
  function paragraphs(file) {
    if (file.paragraphs) return file.paragraphs.map((p) => ({ a: p.before ?? "", b: p.after ?? p.before ?? "", comment: p.comment, severity: p.severity }));
    const A = (file.before || "").split(/\n\s*\n/), B = (file.after || "").split(/\n\s*\n/);
    const out = [];
    let pendA = [];
    lcs(A, B).forEach((o) => {
      if (o.t === "-") pendA.push(A[o.a]);
      else if (o.t === "+") out.push({ a: pendA.shift() ?? "", b: B[o.b] });
      else { pendA.forEach((x) => out.push({ a: x, b: "" })); pendA = []; out.push({ a: A[o.a], b: B[o.b] }); }
    });
    pendA.forEach((x) => out.push({ a: x, b: "" }));
    return out;
  }
  function renderProse(file, fid, card) {
    const box = h("div", { class: `gh-prose${splitBox.checked ? " final" : ""}` });
    const cmts = file.comments || [];
    paragraphs(file).forEach((p, i) => {
      const changed = p.a !== p.b;
      box.append(h("div", { class: `gh-para${changed ? " changed" : ""}`, "data-fb": `${fid}/p${i + 1}` },
        h("span", { class: "pn" }, `¶${i + 1}`), h("div", { html: changed ? wordDiff(p.a, p.b).both : esc(p.b) })));
      const list = cmts.filter((c) => c.para === i + 1);
      if (p.comment) list.unshift({ body: p.comment, severity: p.severity || "note", para: i + 1 });
      list.forEach((c) => box.append(h("div", { class: "gh-cmt-row gh-cmt-wrap" }, commentEl(c, fid))));
    });
    card.append(h("div", { class: "gh-diff" }, box));
  }

  // ---------------------------------------------------------------- files + tree
  const tree = document.querySelector(".gh-tree");
  const host = document.querySelector(".gh-files");
  function stat(file) {
    if (prose) { const ps = paragraphs(file); return { add: ps.filter((p) => p.a !== p.b).length, del: 0 }; }
    const rows = (file.hunks || buildHunks(file)).flatMap((hk) => hk.rows);
    return { add: rows.filter((r) => r.t === "+").length, del: rows.filter((r) => r.t === "-").length };
  }
  function render() {
    host.innerHTML = ""; tree.innerHTML = "";
    files.forEach((file, i) => {
      const fid = `file/${slug(file.path || file.title, `f${i + 1}`)}`;
      const st = stat(file), tot = st.add + st.del || 1;
      const bars = Array.from({ length: 5 }, (_, k) => h("i", { class: k < Math.round((st.add / tot) * 5) ? "a" : k < 5 && st.del ? "d" : "" }));
      const toggle = h("button", { type: "button" }, "Collapse");
      const anchor = `f-${i + 1}`;
      const card = h("section", { class: "gh-file", id: anchor, "data-fb": fid },
        h("div", { class: "gh-fhead" }, toggle,
          h("span", { class: "path" }, file.path || file.title || `File ${i + 1}`),
          h("span", { class: "stat" }, prose ? h("span", { class: "add" }, `${st.add} changed ¶`) : [h("span", { class: "add" }, `+${st.add}`), " ", h("span", { class: "del" }, `−${st.del}`)]),
          prose ? null : h("span", { class: "bar" }, bars)));
      toggle.addEventListener("click", () => { card.classList.toggle("collapsed"); toggle.textContent = card.classList.contains("collapsed") ? "Expand" : "Collapse"; });
      (prose ? renderProse : renderCode)(file, fid, card);
      host.append(card);
      const worst = (file.comments || []).map((c) => c.severity).find((s) => s === "important") || (file.comments?.length ? "note" : null);
      tree.append(h("a", { href: `#${anchor}` },
        h("span", { class: "dot", style: worst ? `background: var(--sev-${worst})` : "" }),
        h("span", { class: "p", title: file.path }, `‎${file.path || file.title || anchor}`),
        file.comments?.length ? h("span", { class: "c" }, `${file.comments.length}`) : null));
    });
  }
  splitBox.addEventListener("change", render);
  render();
})();
