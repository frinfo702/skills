# runs — experiment workspace (W&B style)

Content is **JSON**. Runs list on the left (eye toggles, colour, groups),
chart panels in collapsible sections, a smoothing slider, an x-axis selector,
and a Runs table tab with config diff and best-value highlighting.
See `example.json`.

Look: `gallery/runs.png` (workspace), `gallery/runs-table.png` (Runs table).

```json
{
  "title": "SSL augmentation ablation",
  "project": "lab / ssl-ablation",
  "goals": {"val/acc": "max", "val/loss": "min"},
  "smoothing": 0.6,
  "report": {
    "title": "What these runs say",
    "summary": "`aug=strong` は lr=3e-4 で **+2.1pt**。",
    "findings": ["lr=1e-3 では 1500 step 付近から過学習", "wd の差はノイズの範囲"]
  },
  "questions": ["次は seed を 3 本ずつ回しますか？"],
  "runs": [
    {
      "id": "strong-3e-4", "name": "strong-lr3e-4", "group": "lr=3e-4",
      "state": "finished", "color": "#5BC5DB", "visible": true, "notes": "hover text",
      "config": {"lr": 3e-4, "aug": "strong"},
      "summary": {"val/acc": 0.831, "val/loss": 0.62},
      "history": {"step": [0, 50, 100], "train/loss": [2.3, 1.9, 1.6], "val/acc": [0.1, 0.4, 0.55]}
    }
  ],
  "sections": [
    {"name": "val", "panels": [
      {"metric": "val/acc", "flag": true, "note": "ここを見る"},
      {"metrics": ["train/loss", "val/loss"], "title": "loss"},
      {"type": "bar", "metric": "val/acc", "title": "final val/acc"}
    ]},
    {"name": "train", "collapsed": true, "panels": [{"metric": "train/loss", "log": true, "y": [0.1, 3]}]}
  ]
}
```

- `history` holds aligned arrays; `step` is the default x. Other x keys it
  recognises: `epoch`, `global_step`, `_runtime`, `time`, `tokens`, `samples`.
  Use `null` for missing points.
- Without `sections`, panels are generated per metric and grouped by the
  prefix before `/` (`train/…`, `val/…`), like W&B.
- `state`: `finished` | `running` | `crashed` | `failed`. Colours default to
  W&B's palette. `goals` marks the best value per summary column.
- `flag: true` outlines the panel you want the user to look at first.
- Downsample long histories to a few hundred points; the page should stay
  under ~1 MB of data.

Reading data:
- from W&B: `api.run(path).history(samples=500)`, `run.config`, `run.summary`
- from local logs: read the CSV/JSONL and write the arrays

## Feedback ids

`run/<id>` (runs list), `panel/<slug of title>`, `section/<name>`,
`table/<run id>`, `report/summary`, `report/finding-<n>`, `question/q<n>`.
