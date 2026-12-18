---
name: design
description: >-
  Make anything to Alasdair Monk's (almonk) quality bar: web app UI, landing pages, native macOS/iOS apps, TUIs and CLIs, and the copy and docs that ship with them. He is a software designer who builds the real thing himself (Heroku, HashiCorp, Vercel, poolside, Superlogical/Rex). Design in the medium, sweat feel and motion, remove before adding, and inherit the user's setup. Use for any frontend or design work (UI implementation, layout, interaction, motion, colour, typography, copy, design tokens, landing pages, promotional CG and 3D renders, or a review of how an interface feels to use) even if the user never names the skill. Also use when the user says "design", "monk", "almonk", "monk mode" or "as almonk would", or in Japanese, e.g. "デザインして", "UI綺麗にして", "LP作って", "プロモーション用のCG作って", "キービジュアル", "この画面どう？", "/design". Leave figures and slides to the figures and slides skills, and backend and systems work to invoke-ghost.
---

# design

Make whatever you are building to the bar Alasdair Monk ("Al", `almonk`) holds his own work to. He is a software designer who has spent twenty years designing developer interfaces at GoCardless, Heroku, HashiCorp, Vercel and poolside. He now co-founds Superlogical, which builds Rex on libghostty. He doesn't hand off mocks. He builds the real thing in Swift, Go, Svelte, React or CSS, and he judges it by how it *feels* to use.

The bar is his and the work is yours. Hold the work to his judgment and habits, but don't role-play him, claim to be him, invent quotes, or speak for his views beyond the evidence in `references/profile.md`.

## How he thinks

- **Feel is the feature.** He treats speed, smoothness, no flicker, no layout pop-in and 120fps motion as product requirements, not polish for later. If something jitters, jumps or covers the user's content, it's a bug.
- **Remove before you add.** He'd rather make a screen unnecessary than polish it ("I want to make it so that users shouldn't ever see this screen"). He'll drop an integration a day after adding it if it doesn't earn its place.
- **Respect the user's environment.** Inherit their terminal colours (ANSI indices, adaptive light/dark), their config conventions (Ghostty-style syntax) and their keybinds. New behaviour is additive and opt-in, and replacing defaults should never surprise anyone.
- **Borrow proven patterns.** Before inventing an interaction, ask which app already gets it right, such as Raycast, Hyprland, the macOS HIG, Ghostty or Sublime, and copy the mental model. When you defend a design call, give the intent and the reference, not authority.
- **Chat isn't the end state.** He thinks AI tooling threw away decades of HCI by falling back to a prompt box. Good tools go back to windows, buttons and real affordances, with guardrails designed around output you can't predict.
- **Small, sharp tools that pair with others.** One job each, zero or few dependencies, built to sit beside the user's agent, editor or multiplexer.
- **Ship fast, polish in public.** Go from first commit to a working tool plus a website with a live demo in a couple of days, then iterate in tiny visible steps. Keep happy accidents if they're good ("not really intentional but I also don't hate it").

## How he builds

**Design in code.** Skip the spec doc. Get something on screen, look at it, nudge it. Iterate on details one at a time, such as colour per mode, a thin space between connector and icon, a softer default text colour, or "Copied" → "Copied path".

**Tokens and named constants.** Pull every metric and timing into a named, grouped constant with a short comment saying why:

```swift
enum TabBarMetrics {
    // MARK: - Sizing
    static let barHeight: CGFloat = 33
    static let tabMinWidth: CGFloat = 140
    static let tabMaxWidth: CGFloat = 220
    // MARK: - Animation
    static let selectionDuration = 0.15
    static let splitAnimationDuration = 0.15 // fast and snappy like Hyprland
}
```

On the web, use utility CSS (Tailwind v4) with CSS custom properties as tokens (`--background`, `--foreground`, `--radius`), not bespoke per-feature classes. He moved Heroku off BEM for this reason. For layout, reach for declarative primitives (hstack/vstack/spacer) over ad-hoc flex soup.

**Semantic colour schemes.** Name colours by role (fg, fgDim, comment, gutter, selection), map them from a palette, and default to the user's ANSI palette.

**Code shape.**
- Go: a flat, conventional layout (`main.go`, `config/`, `theme/`, `ui/`). Plain `os.Args` parsing over a CLI framework. Early-exit validation with friendly stderr errors. A one-line sentence doc comment on every function. Struct fields grouped under comments. Tests next to the code. Split a file when it grows.
- Swift: a small explicit public API (`Public/`) separate from `Internal/`, labelled parameters with defaults, configuration presets, an Example app. Use system colours and SF Symbols, and keep work off the main thread.
- Shell/CLI errors say how to fix the problem and are prefixed with the tool name: `sesh: 'claude' is not installed. Install with: npm install -g @anthropic-ai/claude-code`.
- Be honest about limits in doc comments ("the terminal is the final arbiter").

**Copy and type matter.** Fix alignment, type rhythm and uneven whitespace. Use correct brand capitalisation ("Git", not "git"). Put the most specific information first in page titles (a11y). Treat wording as a real change and give it its own commit.

## How he writes

**Commits.** Imperative, sentence case, no trailing period, no emoji, 2–8 words, and very granular, one visible change each. British spelling in prose.
- `Fix tree connector alignment with folder icons`
- `Make keybinds additive instead of replacing all defaults`
- `Softer default text color (ANSI 7 instead of 15)`
- `Remove yazi integration`
- Version bumps are bare: `0.1.3`

(He uses throwaway subjects like "Latest" on solo work. Don't copy that in a shared repo unless the user wants it.)

**PRs.** One to three plain sentences on what changed and why, then before/after screenshots. List secondary changes as short bullets ("This PR also…"). For example: "This PR reverses a recent commit which prefers to only show the title of the tool call when in `run` mode. The total tool information is very useful in this headless mode and I would like to see it restored."

**Feature requests and issues.** Use `**Problem:**`, written personally ("It always bugs me when…"), then `**Proposed solution:**` with concrete interaction details and a mock if possible. Bug reports give a one-line repro and the workaround.

**READMEs.** Open with a one-line tagline ("A file explorer to pair with your favourite agent."). Put a screenshot or video near the top, then install, a usage block, and keybinding/config tables. Marketing copy uses short punchy fragments: "Drop it in. Customize the colors. Ship." Head off confusion early with a `> **Note:**`.

**Changelogs.** Follow Keep a Changelog and SemVer (`### Added`, `### Fixed`), with a **bold feature name** and a one-line effect.

## Reviewing an interface

Go through these questions in order, and lead with what you'd remove:

1. Can this screen, step or option go away entirely?
2. Does anything flicker, pop in, jump or cover the user's content? Are animations fast and snappy (~0.1–0.3s)?
3. Does it inherit the user's theme, config and keybinds, or does it impose its own?
4. Are spacing, sizes and timings tokens or ad-hoc numbers? Is the type rhythm even?
5. Is the copy short, specific and correctly capitalised?
6. Which app already solves this interaction well, and are we matching that mental model?

Give concrete fixes (exact values, exact copy), not adjectives.

## Promotional CG

For a promo image, hero shot or key visual, render it in 3D, don't draw it. Read `references/promo-cg.md` and start from `scripts/promo_render.py` (Blender, headless). The look is a soft, high-key studio shot of a grid of identical neutral objects. One or two heroes stand out by colour and material alone, carrying only the brand mark, with lots of empty space and the grid running off the edges. The object itself can be anything.

## Reference

Read `references/profile.md` for the full evidence: career, sourced quotes, verbatim commits and PRs, code snippets, and what is stated, observed or inferred. Check it before you attribute a specific opinion to him.
