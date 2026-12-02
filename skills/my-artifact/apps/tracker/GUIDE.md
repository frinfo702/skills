# tracker — plans and task breakdowns (Linear style)

Content is **JSON**: issues grouped by status in a List view (and a Board
view), with priority, estimates, labels, due dates, sub-issues and blockers.
Clicking an issue opens its detail panel. See `example.json`.

Look: `gallery/tracker.png`.

```json
{
  "title": "修論スケジュール",
  "project": "修士論文",
  "today": "2026-11-30",
  "summary": "**LAB-4 が遅れると全体がずれる**ので今週はそこに集中。",
  "questions": ["英文校正は外注しますか？"],
  "issues": [
    {"id": "LAB-2", "title": "提案手法の章を書く", "status": "progress", "priority": "high",
     "estimate": 5, "due": "2026-12-12", "milestone": "初稿", "labels": ["執筆"], "assignee": "ken",
     "description": "図 3 の構成を先に決める。\n\n- 3.1 問題設定\n- 3.2 手法"},
    {"id": "LAB-3", "title": "3.2 の図を描き直す", "status": "todo", "parent": "LAB-2"},
    {"id": "LAB-5", "title": "実験結果の章を書く", "status": "todo", "blockedBy": ["LAB-4"]}
  ]
}
```

- `status`: `backlog`, `todo`, `progress`, `review`, `done`, `canceled`
  (common aliases like "in progress" or "closed" are accepted). Override the
  set with `"statuses": [{"id": "...", "name": "..."}]` in display order.
- `priority`: `urgent`, `high`, `medium`, `low`, `none`.
- `parent` nests a sub-issue under its parent (with a done/total count);
  `blockedBy` marks an issue "blocked" while any blocker is not done.
- `today` makes overdue dates turn red deterministically; omit it to use the
  real date.
- The sidebar filters by milestone and label; the header shows done/total.

## Feedback ids

`issue/<id>`, `issue/<id>/description`, `group/<status>`, `question/q<n>`.
