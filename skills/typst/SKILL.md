---
name: typst
description: >-
  Write correct Typst code and pick the right packages: the language rules that trip people up (markup vs. code mode, set/show rules, context, units, escaping), which package to use for each job (fletcher diagrams, cetz drawings, cetz-plot plots, tables, sub-figures, code blocks, pseudocode, units, slides, and a field's own notation such as circuit schematics, logic gates or skeletal formulas) or when the built-ins are enough, pinning versions, and compiling and checking the output. Also how to draw figures in Typst and export them to PDF, SVG or PNG for a LaTeX paper, a slide deck or the web. Use whenever Typst code is written, fixed or reviewed, a Typst error or odd layout is to be explained, a package is to be chosen, or a figure, diagram or plot is to be drawn, especially together with the figures skill. Trigger e.g. "Typstで書いて", "Typstのエラー", "このtypstおかしい", "どのパッケージ使えばいい？", "図を描いて", "アーキテクチャ図", "概要図", "パイプラインの図", "Typstで図", "回路図", "論理回路", "構造式", "fletcherで", "cetzで", "プロットをTypstで", "/typst".
---

# typst

How to write Typst that compiles, looks right and stays maintainable, and which packages to reach for. For figures, what the figure should say and how it should look comes from the `figures` skill; read it first when it is available. Two of its rules shape every drawing: all text in the image is English, and the image holds no title, caption, explanatory note or highlighted number, only names, axis labels, legends and data. Slides around the figures are `make-research-slides`. Templates are in `references/templates.md`.

## Language

**Modes.** A file starts in markup. `#` switches to code for one expression (`#let`, `#set`, `#f(x)`); inside `{ ... }` and function arguments you are already in code, so no `#`. `[ ... ]` is content (markup) inside code. Math is `$ ... $`; `$x$` inline, `$ x $` (spaces inside) as a block.

**Set and show rules.** `set` changes defaults for the rest of the enclosing scope (the file, a `{}` block, a `[]` block); put document-wide ones at the top. `show sel: it => ...` restyles matching elements; `show: f` passes the whole rest of the document to `f`, which is how templates are applied (`#show: web-fig`). To style one thing, wrap it in a block with its own `set`, not a global rule.

**Context.** Anything that depends on where it lands in the document (`counter(...).get()`, `here()`, `measure(...)`, `state(...).get()`, the current text size) must be inside `context { ... }`, and its result is content, not a value usable outside.

**Values.** Lengths need units (`12pt`, `1cm`, `0.5em`); `%` is relative to the parent, `fr` divides leftover space: `grid`/`table` tracks, `h(1fr)`, `v(1fr)`. Colors with `rgb("#C6613F")`, `.lighten(85%)`, `.darken(20%)`. Arrays `(a, b)`, a one-element array needs the comma `(a,)`; dictionaries `(key: value)`.

**Gotchas.**
- `[+ text]`, `[- text]`, `[1. text]` at the start of content are list markup. Write `[\+ text]` or rephrase.
- `#`, `$`, `@`, `<`, `*`, `_` in text are markup. Escape them: `vllm\#56492`, `\$5`.
- Dictionary keys must be strings; `(1: ...)` is an error.
- `str(62.0)` is `"62"`: a whole float loses its decimals, so a column of values shows uneven digits. Format to a fixed precision: `str(calc.round(v, digits: 1)) + if calc.fract(v) == 0 { ".0" } else { "" }`.
- `context` is a keyword: a color or variable cannot be named `context`.
- A package import can shadow built-ins (`import cetz.draw: *` shadows `circle`, `rect`, `line`). Reach the built-in with `std.circle(...)`.
- Math uses a math font (New Computer Modern Math by default). Keep math to symbols that need it ($c_t$); write words as text.
- A missing font falls back with only a warning. Check `typst fonts` for the font you set; list a fallback for Japanese: `font: ("Inter", "Hiragino Kaku Gothic ProN")`.
- Hyphenation splits words in narrow table cells: `set text(hyphenate: false)`.
- Paths in `image()`, `read()`, `csv()` are relative to the file; files outside the project root need `--root`.

## Packages

Built-ins first: Typst's own `table`, `grid`, `figure`, `bibliography`, `outline`, `raw` and math cover most documents. Add a package only for what they cannot do.

| Job | Use | Notes |
|---|---|---|
| Boxes and arrows: architectures, pipelines, data flow, state machines | fletcher | |
| Anything placed by coordinates: timelines, memory/buffer layouts, token strips, before/after comparisons, teasers, dumbbell charts | cetz | |
| Data on axes: scatter, line, trade-off plots | cetz-plot | Needs the exact cetz version it imports |
| Thousands of points, images, heatmaps of real data | matplotlib to PDF (see the figures skill's `references/specs.md`), placed with `image()` | |
| Tables | built-in `table` | tablex is obsolete: the built-in table has merged cells, per-cell strokes and headers |
| Numbers aligned on the decimal point, ± uncertainties, units | zero | |
| Sub-figures (a), (b) with their own labels | subpar | |
| Code listings with line numbers and highlights | codly (+ codly-languages) | Plain `raw` is fine for short snippets |
| Pseudocode | lovelace | |
| Glossary / acronyms | glossarium | |
| Slide decks | plain pages (make-research-slides template) | touying only when the deck needs overlays or a theme system |

### Field notations

When a figure uses a field's standard notation, draw it with the package built for that notation, not with fletcher boxes or cetz rectangles. A hand-drawn version gets the conventions wrong, such as gate shapes, resistor symbols or bond angles, and readers from that field notice at once. Keep fletcher and cetz for diagrams that have no standard notation.

| Notation | Use |
|---|---|
| Electronic circuit schematics: resistors, sources, transistors, op-amps | zap |
| Digital logic and datapaths: gates, multiplexers, ALUs, registers, wires | circuiteria |
| Quantum circuits | quill |
| Skeletal formulas | alchemist |
| Chemical formulas and reactions in running text | typsium |
| Digital timing diagrams (WaveDrom syntax) | digidraw |
| Register, packet-header and memory-map bit fields | bytefield |
| Finite automata | finite |
| Sequence diagrams | chronos |
| Inference-rule trees | curryst |

For a notation not listed here, search the package index before drawing by hand:

```sh
curl -s https://packages.typst.org/preview/index.json | python3 -c "import json,sys; [print(n, '::', d) for n, d in sorted({p['name']: p.get('description', '') for p in json.load(sys.stdin)}.items()) if sys.argv[1].lower() in (n + ' ' + d).lower()]" karnaugh
```

Fall back to cetz only when no package fits. Then copy the notation from a reference figure in that field, not from memory.

These packages draw in their own default style: black strokes and their own font. Set the theme's font and ink color around them, and pass `stroke` and `fill` where the package takes them, so they sit beside the other figures. Pin and check them like any other package.

**Pin exact versions** (`@preview/fletcher:0.6.0`), never leave them to resolve. Look up the newest before starting, check its minimum compiler against `typst --version`, and for cetz-plot read which cetz it imports:

```sh
curl -s https://packages.typst.org/preview/index.json | python3 -c "import json,sys; d=json.load(sys.stdin); [print(n, *max(((p['version'], p.get('compiler')) for p in d if p['name']==n), key=lambda t: tuple(map(int, t[0].split('.'))))) for n in sys.argv[1:]]" cetz fletcher cetz-plot
curl -s https://packages.typst.org/preview/cetz-plot-0.1.4.tar.gz | tar -xzO | grep -o '@preview/cetz:[0-9.]*' | sort -u
```

A major or 0.x minor bump can change APIs; when upgrading a pinned version, recompile everything that imports it and look at the output.

## Compile and check

```sh
typst compile doc.typ 'doc-{p}.png' --ppi 100   # {p}: one PNG per page; an extra page means overflow
typst watch doc.typ                            # recompile on save while iterating
```

Open the PNG and check it, every iteration: clipped text, text wrapped inside boxes, labels on top of lines or borders, edges crossing nodes, content touching the page edge. Most layout bugs only show up in the render, not as errors. Read warnings too: a font fallback is only a warning, and functions that take `..args` (such as `plot.plot`) ignore a misspelled argument silently.

Export: `typst compile doc.typ doc.pdf` (fonts embedded), `--format svg` for the web, PNG with `--ppi` for raster.

## Figures

1. **One file per figure** (`fig-<name>.typ`), importing a shared `theme.typ` (palette, fonts, page setup). Change the look there, never per figure.
2. **Page = final slot.** The figure's page size is exactly the size it will occupy: `\linewidth` of the paper, the slide's figure slot below the title and lead line (12.33 × 4.9 in), or the web page's content column (in CSS px, 1 px = 0.75 pt). Then it is placed at 100% and font sizes are what they say.
3. **Compile and look** as above.
4. **Export:** LaTeX: PDF, `\includegraphics[width=\linewidth]{fig-x.pdf}`. Typst decks: `image("fig-x.pdf")` (make-research-slides). Web: SVG, plus PNG at `--ppi 192` (2×) for raster. PowerPoint/Keynote: SVG or PNG at 200+ ppi.
5. Keep the numbers in the figure source traceable: a comment naming where each number came from (paper table, PR description, run id), or read them with `csv()`/`json()` from the logged results.

Grids of cells (pipeline diagrams, schedules, small heatmaps) need no package: the built-in `grid` with filled `box`es is enough.

### fletcher

- Grid coordinates `(col, row)`, rows grow downward. Fractional coordinates work (`(1, -0.7)` for a group caption).
- Give every node `name: <label>` and connect by name: `edge(<a>, <b>, "-|>")`.
- **Fix node width and height** for a uniform look, but text that does not fit wraps silently (bold text is wider). Size the boxes to the longest name, or leave `width` unset and pad with `inset: 16pt`. `inset` must be a single length; a dictionary like `(x: 18pt)` errors.
- Groups: `node(enclose: (<first>, <last>), stroke: (dash: "dashed"), inset: 12pt)`, with the group's name as a separate node above it. Do not put the name inside the enclose node: it lands in the middle, over the members.
- Orthogonal routing and buses: give the edge intermediate vertices, `edge(<exec>, (2.5, 2), (2.5, 0), <w0>, "-|>")`, then `edge((2.5, 1), <w1>, "-|>")` branches off it.
- Edge labels collide with group borders and boxes on short edges. Lengthen the spacing, or drop the label and say it in the group caption.
- Loops: two `bend:` edges with opposite signs (one above, one below) between the same nodes, with the important one in the focus color and solid, the default one dashed and muted.

### cetz

- `cetz.canvas(length: 1cm, { import cetz.draw: * ... })`. Plan coordinates in cm against the page size: an over-wide canvas is not scaled down, it is centered and clipped on both sides. To measure a canvas, compile it once on `set page(width: auto, height: auto)` and read the page size.
- Write small local functions (`step(i, y, ...)`, `row(...)`, `strip(...)`) for repeated shapes and call them with data. The figure then reads like its content.
- `import cetz.draw: *` shadows Typst's `circle`, `rect`, `line`. Inside the canvas, use `std.circle(...)` for inline content.
- Put text with `content(pos, anchor: "west", ...)`. Anchors (`"west"`, `"south-west"`, `"north"`) are how labels avoid shapes.

### cetz-plot

- Import the same cetz version that cetz-plot imports (cetz-plot 0.1.4 → cetz 0.5.2). A different canvas version breaks or misplaces things.
- `plot.plot` has no `style:` argument and ignores it silently. Style axes with `cetz.draw.set-style(axes: (stroke: ..., tick: ..., grid: ..., x: (mark: (end: none)), y: (mark: (end: none))))` before `plot.plot`.
- `shared-zero` is an axes style key, not a `plot.plot` argument: put `shared-zero: false` in `set-style(axes: (...))`, or the origin shows a single math-font "0" instead of both 0 ticks.
- The axes extend past the data range by default; add `padding: 0, overshoot: 0` to the `axes` style to end them at the data.
- Tick labels can extend past the canvas on the left; leave margin in the page or panel for them.
- Tick labels are math by default (Computer Modern among sans text). Pass `x-format: v => text(size: 15pt)[#v]`, and the same for `y-format`.
- `axis-style: "left"` draws the x-label at the arrow tip. Set `x-label: none, y-label: none`, put the y quantity in the panel subtitle ("Accuracy (%) · BrowseComp-Plus") and the x quantity below the axis with `plot.annotate` and a `content(..., anchor: "north")`.
- Marks drawn inside `plot.annotate` live in data coordinates and get stretched. Do not draw arrowheads there; show before → after as a hollow point → filled point joined by a line, and say so in a legend.
- Direct labels via `plot.annotate({ content((x, y), anchor: ..., text(fill: c)[Name]) })`. `west`/`east` anchors drift horizontally inside annotate; `south`/`north` are reliable. Render and check that labels do not cover their points.
