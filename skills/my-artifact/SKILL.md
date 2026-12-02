---
name: my-artifact
description: >-
  Ready-made HTML front ends for throwaway "scratch paper" pages shared between the user and an agent. Seven app shells, each modelled on a familiar tool: a benji.org-style reading page, a W&B experiment workspace, a Figma design canvas, a FigJam whiteboard, a GitHub diff/review view, a Google Forms decision form and a Linear tracker. Every page carries the same Agentation comment layer, so the user can click any element, leave a note and paste structured feedback back. The agent writes only the content (an HTML fragment or JSON) and a build script turns it into one self-contained page. Works with any agent: Claude Code can publish it as an Artifact, others open the file. Use whenever an answer would be clearer as a page than as terminal text, or the user asks for an artifact, HTML, a page, a diagram, a mock, a comparison view or a report to look at, or says 「artifactで」「HTMLで見せて」「図にして」「ページにまとめて」「比較して見せて」「実験結果を見たい」「モック作って」「タスク分解して」, even if they don't name this skill. Not for finished deliverables meant for other people (slides, posters, final paper figures, production UI).
---

# my-artifact

This skill is only the front end: page templates ("apps"), a build script and a
shared comment layer. It decides how a page looks and behaves, not what it
says. The content is up to you and the user.

The pages are scratch paper that only the user reads. Anything whose output
*is* the deliverable is out of scope: slides, posters, camera-ready figures,
production UI.

## Apps

Look at the screenshots in `gallery/` to see what each app looks like before
choosing.

| App | Modelled on | Typical use | Look |
|---|---|---|---|
| `doc` | benji.org | reading pages: explanations, design notes, reports, notes on a paper | `gallery/doc.png`, `gallery/doc-math.png`, `gallery/doc-math-figure.png` |
| `runs` | Weights & Biases | experiment curves, run comparison, config diff | `gallery/runs.png`, `gallery/runs-table.png` |
| `canvas` | Figma | UI screens, layout variants, wireframes | `gallery/canvas.png` |
| `board` | FigJam | architecture, data flow, brainstorms | `gallery/board.png` |
| `diff` | GitHub "Files changed" | code review, prose edits | `gallery/diff.png`, `gallery/diff-prose.png` |
| `form` | Google Forms | questions for the user to answer | `gallery/form.png` |
| `tracker` | Linear | plans, task breakdowns, progress | `gallery/tracker.png` |

Each app has `apps/<app>/GUIDE.md` (the content format and the components it
renders) and one or more `example.*` files (the content behind the
screenshots).

## Workflow

1. Read `apps/<app>/GUIDE.md` and its `example.*`.
2. Write only the content file, never the page around it:
   - `doc`, `canvas`: an HTML fragment
   - other apps: JSON

   Put it in the session scratchpad if there is one, otherwise in
   `${TMPDIR:-/tmp}/my-artifact/`. Keep the same file across rounds.
3. Build one self-contained page:
   ```sh
   python3 <skill-dir>/scripts/build.py <app> <content-file> -o <out.html>            # plain HTML
   python3 <skill-dir>/scripts/build.py <app> <content-file> -o <out.html> --artifact # fragment for Claude's Artifact tool
   ```
   The build inlines the app's CSS/JS, the shared tokens and the comment layer,
   and validates JSON. Fix any error it prints.
4. Show it: `open <out.html>` (macOS) or `xdg-open`, or publish the
   `--artifact` build with the Artifact tool. Open the plain HTML when the user
   wants to use the comment layer: they can confirm it is there.
5. Take feedback. The user clicks the comment button (bottom right), clicks
   elements, writes notes and presses Copy. The pasted text names each element
   by its `data-fb` id and gives the content file's path:
   ```
   ### 1. paragraph: "再現性のために…"
   **Location:** .doc-shell > #doc > p[data-fb="前提/p-2"]
   **Feedback:** ここをもっと短くして
   ```
   Each guide says how its ids are formed, so you can find the matching item
   in the content file. `board` and `form` also have their own Copy buttons
   that return the edited board or the answers. Edit the content, rebuild,
   show again.

## Template rules

- **Don't restyle the apps per page.** A `runs` page should look like every
  other `runs` page. Page-specific CSS belongs only inside `canvas` frames,
  where it is the design being explored.
- **Stable ids.** Give important items an `id` (JSON) or `data-fb` (HTML), so
  feedback keeps pointing at the same thing across rebuilds.
- **No untrusted raw HTML.** `doc` and `canvas` insert their fragment as-is, scripts included. Escape any text taken from outside (web pages, papers, PR or issue comments) before putting it in a fragment.
- **Check the render.** After building, look at the page or a screenshot of it
  for clipped labels and overlapping text, especially in hand-drawn SVG.

## Maintenance

- Shared files:
  - `kit/base.css`: tokens, light and dark
  - `kit/kit.js`: JS helpers
  - `kit/head.html`: fonts and meta
- The comment layer is Agentation (`kit/feedback.js`): React and `agentation`
  bundled as one IIFE, under the PolyForm Shield license. Rebuild it with
  `cd scripts/feedback-src && npm install && npm run build`.
- To sync notes to an Agentation MCP server instead of copy and paste, add
  `<meta name="agentation-endpoint" content="http://localhost:4747">` to the
  page and run `npx -y agentation-mcp@1.3.2 server`.
- When an app's look changes, rebuild its examples and retake the screenshots
  in `gallery/` (1440×900, light theme).
