# doc — reading page (benji.org style)

Content is an **HTML fragment** (no `<html>`, `<head>` or `<style>`). The app
adds the left table of contents, line numbers, margin notes and feedback ids.
See `example.html` (a design note) and `example-math.html` (math, SVG
figures, tables).

Look: `gallery/doc.png`, `gallery/doc-math.png`, `gallery/doc-math-figure.png`.

## Building blocks

| Write | You get |
|---|---|
| `<h1>` | Page title (also the tab title). One per page. |
| `<p class="meta">` | Grey line under the title: kind · date · status. |
| `<div class="tldr"><p>…</p></div>` | Boxed summary under the title. |
| `<p class="lead">` | Muted opening paragraph: the situation in one or two sentences. |
| `<h2>` / `<h3>` | Sections; h2 gets the hairline rule and goes into the TOC. |
| `<p data-note="ここが一番効く">` | Handwritten margin note with a bracket (shown in the right rail on wide screens). |
| `<pre><code class="lang-sh">` | Code block with line numbers and copy. `lang-sh` adds light shell colouring. |
| `<figure>` + `<figcaption>` | Grey card for a diagram drawn as inline SVG. Theme-aware classes: `box`, `edge`, `muted`, `hl` (accent fill, the thing chosen), `alt` (green fill), `bad` (red stroke), `dash`, `thick`; for text: `title`, `sans`, `small`, `hl`, `bad`. |
| `<pre class="mermaid">` inside `<figure class="bare">` | Mermaid diagram (rendered natively in Claude artifacts, loaded from CDN elsewhere). |
| `$…$`, `$$…$$` | Math (MathJax SVG, loaded only when used). |
| `<div class="options">` of `<div class="option [recommended]">` | Side-by-side options: `<h4>` name, `<p>` one line, `<ul>` with `li.pro` / `li.con`. |
| `<table>` | Table; `class="pick"` on a row marks it with an arrow. `<span class="chip good|warn|bad">` for states. |
| `<aside>` / `<aside class="warn|bad|good">` | Callout. |
| `<dl class="kv">` | Key/value facts (dataset size, hyper-parameters…). |
| `<details><summary>` | Collapsible block. |
| `<abbr title="…">` or `<span class="term" title="…">` | Hover definition for a term. |
| `<div class="questions"><ol><li>…` | Dashed "Open questions" box. |

## Rendering notes

- Inline SVG inside `<figure>` follows the light/dark theme when it uses the
  classes above instead of fixed colours.
- Don't style part of an SVG text line with a bold or coloured `<tspan>`.
  Mixed fonts and weights inside a CJK line overlap. Use a separate `<text>`
  element, or colour the whole line.
- Inline math inside `<figcaption>` breaks onto its own line. Use plain text
  there.

## Feedback ids

Every top-level block gets `data-fb="<section-id>/<kind>-<n>"`, e.g.
`前提/p-2` is the 2nd paragraph under 「前提」, `選択肢/table-1/row-3` a table
row, `option/mlflow-を自前運用` an option card, `questions/q1` a question.
Section ids come from the h2 text (or the `id` you give it). Set your own
`data-fb` on anything you want a stable name for.
