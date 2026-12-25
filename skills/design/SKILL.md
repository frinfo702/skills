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
- Design behavior. List every state the UI can be in, including empty,
  loading, error, partial data, overflowing text, idle, and success, along
  with the hover, focus, active, and disabled states of each control. Design
  every state and the transitions between them.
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
  between groups. Separate sections with whitespace, subtle surface shifts, or
  hairline borders instead of wrapping every group in a card.
- **Action hierarchy**: Give each screen or distinct region at most one primary
  action, and clearly separate primary, secondary, quiet, and destructive
  controls by visual weight.
- **Forms and icons**: Keep form labels visible outside inputs rather than
  relying on placeholders, and guard destructive actions with confirmation or
  undo. Use a single consistent icon set with matching sizes and stroke widths.

## Cut before you ship

Audit the CSS before shipping. Delete every rule that matches no element and
every declaration that has no visible effect. Scrutinize decorative CSS in
particular: gradients, shadows, glows, transitions, transforms, extra border
radii, and color overrides should stay only when they earn their place.

Never resize a control on hover. Avoid `transform: scale`, width or height
changes, and any other growing or shrinking effect. A hover state may change
color or reveal an affordance, but the element must keep its size.

Avoid over-defensive, over-generalized copy and CSS.

## Anti-patterns

The following patterns are signs of a UI built without deliberate design
decisions. Remove them wherever they appear, unless the brief or the existing
system explicitly calls for them.

- Structural devices that encode nothing: eyebrow labels above headings,
  tracked all-caps labels, 01 / 02 / 03 markers on content that is not a
  sequence, metadata strings joined by middle dots, decorative arrows tacked
  onto link text, monospace used as a "technical" costume, and single heading
  words set in a contrasting style or color. Structural devices carry
  information; keep one only when the content requires it.
- Template-driven composition: grids of identical cards with an icon, heading,
  and body text; cards nested inside cards; the stock hero metric combining a
  big number, small label, supporting stats, and an accent; and a default row
  of KPI tiles across a dashboard. Compose the layout from the content
  instead.
- Decorative surface defaults: gradient text, purple-to-blue gradients,
  decorative glass and blur effects, glowing halos, and emoji or Unicode
  glyphs used in place of icons.
- Colored left borders on cards or list rows. When a stripe appears on every
  item without encoding state or category, it is pure decoration and should be
  removed.
- Helper text that explains the UI. This includes sentences under headings,
  fields, and buttons, such as "Choose the account you would like to export
  from" or "Press once, or press R, to rotate 15°", as well as subtitles that
  merely restate a label, such as "Press to set code highlighting" under
  "Highlight". A label should stand on its own, supported by the control's
  shape, icon, placement, and context. If a control needs a sentence to
  explain it, redesign the control. Add explanatory text only when the user
  must know something the label cannot convey, such as an irreversible action.
- Keyboard shortcuts written out as instructions. Display the shortcut on the
  control itself, beside a menu item, or in a tooltip.
- Nested modals, such as a dialog that opens a picker, then a sub-dialog, and
  finally a confirmation. Stay on a single layer by letting users select
  values inline, for example with an autocomplete field, and confirm in place.
- Cute or clever copy, such as "Room to breathe", "Goodbye, clutter!", or
  "Let's go!". Name things plainly instead: "Storage", "Deleted files", and
  "Upload files".
- Unsolicited greetings, stat tiles, and per-row metadata. For every piece of
  text, illustration, icon, color, and texture, ask whether removing it hurts
  the user experience; if it does not, delete it. Repeat this critique until
  only the task remains.
- Elements that demand attention unprompted, such as banners, product tours,
  extra notifications, and a status badge on every row ("On time",
  "Delivered"). Badges mark exceptions, so show one only when something needs
  attention ("Delayed").
- Layout shift, where content jumps as images, fonts, or data load. Reserve
  the final dimensions with an aspect ratio or a fixed height before content
  arrives.
- A small "View" link as the sole target in a list row. Make the entire row
  clickable, and signal it with a chevron and a hover state.
- Layouts invented without studying real applications. Place elements where
  users expect to find them in established products, such as putting the
  checkout total next to the pay button.
- Multiple loading states in sequence, such as a spinner followed by generic
  blocks and then another skeleton. Render a single skeleton with the same
  shape as the loaded content.

## Quality

- The UI works reliably under degraded conditions, such as a slow network, a
  small screen, or no connection, before it receives visual polish.
- The UI stays within scope and adds no features beyond what was requested.
- Accessibility is a baseline requirement. Text contrast is at least 4.5:1, or
  3:1 for large text. Every interactive element has a visible `:focus-visible`
  style and full keyboard access, and touch targets measure at least 44×44px.
  No information appears only on hover, pages never scroll horizontally, and
  text never overflows its container.

## Motion

- Animate only with a clear purpose: to give feedback, signal a state change,
  preserve spatial continuity, or soften an abrupt transition. The more
  frequently an interaction occurs, the less it should animate;
  keyboard-triggered actions should not animate at all.
- One orchestrated transition works better than an effect on every section or
  card.
- Animate only `transform` and `opacity`; never use `transition: all`. Use
  `ease-out` for entrances and exits, and avoid `ease-in`. Keep UI motion
  under roughly 300ms, with exits running faster than entrances. Start
  entering elements from a slightly smaller scale and reduced opacity rather
  than from `scale(0)`.
- Provide a `prefers-reduced-motion` fallback for every animation, and ensure
  content remains visible when motion is disabled.

## Words

Placeholder UI copy is fine as long as it is marked for human review. The
final wording is always the human's decision.

- Use the user's vocabulary rather than internal system terms, such as
  "Notifications".
- Name both the action and its object on buttons, as in "Save changes". Keep
  that verb consistent throughout the flow so that "Publish" leads to
  "Published".
- Write error messages that state what happened and how to fix it, without
  apology or vagueness. Use empty states to offer the next action.

## Review

- Render the result and inspect it before calling the work done. Capture
  screenshots at actual viewport sizes, including a narrow phone and a wide
  desktop, with real content across every state, and verify keyboard
  navigation.
- Fix the deepest broken layer first: content, claims, and copy come first;
  structure comes second; surface styling comes last. Restyling a hollow
  screen leaves it hollow.
- Address the biggest issue first, and remove one more unnecessary element
  before finishing.
- Revisit the work with fresh eyes, in a new context or the next day, and
  compare it with an established product that does the same job.
- Report what was verified and what was not. A clean review is a valid
  outcome; do not pad it with marginal findings.

## Tools

Elyx is the hub for all design work. Every design lives in `.elyx` files in
the repository. Humans view them in the Elyx editor, and code is generated
from them through `elyx css`, `elyx tokens`, and the `elyx-code` skill. For
Elyx syntax and commands, refer to the official `elyx` skill (`elyx man`).

Elyx cannot draw everything yet. When a design requires more than Elyx layers
can express, generate the artwork with the right tool, keep the generator in
the repository, and import the output into Elyx as an asset.

- Build complex shapes, such as organic curves or objects like an umbrella,
  from geometric primitives with boolean operations (for example, using
  Paper.js), then export an SVG and import it into Elyx.
- Render rich gradients and color fields with a GLSL shader, then export an
  image and import it into Elyx.
- Render surface texture, glass, glow, and depth in Blender using a Python
  script (`blender -b -P script.py`), then import the image into Elyx.
- Prepare each layer of a layered Apple icon as an SVG or PNG, and let the
  human assemble the layers in Icon Composer.
- Elyx does not support animation yet. Build motion and video outside Elyx and
  keep the scene source in the same repository (see "CG").

The repository follows this layout:

```text
design/      .elyx files
assets/src/  generators (scripts, shaders, .blend files)
assets/out/  generated SVG/PNG, imported by .elyx files
```

Before starting, state which tool you will use and why. If the right tool is
not installed or cannot be run, say so and ask. Never settle for what Elyx
layers or HTML/CSS can produce when the design calls for more.

Always render the result with `elyx render` and inspect it before reporting.
