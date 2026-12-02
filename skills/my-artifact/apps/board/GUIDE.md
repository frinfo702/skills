# board — whiteboard (FigJam style)

Content is **JSON**: nodes, edges and sections on a dotted canvas. The user
can drag things around, add and edit stickies, and press **Copy board** to send
the edited board back as JSON. See `example.json`.

Look: `gallery/board.png`.

```json
{
  "title": "論文検索 RAG の構成",
  "layout": "LR",
  "sections": [
    {"id": "ingest", "title": "取り込み（夜間バッチ）", "color": "blue"},
    {"id": "concerns", "title": "気になっている点", "color": "yellow"}
  ],
  "nodes": [
    {"id": "parse", "text": "PDF → テキスト", "sub": "GROBID", "section": "ingest"},
    {"id": "vdb", "text": "Vector DB", "kind": "db"},
    {"id": "c1", "kind": "sticky", "color": "pink", "section": "concerns",
     "text": "rerank のレイテンシが 1.2s。許容できる？", "author": "agent"}
  ],
  "edges": [
    {"from": "parse", "to": "vdb", "label": "upsert", "style": "dashed"}
  ]
}
```

- `kind`: `box` (default), `sticky`, `circle`, `db`, `diamond` (decision),
  `text` (free label). `sub` is a smaller second line.
- `color` for stickies and sections: `yellow`, `green`, `blue`, `pink`,
  `orange`, `purple`, `red`, `gray`.
- Edges: `dir` is `->` (default), `<->` or `-`; `style` is `dashed` or `thick`.
- Layout is automatic when nodes have no `x`/`y`: connected nodes flow in
  `layout` direction (`LR` or `TB`), each section in its own band; unconnected
  nodes (brainstorms) become a grid per section. Give `x`, `y` (and `w`, `h`)
  only when you need an exact arrangement, e.g. after the user rearranged it.
- `note` on a node becomes its hover text.

## Feedback ids

`node/<id>`, `section/<id>`, `edge/<from>-<to>` (edge labels). The Copy board
output lists `changes.added`, `changes.edited` and `changes.removed` node ids
along with the full board; save it over your content file before editing.
