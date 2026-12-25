---
name: design
description: >-
  Designs, builds and reviews UI, screens, components, icons, illustrations and layouts. Use when making or changing anything visual, except paper figures and charts (figures).
---

# design

- Start from a human sketch. If the direction is unclear (layout, hierarchy,
  what goes where), do not guess. Ask the human for a simple sketch first: a
  photo of a pen drawing, or an export from tldraw or a similar tool.
  - Read the sketch, then restate what you understood (layout, priority of
    elements, anything ambiguous) before building.
  - Treat the sketch as structure, not style: keep its layout and hierarchy,
    and leave the visual details to the next steps.
  - If the human prefers not to sketch, propose 2–3 rough directions as ASCII
    wireframes and let them pick.
- Design behavior, not a picture. List every state the UI can be (empty,
  loading, error, partial data, overflow/long text, idle, success) and every
  state of each control (hover, focus, active, disabled), and design each one,
  including the transitions between them.
- Use real content. No lorem ipsum: use realistic text lengths and data.
  Never invent metrics, quotes, logos, customers or success; mark samples and
  proposals as such, and wire statuses and counts to real state, not demo
  data.
- Build with rules, not magic numbers. Use tokens and layout constraints for
  spacing, color and type.
- When tuning is hard (animation, color, spacing), build a small playground
  with sliders instead of guessing values.
- Version your design. Commit at each milestone; keep alternative directions
  side by side so they can be compared.

## Decide before drawing

- Read the project first: tokens, components, adjacent screens, the brand.
  Adopt and extend them; never introduce a second visual language. Explicit
  choices in the brief or the existing system win over every rule in this
  skill, the anti-patterns included.
- Name the subject, the audience and the one job the screen serves. Distinct
  choices come from the subject's own world, its material and vocabulary, not
  from a style.
- Match ambition to the screen's mode. A screen where people work (app,
  dashboard, settings) shows ambition as precision, consistency and patterns
  users already know. A screen that persuades or showcases gets one bold,
  committed move.
- For every free choice (color, type, layout, imagery, motion), ask: was this
  chosen, or did it happen? Run the mirror test: would a similar request in
  the same category produce the same result? If so, change a decision and
  tie it to the subject. Banning a default only moves to the next default;
  replace it with something specific.
- Spend boldness in one place. One focal point per screen, at most one moving
  element per area; everything around it stays quiet.

## Cut before you ship

Check the CSS: delete every rule no element uses and
every declaration that does not change what is drawn. Look especially at
design CSS (decorative gradients, shadows, glows, transitions, transforms,
extra radii or color overrides) and remove what does not earn its place.

Never resize a control on hover. No `transform: scale`, no width/height
growth, no grow or shrink effect on hover. Hover may change color or reveal an
affordance, but the element keeps its size.

We want to avoid over-defensive and over-generalized design from the perspective of text, CSS.

## Anti-patterns

The following patterns indicate UI built without deliberate design decisions.
Remove them wherever they appear, unless the brief or the existing system
chose them.

- Structural devices that encode nothing: eyebrow labels above headings,
  tracked all-caps labels, 01 / 02 / 03 markers on content that is not a
  sequence, middle-dot-joined meta strings, arrows glued to link text,
  monospace as a "technical" costume, one word of a heading set in another
  style or color. Structure is information; keep a device only when the
  content needs it.
- Template composition: grids of identical icon + heading + text cards, cards
  inside cards, the hero metric (big number, small label, supporting stats,
  accent), a row of KPI tiles as the default dashboard. Compose from the
  content instead.
- Decorative surface defaults: gradient text, purple-to-blue gradients, glass
  and blur as decoration, glow halos, emoji or Unicode glyphs as icons.
- Colored left borders on cards or list rows. A stripe per item that encodes
  nothing is decoration; drop it.
- Helper text that explains the UI: sentences under headings, fields and
  buttons ("Choose the account you would like to export from", "Press once,
  or press R, to rotate 15°"), or subtitles that restate a label ("Press to
  set code highlighting" under "Highlight"). Labels stand alone; the
  control's shape, icon, placement and context carry its meaning. If a
  control needs a sentence, redesign the control. Explain only what the label
  cannot show and the user must know, such as an irreversible effect.
- Keyboard shortcuts written as instructions. Show the shortcut on the
  control instead: beside the menu item or in its tooltip.
- Modals opened from modals (dialog → picker → sub-dialog → confirm). Keep one
  layer: pick inline (e.g. an autocomplete in the field) and confirm in place.
- Cute or clever copy ("Room to breathe", "Goodbye, clutter!", "Let's go!").
  Name things plainly: "Storage", "Deleted files", "Upload files".
- Greetings, stat tiles and per-row metadata nobody asked for. For each text,
  illustration, icon, color and texture, ask whether it can be deleted while
  keeping the user experience; if so, delete it. Critique the screen and
  repeat until only the task remains.
- Elements that demand attention without being asked for: banners, tours,
  extra notifications, and a badge on every row ("On time", "Delivered").
  Badges mark exceptions; show one only where something needs attention
  ("Delayed").
- Layout shift: content that jumps when an image, font or data loads. Reserve
  the final size (aspect ratio, fixed height) before the content arrives.
- A small "View" link as the only target in a list row. Make the whole row the
  target and show it with a chevron and a row hover.
- Inventing a layout instead of checking real apps. Put things where users
  expect them from well-used products (e.g. the checkout total next to the
  pay button).
- Several loading states in a row (spinner, then generic blocks, then another
  skeleton). Show one skeleton with the same shape as the loaded content.

## Quality

- It works under bad conditions (slow network, small screens, offline) before
  it looks polished.
- It stays within its purpose: no features beyond what was asked.
- Accessibility is a floor, not a polish step: text contrast at least 4.5:1
  (3:1 for large text), a visible `:focus-visible` on every interactive
  element, everything reachable by keyboard, touch targets at least 44×44px,
  nothing available on hover only, no horizontal scroll, no text overflow.

## Motion

- Animate only for a purpose: feedback, a state change, spatial continuity,
  or softening an abrupt change. The more often an interaction happens, the
  less it animates; keyboard-triggered actions do not animate.
- One orchestrated moment beats an effect on every section or card.
- Animate `transform` and `opacity` only; never `transition: all`. Use
  ease-out for entering and exiting, never ease-in. Keep UI motion under about
  300ms and make exits faster than entrances. Start from a slightly smaller
  scale with opacity, never from `scale(0)`.
- Every animation has a `prefers-reduced-motion` fallback, and content is
  visible without it.

## Words

Placeholder UI copy is fine, but mark it for human review. Final wording is
the human's call.

- Use the user's terms, not the system's: "Notifications", not "Webhook
  config".
- A button names its action and object ("Save changes", not "Submit"), and the
  action keeps that name through the flow: "Publish" leads to "Published".
- An error states what happened and how to fix it, without apology or
  vagueness. An empty state offers the next action.

## Review

- Render and look before calling anything done: screenshots at shipped sizes,
  a narrow phone and a wide desktop included, with real content, by keyboard,
  in every state.
- Fix the deepest broken layer first: what the screen says (content, claims,
  copy), then its structure, then its surface. Restyling a hollow screen
  leaves it hollow.
- Address the biggest issue first. Before finishing, remove one more thing.
- Look again with fresh eyes (a new context or the next day) and next to a
  well-used real product that does the same job.
- Report what was verified and what was not. A clean review is a valid
  result; do not pad it with marginal findings.

## Tools

Elyx is the hub for all design work: every design lives in .elyx files in the
repo, is viewed by humans in the Elyx editor, and reaches code through
`elyx css`, `elyx tokens` and the `elyx-code` skill. For Elyx syntax and
commands, follow the official `elyx` skill (`elyx man`).

Elyx does not draw everything yet. When a result needs more than Elyx layers
can express, generate the asset with the right tool, keep the generator in the
repo, and import the output into Elyx as an asset:

- Complex shapes (organic curves, objects like an umbrella): build from
  geometric primitives with boolean operations (e.g. paper.js), export SVG,
  import into Elyx.
- Rich gradients and color fields: render with a GLSL shader, export an
  image, import into Elyx.
- Texture, glass, glow, depth: render in Blender from a Python script
  (`blender -b -P script.py`), import the image into Elyx.
- Layered Apple icons: prepare each layer as SVG/PNG; the human assembles
  them in Icon Composer.
- Motion and video: Elyx does not animate yet. Keep the scene source in the
  same repo and build it outside Elyx (see "CG").

Repo layout:

```text
design/      .elyx files
assets/src/  generators (scripts, shaders, .blend files)
assets/out/  generated SVG/PNG, imported by .elyx files
```

Before starting, state which tool you will use and why. If the right tool is
not installed or cannot be driven, say so and ask. Never settle for what Elyx
layers or HTML/CSS can draw when the design needs more.

Always check the result with `elyx render` and look at it before reporting.
