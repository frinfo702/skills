---
name: design
description: >-
  Designs, builds, and reviews UI, screens, components, icons, illustrations,
  and layouts. Use when making or changing anything visual, except paper
  figures and charts (figures).
---

# design

- Align on structure before building. When layout, hierarchy, or placement is
  unclear, do not guess: ask the human for a simple sketch (a photo of a paper
  drawing or an export from tldraw) or propose two or three rough ASCII
  wireframes and let them choose one.
  - When working from a sketch, restate your understanding of its layout,
    element priority, and any remaining ambiguities before building.
  - Treat the sketch as structure. Preserve its layout and hierarchy, and
    leave visual details for later.
- Design behavior. List every state the UI can be in (empty, loading, error,
  partial data, overflowing text, idle, and success) along with the hover,
  focus, active, and disabled states of each control. Design every state and
  the transitions between them, render a single loading skeleton matching the
  loaded layout instead of chaining spinners and generic blocks, and never
  flash an empty state while loading. Keep tabs and filters in the URL so
  views are shareable and survive a refresh, and show summaries first with
  progressive disclosure (such as "Show more") for long lists.
- Use real content with realistic text lengths and data rather than lorem
  ipsum. Never invent metrics, quotes, logos, customers, or claims of success.
  Label samples and proposals clearly, and wire statuses and counts to real
  state.
- Build with rules. Express spacing, color, and typography through design
  tokens and layout constraints.
- When exploratory design calls for tuning tricky parameters (such as animation
  timing, color, or spacing), build a small playground with sliders instead of
  guessing. During exploratory work, commit at milestones and keep alternative
  directions side by side for comparison.

## Decide before drawing

- Study the project first, including its design tokens, components, adjacent
  screens, and brand. Adopt and extend what exists; never introduce a second
  visual language. Explicit choices in the brief or the existing system take
  precedence over every rule in this skill, including the anti-patterns.
- Name the subject, the audience, and the one job the screen or asset has to
  do. Distinctive choices come from the subject's own world, materials, and
  vocabulary.
- Before building, write down the visual direction in a few lines: palette
  roles, typography, surface and border strategy, density, and the single focal
  point.
- Match ambition to the kind of screen. On a screen where people work, such as
  an app, dashboard, or settings page, ambition takes the form of precision,
  consistency, and familiar patterns. A persuasive or showcase screen earns
  one bold, committed move.
- Whenever color, typography, layout, imagery, or motion is left open, ask
  whether your choice was deliberate or accidental, and whether a similar
  request in the same category would yield the same result. If it would,
  revisit a decision and ground it in the subject. Banning a default only
  pushes you to the next default, so replace it with something specific.
- Concentrate boldness in one place. Give each screen a single focal point and
  each region at most one moving element, keeping everything around them
  quiet.

## Visual foundations

Apply these defaults when the existing system or brief does not specify them:

- **Color**: Build around a neutral palette with one accent color and semantic
  status colors. Avoid pure `#000000` and `#ffffff` for large surfaces and body
  text; create depth with subtle surface tones and 1px borders. Never rely on
  color alone to communicate state. Compose dark mode deliberately with lower
  saturation and surface or border separation rather than inverting light
  colors.
- **Typography**: Stick to one or two font families. Build clear hierarchy
  through size, weight, and tone: tighten line-height on large headings
  (roughly 1.1–1.25) and keep body text comfortable (line-height roughly
  1.4–1.6, line length 45–75 characters). Use `tabular-nums` for numbers in
  tables, prices, and counters, and reserve underlines for links.
- **Spacing and grouping**: Use a consistent spacing scale (such as 4px or 8px
  increments) and apply proximity so space inside a group is smaller than space
  between groups. Place each control next to what it changes, pick one
  alignment per section, give sibling controls the same size, and put padding
  on the parent rather than on each child. Separate sections with whitespace,
  subtle surface shifts, or hairline borders instead of wrapping every group in
  a card, and keep the main content above the fold on a 14-inch laptop.
- **Action hierarchy**: Give each screen or distinct region at most one primary
  action, and clearly separate primary, secondary, quiet, and destructive
  controls by visual weight.
- **Forms and icons**: Keep form labels visible outside inputs rather than
  relying on placeholders, and guard destructive actions with confirmation or
  undo. Use a single consistent icon set with matching sizes and stroke widths.

## Anti-patterns and cuts

The following patterns are signs of a UI built without deliberate design
decisions. Remove them wherever they appear, unless the brief or the existing
system explicitly calls for them.

- Structural devices that encode nothing: eyebrow labels above headings,
  tracked all-caps labels, 01 / 02 / 03 markers on non-sequential content,
  separator-joined metadata (such as `·` or `|`; use layout instead),
  decorative arrows on link text, monospace used as a "technical" costume
  (reserve it for literal machine text like code, commands, and IDs, never menu
  options), single heading words in a contrasting color, and colored left
  borders repeated on every card or row without encoding state.
- Template-driven composition: grids of identical icon-heading-body cards,
  cards nested inside cards, stock hero metric blocks, and default rows of KPI
  tiles. Compose the layout from the content instead.
- Decorative surface defaults: gradient text, purple-to-blue gradients,
  decorative glass and blur effects, glowing halos, pulsing dots, generic
  sparkle icons (pick an icon that matches the meaning), and emoji or Unicode
  glyphs used in place of icons.
- Explanatory clutter: helper sentences under headings, fields, or buttons
  that merely restate a label, and keyboard shortcuts written out as prose
  instead of shown on the control, beside a menu item, or in a tooltip. If a
  control needs a sentence to explain it, redesign the control; keep
  explanatory text only for information the label cannot convey, such as an
  irreversible action.
- Unsolicited noise: greetings, decorative stat tiles, unactionable counts or
  timestamps, facts repeated across the same page (show each fact once),
  unrequested banners or product tours, and status badges on normal rows or
  plain metadata ("On time", "Delivered"). Reserve badges for exceptions that
  need attention ("Delayed").
- Interaction and layout traps: nested modals (keep selection and confirmation
  inline on a single layer), cute, slogan-like, or "X, not Y" copy ("Let's
  go!", "Goodbye, clutter!"), layout shift on load, hover, or selection
  (reserve final dimensions and never change font weight on selection), tiny
  "View" links instead of making the whole row clickable with a chevron and
  hover state, and layouts invented without studying established products that
  do the same job.

Before shipping, remove every element, illustration, icon, or line of copy
whose removal does not hurt the user experience. When removing UI, also delete
its obsolete state, handlers, and plumbing. When working in CSS, delete unused
rules and ineffective declarations, and keep gradients, shadows, glows,
transitions, transforms, extra border radii, and color overrides only when they
earn their place. Avoid over-defensive, over-generalized copy and CSS.

## Quality

- The UI works reliably under degraded conditions, such as a slow network, a
  small screen, or no connection, before it receives visual polish.
- The UI stays within scope and adds no features beyond what was requested.
- Accessibility is a baseline requirement. Text contrast is at least 4.5:1, or
  3:1 for large text. Every interactive element has a visible `:focus-visible`
  style and full keyboard access. Touch targets measure at least 44×44px on
  touch-capable interfaces and remain comfortable to hit on dense desktop
  toolbars. No information appears only on hover, pages never scroll
  horizontally, and text never overflows its container.

## Motion

- Animate only with a clear purpose: feedback, a state change, spatial
  continuity, or softening an abrupt transition. The more frequently an
  interaction occurs, the less it should animate; high-frequency repeated
  keyboard actions (such as arrow-key navigation) should not animate.
- One orchestrated transition works better than an effect on every section or
  card.
- Never resize a control on hover (avoid `transform: scale`, width, or height
  changes on hover); change color or reveal an affordance while keeping its
  size fixed.
- Animate only `transform` and `opacity`; never use `transition: all`. Use
  `ease-out` for entrances and exits, `ease-in-out` for on-screen movement, and
  avoid `ease-in`. Keep UI motion under roughly 300ms, with exits faster than
  entrances, and start entering elements from a slightly smaller scale and
  reduced opacity rather than `scale(0)`.
- Provide a `prefers-reduced-motion` fallback for every animation, and ensure
  content remains visible when motion is disabled.

## Words

Placeholder UI copy is fine as long as it is marked for human review. The
final wording is always the human's decision.

- Use the user's vocabulary (such as "Notifications") rather than internal
  system terms (such as "Webhook config"), with one term per concept across
  every surface.
- Name both the action and its object on buttons, as in "Save changes". Keep
  that verb consistent throughout the flow so that "Publish" leads to
  "Published".
- Write error messages that state what happened and how to fix it, without
  apology or vagueness. Use empty states to state what the user gets from the
  feature and offer the next action; hide sections that do not apply instead of
  showing empty containers, except when intentionally surfacing a locked
  feature or upsell.

## Review

- Render the result and inspect it before calling the work done. For UI,
  capture screenshots at actual viewport sizes—including a narrow phone and a
  wide desktop—with real content across every state, and verify keyboard
  navigation. For icons and artwork, inspect both small sizes (such as 16px)
  and full size in real contexts.
- Fix the deepest broken layer first: content, claims, and copy come first;
  structure comes second; surface styling comes last. Restyling a hollow
  screen leaves it hollow.
- Address the biggest issue first, and remove one more unnecessary element
  before finishing.
- Revisit the work with fresh eyes (for example, in a separate review pass)
  and compare it with an established product that does the same job.
- Report what was verified and what was not. A clean review is a valid
  outcome; do not pad it with marginal findings.

## Tools

Before starting, state which tool you will use and why. If the right tool is
not installed or cannot be run, say so and ask. Never settle for what Elyx
layers or HTML/CSS can produce when the design calls for more.

- **Existing app or web codebase**: When editing an existing product directly,
  work in that codebase's stack and design tokens, and inspect the rendered
  output in the running app or browser.
- **Standalone design work**: When creating standalone design files (such as
  under `design/`, or designing screens, icons, or assets outside an app
  codebase), Elyx is the hub. Designs live in `.elyx` files in the repository,
  are viewed in the Elyx editor, reach code through `elyx css`, `elyx tokens`,
  and the `elyx-code` skill (refer to the official `elyx` skill and `elyx man`
  for syntax), and are inspected with `elyx render`.

When a design requires more than Elyx layers or HTML/CSS can express, generate
the artwork with the right tool, keep the generator in the repository, and
import the output into Elyx (or the target project) as an asset:

- Build complex shapes, such as organic curves or objects like an umbrella,
  from geometric primitives with boolean operations (for example, using
  Paper.js), then export an SVG.
- Render rich gradients and color fields with a GLSL shader, then export an
  image.
- Render surface texture, glass, glow, and depth in Blender using a Python
  script (`blender -b -P script.py`), then export the image.
- Prepare each layer of a layered Apple icon as an SVG or PNG so the human can
  assemble the layers in Icon Composer.
- Elyx does not support animation yet. Build motion and video outside Elyx and
  keep the scene source in the same repository (see
  [references/cg.md](references/cg.md)).

Standalone design repositories follow this layout:

```text
design/      .elyx files
assets/src/  generators (scripts, shaders, .blend files)
assets/out/  generated SVG/PNG, imported by .elyx files
```
