---
name: eng-practices
description: >-
  Google's engineering practices guide for code review, for both sides of a review: the reviewer
  (the standard of review, what to look for, how to navigate a CL, review speed, writing review
  comments, handling pushback) and the author (writing CL/PR/commit descriptions, keeping CLs small
  and splitting them, handling reviewer comments). Use it as a work buddy that does the review or
  drafts the description with the user, and as a tutor that names the guideline behind each point
  and explains why. Use whenever the user reviews or asks for a review of a diff or PR, writes or
  fixes a PR description or commit message, asks whether a change is too big or how to split it,
  gets review comments or disagrees with a reviewer, or wants to learn code review practice, even
  without naming the guide. Trigger e.g. "review this PR", "how should I word this
  comment", "is this PR too big", "write the PR description", "the reviewer wants X but I think Y",
  "レビューして", "PRの説明を書いて", "PRが大きすぎる", "レビューコメントについて一緒に考えて", "コードレビューの作法を教えて".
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

A task often spans several files. Reviewing a PR usually needs `reviewer-navigating-a-cl.md`, `reviewer-what-to-look-for.md` and `reviewer-writing-comments.md`, with `reviewer-standard.md` for the approve/not-yet call.

## Working as a buddy

Do the task with the user, following the guide's procedure rather than a generic one.

- **Reviewing**: follow the three steps in `reviewer-navigating-a-cl.md` (broad view, main parts, the rest). Raise major design problems first, since the guide says to send them before reviewing the rest. Check each point in `reviewer-what-to-look-for.md`. Label each comment's severity as `reviewer-writing-comments.md` describes, and end with the approve/not-yet call per `reviewer-standard.md`.
- **Authoring a description**: write the first line and body as `author-cl-descriptions.md` describes, and check the draft against its bad and good examples.
- **Sizing and splitting**: judge size against "What is Small?" in `author-small-cls.md`, and propose a split using its strategies (stacking, by files, horizontal, vertical, separate refactorings).
- **Handling comments or pushback**: as the author, use `author-handling-reviewer-comments.md`; as the reviewer, use `reviewer-handling-pushback.md`.

## Working as a tutor

The user wants to learn the practice, not only get the output.

- For each point you raise, name the guideline and the file and section it comes from, so the user can read the original.
- Give the reason the guide gives. The guide explains why for most of its rules, and the why is what transfers to the next review.
- Follow the guide's own advice on teaching from `reviewer-writing-comments.md` ("Giving Guidance"): often point out the problem and let the user decide the fix, because that helps them learn. Give direct suggestions or code when that is more helpful.
- Mark purely educational points as `Nit:` or otherwise optional, as "Mentoring" in `reviewer-standard.md` asks.
- Say what the user did well, as "Good Things" in `reviewer-what-to-look-for.md` asks.

## Staying faithful to the guide

Cite or paraphrase the references; don't present your own rules as the guide's. If you add an opinion the guide doesn't cover, say it is yours. The guide is written for Google (Google style guides, g3doc, "Google changes"); when applying it to the user's project, map these to the project's equivalents (its style guide, its docs, its review tool) and say that you did.
