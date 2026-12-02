# diff — review view (GitHub "Files changed" style)

Content is **JSON**. Code mode shows unified/split diffs with word-level
highlights and inline review comments; prose mode shows paragraph edits
(添削) with the reason for each change. See `example.json` and
`example-prose.json`.

Look: `gallery/diff.png` (code), `gallery/diff-prose.png` (prose).

## Code

```json
{
  "title": "train.py のレビュー",
  "subtitle": "base: main · 2 files",
  "state": "Review",
  "summary": "勾配のリセット漏れが一番重要です。",
  "points": ["`opt.zero_grad()` がなかった"],
  "questions": ["`num_workers=4` で問題ないですか？"],
  "files": [
    {"path": "src/train.py", "before": "<old file text>", "after": "<new file text>",
     "comments": [
       {"line": 9, "severity": "important", "body": "これがないと勾配が累積します。"},
       {"line": 6, "side": "new", "severity": "nit", "body": "config にも追記が必要です。\n```suggestion\nwd: 0.01\n```"}
     ]}
  ]
}
```

- Either give `before` / `after` per file (the app diffs them and keeps 3 lines
  of context, with expandable gaps), or give a top-level `"patch"` with
  `git diff` output and, optionally, a `files` array in the same order to attach
  `comments`.
- `line` is a line number in the new file; use `"side": "old"` for a deleted line.
- `severity`: `important` (a bug), `nit`, `question`, `praise`, `note`.
  Important comments colour the file's dot in the tree.
- `body` supports `**bold**`, `` `code` ``, links, and fenced blocks;
  a ```` ```suggestion ```` block is shown as a proposed replacement.

## Prose (添削)

```json
{
  "title": "序論の添削", "mode": "prose", "state": "Draft",
  "summary": "主張を 1 文目に移し、受動態を 2 か所減らしました。",
  "files": [
    {"title": "1. Introduction",
     "before": "<old text, paragraphs separated by blank lines>",
     "after": "<new text>",
     "comments": [{"para": 1, "severity": "note", "body": "結論を先頭に移しました。"}]}
  ]
}
```

Or give `"paragraphs": [{"before": "…", "after": "…", "comment": "why"}]` to
control the pairing yourself. Small edits show as inline insertions/deletions;
rewritten paragraphs show the old one struck through followed by the new one.
"Result only" hides deletions so the user can read the new text cleanly.

## Feedback ids

`file/<slug of path>`, lines `file/<slug>/L<n>` (new) or `/old<n>`,
paragraphs `file/<slug>/p<n>`, comments `comment/<file>/L<n>`,
`summary/point-<n>`, `question/q<n>`.
