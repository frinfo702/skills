# form — decision form (Google Forms style)

Content is **JSON**. Use it when the page *is* a set of questions for the
user. They answer, press **Copy answers for the agent**, and paste a markdown
summary back. Drafts survive a reload. See `example.json`.

Look: `gallery/form.png`.

```json
{
  "title": "評価実験の進め方",
  "description": "ablation の結果を見て、次に何を回すかを決めたいです。",
  "questions": [
    {"id": "next-run", "type": "single", "required": true,
     "title": "次に回す実験はどれにしますか？",
     "detail": "GPU は今週あと **40 時間** 使えます。",
     "options": [
       {"id": "seeds", "label": "seed を 3 本ずつ", "detail": "約 18 時間。", "recommended": true},
       {"id": "longer", "label": "学習を 2 倍に延ばす", "detail": "約 36 時間。",
        "preview": "optional code or text shown under the option"}
     ]},
    {"id": "metrics", "type": "multi", "title": "載せる指標", "options": ["val/acc", "val/loss"]},
    {"id": "priority", "type": "rank", "title": "強調したい順", "options": ["精度", "安定性", "コスト"]},
    {"id": "confidence", "type": "scale", "title": "結果をどのくらい信じていますか？", "min": 1, "max": 5, "labels": ["偶然かも", "確信"]},
    {"id": "else", "type": "text", "title": "ほかに気になっていること"}
  ]
}
```

- `type`: `single`, `multi`, `rank`, `scale`, `text`. Options may be plain strings.
- `single`/`multi` get an "Other" field unless `"allowOther": false`, and every
  non-text question gets an optional comment box unless `"comment": false`.
- `recommended: true` adds a 推奨 badge to an option; `detail` is a grey line
  under it; `preview` is a monospace block under it.

The copied answer looks like:

```
## Answers: 評価実験の進め方

- **1. 次に回す実験はどれにしますか？** [next-run]: seed を 3 本ずつ (seeds)
  - comment: 18 時間なら今週中に終わる
```

## Feedback ids

`question/<id>` and `question/<id>/<option id>`.
