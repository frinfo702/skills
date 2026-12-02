/* tracker app: Linear-style list/board of issues from JSON (see GUIDE.md). */
(() => {
  const { data, h, md, slug } = window.Kit;
  const D = data();
  const STATUSES = D.statuses || [
    { id: "progress", name: "In Progress" }, { id: "review", name: "In Review" }, { id: "todo", name: "Todo" },
    { id: "backlog", name: "Backlog" }, { id: "done", name: "Done" }, { id: "canceled", name: "Canceled" },
  ];
  const ALIAS = { "in progress": "progress", doing: "progress", wip: "progress", "in review": "review", open: "todo", closed: "done", complete: "done", completed: "done", cancelled: "canceled" };
  const normStatus = (s) => { const k = String(s || "todo").toLowerCase(); return ALIAS[k] || k; };
  const PR_ORDER = { urgent: 0, high: 1, medium: 2, low: 3, none: 4 };
  const LABEL_COLORS = ["#eb5757", "#f2994a", "#f2c94c", "#4cb782", "#26b5ce", "#5e6ad2", "#bb87fc", "#95a2b3"];
  const AV_COLORS = ["#5e6ad2", "#4cb782", "#f2994a", "#eb5757", "#26b5ce", "#bb87fc"];
  const today = D.today ? new Date(D.today) : new Date();

  const issues = (D.issues || []).map((it, i) => ({
    ...it, id: String(it.id || `T-${i + 1}`), status: normStatus(it.status), priority: it.priority || "none",
    labels: it.labels || [], blockedBy: (it.blockedBy || []).map(String),
  }));
  const byId = new Map(issues.map((i) => [i.id, i]));
  const children = (id) => issues.filter((i) => i.parent === id);
  const labelColor = (() => { const m = new Map(); return (l) => { if (!m.has(l)) m.set(l, LABEL_COLORS[m.size % LABEL_COLORS.length]); return m.get(l); }; })();
  const avColor = (() => { const m = new Map(); return (p) => { if (!m.has(p)) m.set(p, AV_COLORS[m.size % AV_COLORS.length]); return m.get(p); }; })();
  const isBlocked = (it) => it.blockedBy.some((b) => byId.has(b) && !["done", "canceled"].includes(byId.get(b).status));

  document.querySelector(".ln-proj").textContent = D.project || D.title || "Project";
  if (D.workspace) document.querySelector(".ln-ws-name").textContent = D.workspace;

  // ---------------------------------------------------------------- glyphs
  const stIcon = (s) => h("span", { class: `st ${s}`, title: STATUSES.find((x) => x.id === s)?.name || s });
  const prIcon = (p) => p === "urgent" ? h("span", { class: "pr urgent", title: "Urgent" }, "!")
    : p === "none" ? h("span", { class: "pr none", title: "No priority" }, "···")
    : h("span", { class: `pr ${p}`, title: p }, h("i"), h("i"), h("i"));
  const labelEl = (l) => h("span", { class: "ln-label" }, h("i", { style: `background:${labelColor(l)}` }), l);
  const avatar = (p) => p ? h("span", { class: "ln-av", style: `background:${avColor(p)}`, title: p }, p.slice(0, 2).toUpperCase()) : null;
  const dueEl = (d, st) => {
    if (!d) return null;
    const dt = new Date(d), late = dt < today && !["done", "canceled"].includes(st);
    return h("span", { class: `ln-due${late ? " late" : ""}` }, dt.toLocaleDateString(undefined, { month: "short", day: "numeric" }));
  };

  // ---------------------------------------------------------------- sidebar, progress, notes
  const nav = document.querySelector(".ln-nav");
  const filter = { label: null, milestone: null };
  const navItem = (text, key, val, count) => {
    const a = h("a", { class: filter[key] === val ? "on" : "" }, text, h("span", { class: "ct" }, String(count)));
    a.addEventListener("click", () => { filter.label = null; filter.milestone = null; if (key) filter[key] = val; renderNav(); render(); });
    return a;
  };
  function renderNav() {
    nav.innerHTML = "";
    nav.append(navItem("All issues", null, null, issues.length));
    const ms = [...new Set(issues.map((i) => i.milestone).filter(Boolean))];
    if (ms.length) { nav.append(h("div", { class: "sec" }, "Milestones")); ms.forEach((m) => nav.append(navItem(m, "milestone", m, issues.filter((i) => i.milestone === m).length))); }
    const ls = [...new Set(issues.flatMap((i) => i.labels))];
    if (ls.length) { nav.append(h("div", { class: "sec" }, "Labels")); ls.forEach((l) => nav.append(navItem(l, "label", l, issues.filter((i) => i.labels.includes(l)).length))); }
  }
  const prog = document.querySelector(".ln-progress");
  const done = issues.filter((i) => i.status === "done").length, live = issues.filter((i) => i.status !== "canceled").length;
  const pct = live ? Math.round((done / live) * 100) : 0;
  prog.append(h("span", { class: "ln-ring", style: `background: conic-gradient(var(--ln-accent) 0 ${pct}%, var(--ln-border) ${pct}% 100%)` }), `${done} / ${live} done · ${pct}%`);

  if (D.summary || D.questions?.length) {
    const notes = document.querySelector(".ln-notes");
    notes.hidden = false;
    notes.dataset.fb = "summary";
    if (D.summary) notes.append(h("p", { html: md(D.summary) }));
    (D.questions || []).forEach((q, i) => notes.append(h("p", { class: "q", "data-fb": `question/q${i + 1}` }, h("b", {}, `Q${i + 1}. `), h("span", { html: md(q) }))));
  }

  // ---------------------------------------------------------------- views
  let view = "list", openId = null;
  const content = document.querySelector(".ln-content");
  const visible = () => issues.filter((i) => (!filter.label || i.labels.includes(filter.label)) && (!filter.milestone || i.milestone === filter.milestone));
  const sortIssues = (list) => list.sort((a, b) => (PR_ORDER[a.priority] ?? 4) - (PR_ORDER[b.priority] ?? 4));

  function rowEl(it, child) {
    const subs = children(it.id);
    const row = h("div", { class: `ln-row${child ? " child" : ""}${openId === it.id ? " sel" : ""}`, "data-fb": `issue/${it.id}` },
      prIcon(it.priority), h("span", { class: "ln-id" }, it.id), stIcon(it.status),
      h("span", { class: "ln-title" },
        !child && it.parent && byId.has(it.parent) ? h("span", { class: "par" }, `${byId.get(it.parent).title} ›`) : null,
        it.title,
        subs.length ? h("span", { class: "subs" }, `${subs.filter((s) => s.status === "done").length}/${subs.length}`) : null),
      h("span", { class: "ln-right" },
        isBlocked(it) ? h("span", { class: "ln-blocked", title: `Blocked by ${it.blockedBy.join(", ")}` }, "⛔ blocked") : null,
        it.labels.map(labelEl), dueEl(it.due, it.status),
        it.estimate != null ? h("span", { class: "ln-est" }, String(it.estimate)) : null, avatar(it.assignee)));
    row.addEventListener("click", () => openIssue(it.id));
    return row;
  }

  function renderList() {
    const list = visible();
    STATUSES.forEach((st) => {
      const inGroup = sortIssues(list.filter((i) => i.status === st.id));
      if (!inGroup.length) return;
      content.append(h("div", { class: "ln-group-h", "data-fb": `group/${st.id}` }, stIcon(st.id), st.name, h("span", { class: "n" }, String(inGroup.length))));
      // Children follow their parent when both are in the same group.
      const shown = new Set();
      inGroup.forEach((it) => {
        if (shown.has(it.id) || (it.parent && inGroup.some((p) => p.id === it.parent))) return;
        content.append(rowEl(it, false)); shown.add(it.id);
        inGroup.filter((c) => c.parent === it.id).forEach((c) => { content.append(rowEl(c, true)); shown.add(c.id); });
      });
      inGroup.filter((it) => !shown.has(it.id)).forEach((it) => content.append(rowEl(it, true)));
    });
  }
  function renderBoard() {
    const board = h("div", { class: "ln-board" });
    const list = visible();
    STATUSES.forEach((st) => {
      const col = sortIssues(list.filter((i) => i.status === st.id));
      if (!col.length && ["canceled", "review"].includes(st.id)) return;
      board.append(h("div", { class: "ln-col", "data-fb": `group/${st.id}` },
        h("div", { class: "ln-col-h" }, stIcon(st.id), st.name, h("span", { class: "n" }, String(col.length))),
        col.map((it) => {
          const card = h("div", { class: "ln-card", "data-fb": `issue/${it.id}` },
            h("div", { class: "top" }, h("span", { class: "ln-id" }, it.id), avatar(it.assignee)),
            h("div", { class: "t" }, it.title),
            h("div", { class: "meta" }, prIcon(it.priority), isBlocked(it) ? h("span", { class: "ln-blocked" }, "⛔") : null,
              it.labels.map(labelEl), dueEl(it.due, it.status), it.estimate != null ? h("span", { class: "ln-est" }, String(it.estimate)) : null));
          card.addEventListener("click", () => openIssue(it.id));
          return card;
        })));
    });
    content.append(board);
  }
  function render() {
    content.innerHTML = "";
    (view === "list" ? renderList : renderBoard)();
  }

  // ---------------------------------------------------------------- detail
  const detail = document.querySelector(".ln-detail");
  function relLink(id) {
    const r = byId.get(id);
    const a = h("a", {}, r ? stIcon(r.status) : null, h("span", { class: "ln-id" }, id), r ? r.title : "(not in this list)");
    if (r) a.addEventListener("click", () => openIssue(id));
    return a;
  }
  function openIssue(id) {
    const it = byId.get(id);
    openId = id;
    detail.hidden = false;
    detail.innerHTML = "";
    detail.dataset.fb = `issue/${id}/detail`;
    const close = h("button", { class: "x", type: "button", "aria-label": "Close" }, "✕");
    close.onclick = () => { detail.hidden = true; openId = null; render(); };
    const blocks = issues.filter((x) => x.blockedBy.includes(id));
    const desc = h("div", { class: "desc", "data-fb": `issue/${id}/description` });
    String(it.description || "").split(/\n{2,}/).filter(Boolean).forEach((p) => {
      const lines = p.split("\n");
      if (lines.every((l) => /^\s*[-*] /.test(l))) desc.append(h("ul", {}, lines.map((l) => h("li", { html: md(l.replace(/^\s*[-*] /, "")) }))));
      else desc.append(h("p", { html: md(p) }));
    });
    detail.append(close, h("span", { class: "ln-id" }, id), h("h2", {}, it.title), desc,
      h("dl", {},
        h("dt", {}, "Status"), h("dd", {}, stIcon(it.status), STATUSES.find((s) => s.id === it.status)?.name || it.status),
        h("dt", {}, "Priority"), h("dd", {}, prIcon(it.priority), it.priority),
        it.assignee ? [h("dt", {}, "Assignee"), h("dd", {}, avatar(it.assignee), it.assignee)] : null,
        it.estimate != null ? [h("dt", {}, "Estimate"), h("dd", {}, String(it.estimate))] : null,
        it.due ? [h("dt", {}, "Due"), h("dd", {}, dueEl(it.due, it.status))] : null,
        it.milestone ? [h("dt", {}, "Milestone"), h("dd", {}, it.milestone)] : null,
        it.labels.length ? [h("dt", {}, "Labels"), h("dd", {}, it.labels.map(labelEl))] : null),
      h("div", { class: "rel" },
        it.parent ? [h("h4", {}, "Parent"), relLink(it.parent)] : null,
        children(id).length ? [h("h4", {}, "Sub-issues"), children(id).map((c) => relLink(c.id))] : null,
        it.blockedBy.length ? [h("h4", {}, "Blocked by"), it.blockedBy.map(relLink)] : null,
        blocks.length ? [h("h4", {}, "Blocks"), blocks.map((b) => relLink(b.id))] : null));
    render();
  }

  document.querySelectorAll(".ln-views button").forEach((b) => b.addEventListener("click", () => {
    view = b.dataset.view;
    document.querySelectorAll(".ln-views button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    render();
  }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !detail.hidden) { detail.hidden = true; openId = null; render(); } });
  void slug;
  renderNav();
  render();
})();
