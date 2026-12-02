# canvas — design canvas (Figma style)

Content is an **HTML fragment**: an `<h1>` (file name), an optional `<style>`
for the designs, and frames. The app lays frames out on a pannable, zoomable
canvas with a Layers panel and a Design inspector. See `example.html`.

Look: `gallery/canvas.png`.

```html
<h1>論文リーダー 一覧画面</h1>
<style>
  .v-card { border-radius: 14px; padding: 14px; background: #f6f6f8; }
</style>

<section data-name="A: 読みかけ優先">            <!-- a row of frames; name shows in Layers -->
  <div class="frame" data-name="A1 Wireframe" data-device="mobile" data-fidelity="lo"
       data-note="読みかけを最上部に固定。迷い: 検索の位置。">
    <div class="wf-stack"> … </div>
  </div>
  <div class="frame" data-name="A2 Visual" data-device="mobile" data-colors="#3949ab,#eef2ff">
    <div class="v-card" data-name="continue"> … </div>
  </div>
</section>
```

## Frames

- Size: `data-device="mobile|tablet|desktop|card|square"` (390×844, 834×1112,
  1280×800, 480×320, 600×600) or `data-w` / `data-h`; `data-h="auto"` fits content.
- Position: automatic (rows left to right, one row per `<section>` or
  `data-row`). Set `data-x` / `data-y` only when placement itself means something.
- `data-note`: text shown in the inspector for the selected frame.
- `data-colors`: comma-separated swatches shown in the inspector.
- `data-name` on inner elements gives them stable feedback ids.
- Frames have a white background and their own font; style the design with
  the `<style>` block, prefixing selectors with your own classes so nothing
  leaks into the app chrome.

## Fidelity

`data-fidelity="lo"` marks a frame as a wireframe, shown in the inspector.
Wireframe kit classes:
`wf-stack`, `wf-row`, `wf-box`, `wf-img`, `wf-line [short|mid]`, `wf-title`,
`wf-btn [ghost]`, `wf-input`, `wf-avatar`, `wf-tab`, `wf-fill` (spacer),
`wf-note` (red handwritten annotation).

## Feedback ids

`frame/<slug of name>`, its direct children `frame/<slug>/<n>`, and named
elements `frame/<slug>/<data-name>`.
