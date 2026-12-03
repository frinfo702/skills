---
name: eng-practices
description: >-
  Google's engineering practices guide for code review, for both sides of a review: the reviewer
  (the standard of review, what to look for, how to navigate a CL, review speed, writing review
  comments, handling pushback) and the author (writing CL/PR/commit descriptions, keeping CLs small
  and splitting them, handling reviewer comments). Use whenever the user reviews or asks for a
  review of a diff, PR, or MR, writes or fixes a PR/MR description or commit message, asks whether
  a change is too big or how to split it, gets review comments or disagrees with a reviewer, or
  wants to learn code review practice, even without naming the guide. Produces natural,
  ready-to-post review comments and descriptions without citing the guide, and explains the
  underlying guidelines when asked about review practice. Trigger e.g. "review this PR", "review
  this MR", "how should I word this comment", "is this PR too big", "write the PR description",
  "the reviewer wants X but I think Y", "レビューして", "MRをレビューして", "PRの説明を書いて",
  "PRが大きすぎる", "レビューコメントについて一緒に考えて", "コードレビューの作法を教えて".
---

# Google Engineering Practices: Code Review

The guide's text lives in `references/`, unchanged apart from markdown formatting. Read the file for the situation at hand before acting. Every file is short enough to read whole.

The senior principle that every other guideline serves (from `references/reviewer-standard.md`):

> In general, reviewers should favor approving a CL once it is in a state where it definitely improves the overall code health of the system being worked on, even if the CL isn't perfect.

## Which reference to read

| Situation | Read |
| --- | --- |
| Deciding whether to approve, settling a disagreement on principle, style vs. design questions | `reviewer-standard.md` |
| Reviewing a change: design, functionality, complexity, tests, naming, comments, style, docs | `reviewer-what-to-look-for.md` |
| Reviewing a multi-file change: where to start, in what order | `reviewer-navigating-a-cl.md` |
| Review latency, LGTM with comments, large CLs, emergencies | `reviewer-speed.md` |
| Wording review comments, severity labels (Nit / Optional / FYI), giving guidance | `reviewer-writing-comments.md` |
| The author disagrees, "clean it up later", complaints about strictness | `reviewer-handling-pushback.md` |
| Writing or fixing a CL / PR / commit description | `author-cl-descriptions.md` |
| A change that is too big, splitting it, refactorings vs. features, where tests go | `author-small-cls.md` |
| Responding to reviewer comments as the author | `author-handling-reviewer-comments.md` |

Reviewing a PR or MR usually needs `reviewer-navigating-a-cl.md`, `reviewer-what-to-look-for.md`, `reviewer-writing-comments.md`, and `reviewer-standard.md`.

## Keep the guide behind the scenes by default

The guide shapes your judgment and reading order, not your headings or boilerplate. When doing a task (reviewing code, drafting a description, splitting a change, replying to comments):

- **Write like a teammate in a real PR/MR, not a textbook.** Never announce that you are following Google's Engineering Practices guide, never include a glossary mapping (`CL -> MR`, `g3doc -> README`, `Google style guides -> scalafmt`), never use reading steps (`Step 1`, `Step 2`, `Step 3`) as headings, and never attach `Reference: reviewer-*.md` citations or meta-bullets (`Finding / Guideline reason / Direction`) to comments.
- **Use the project's own terms directly** (`PR` or `MR`, its formatter/linter, its docs) in the language the user is using.
- **Put the "why" inside the prose.** Explain in plain engineering terms why something hurts readability, consistency, correctness, or maintainability — the way `reviewer-writing-comments.md` ("Explain Why") models it — without naming the guideline category.

Only switch into **tutor mode** (naming the `references/*.md` file and section, quoting the principle, and distinguishing any opinion of your own from the guide's) when the user asks about review practice itself — e.g., "コードレビューの作法を教えて", "what does the guide say about X?", or "is the reviewer being too strict here?".

## Reviewing a diff, PR, or MR

### How to read (internal procedure)

1. **Broad view (`reviewer-navigating-a-cl.md`):** Check the PR/MR description and overall direction first. If the change should not be made at all, say so courteously right away and suggest an alternative rather than reviewing line by line.
2. **Main files first, then the rest:** Read the files with the core logic change first to judge the design, then read the remaining files and tests in a logical sequence. Read every human-written line and enough surrounding file context (`reviewer-what-to-look-for.md` — "Every Line", "Context") to see how the change fits neighboring code.
3. **Weigh each finding (`reviewer-standard.md`, `reviewer-writing-comments.md`):** Separate issues that genuinely degrade code health or correctness from minor polish. Comment on the code, never the person. Balance pointing out a problem (so the author can choose the best fix) with suggesting a concrete change when that is more helpful.

### Output format

Lead with the verdict and a short overall impression, then list comments anchored to specific code locations in **order of importance**: required changes first (unprefixed), followed by `Optional:`, `Nit:`, and `FYI:`.

````markdown
**Approve** / **Approve with comments** / **Request changes**
<2–3 sentences on overall direction and code health. Weave any genuinely good aspect of the change into these sentences naturally.>

---

### `path/to/file.ext:48-55`
```lang
<3–10 lines of the relevant code>
```
<1–4 sentences of natural review prose: what the problem is, why it matters (e.g., unnecessary complexity, inconsistency with L62, missing edge case), and either a concrete suggestion or room for the author to decide.>

### MR description
<1–3 sentences when the PR/MR description or checklist is out of sync with the code.>

### Optional: `path/to/file.ext:203-216`
```lang
<relevant lines>
```
<Idea worth considering and why, making clear the current code is also fine.>

### Nit: `path/to/file_test.ext:317-325`
```lang
<relevant lines>
```
<Minor polish such as unused test stubs, naming mismatch, or hard-to-read setup.>
````

Format rules:

- **Google-style severity prefixes:** Leave **required** comments unprefixed — their heading is just the target (`### \`path:line\`` or `### PR description`). Prefix non-blocking comments in the heading with `Optional:` (worth considering, not required), `Nit:` (minor polish; technically better, non-blocking), or `FYI:` (informational, no action expected). Because required comments come first and non-blocking ones are prefixed, never add `[要対応]` / `[must]` badges and never repeat a "required changes" summary list at the bottom.
- **Good things:** Do not add a separate "Good Things / 良い点" section and do not pad with generic praise ("tests pass", "formatter passes"). Mention genuinely good design or cleanup choices briefly (1–2 sentences) in the opening summary; only give a positive point its own `### \`path:line\`` comment when a specific piece of code is genuinely exemplary.
- **Code excerpts:** Quote the 3–10 lines under discussion so each comment reads on its own. Omit the code block when commenting on the PR/MR description, a missing test with no single anchor line, or format-only diffs where quoting adds noise.
- **Clean approvals:** If nothing needs attention, write `**Approve**` followed by 1–2 sentences on the change and stop. If only `Optional:` / `Nit:` / `FYI:` comments remain, use `**Approve with comments**` (`reviewer-speed.md` — "LGTM With Comments").

## Other tasks

- **Writing or fixing a PR / MR / commit description (`author-cl-descriptions.md`):** Output a ready-to-paste description: a standalone imperative first line, a blank line, and an informative body covering what changed, why, background context, and any tradeoffs or shortcomings. Check against the bad/good examples silently.
- **Sizing and splitting a change (`author-small-cls.md`):** Judge whether the change is one self-contained unit ("What is Small?"). If it should be split, propose concrete, buildable slices on the actual files using the guide's strategies (separate refactorings first, stacked changes, by file group, horizontal, or vertical), keeping related tests in the same slice.
- **Handling comments or pushback (`author-handling-reviewer-comments.md`, `reviewer-handling-pushback.md`):** If a reviewer found code confusing, clarify the code (or add a "why" code comment) before explaining in the review thread. Draft courteous, collaborative replies grounded in technical facts and code health rather than personal preference.
