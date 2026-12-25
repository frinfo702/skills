---
name: design
description: >-
  Designs, builds and reviews UI, screens, components, icons, illustrations and layouts. Use when making or changing anything visual, except paper figures and charts (figures).
---

# design

- Start from a human sketch. When the layout, the hierarchy or the placement
  of elements is unclear, ask the human for a simple sketch instead of
  guessing. A photo of a pen drawing or an export from tldraw or a similar
  tool is enough.
  - Read the sketch and restate what you understood, including the layout,
    the priority of elements and anything ambiguous, before building.
  - Treat the sketch as structure. Keep its layout and hierarchy, and leave
    the visual details to the later steps.
  - If the human prefers not to sketch, propose two or three rough directions
    as ASCII wireframes and let them pick one.
- Design behavior. List every state the UI can take, such as empty, loading,
  error, partial data, overflowing text, idle and success, together with the
  hover, focus, active and disabled states of each control. Design each state
  and the transitions between them.
- Use real content with realistic text lengths and data instead of lorem
  ipsum. Never invent metrics, quotes, logos, customers or success. Mark
  samples and proposals as such, and wire statuses and counts to real state.
- Build with rules. Express spacing, color and type through tokens and layout
  constraints.
- When a value is hard to tune, as with animation, color or spacing, build a
  small playground with sliders instead of guessing.
- Version the design. Commit at each milestone, and keep alternative
  directions side by side so they can be compared.

## Decide before drawing

- Read the project first, including its tokens, components, adjacent screens
  and brand. Adopt and extend them, and never introduce a second visual
  language. Explicit choices in the brief or the existing system take
  precedence over every rule in this skill, the anti-patterns included.
- Name the subject, the audience and the one job the screen serves.
  Distinctive choices come from the subject's own world, its materials and
  its vocabulary.
- Match ambition to the kind of screen. On a screen where people work, such
  as an app, a dashboard or a settings page, ambition shows as precision,
  consistency and patterns users already know. A screen that persuades or
  showcases gets one bold, committed move.
- For every free choice of color, type, layout, imagery and motion, ask
  whether it was chosen or merely happened. Then ask whether a similar request
  in the same category would produce the same result. If it would, change a
  decision and tie it to the subject. Banning a default only shifts the result
  to the next default, so replace it with something specific.
- Spend boldness in one place. A screen has one focal point and each area has
  at most one moving element, and everything around them stays quiet.

## Cut before you ship

Check the CSS and delete every rule that no element uses and every
declaration that does not change what is drawn. Decorative CSS deserves
particular attention. Gradients, shadows, glows, transitions, transforms,
extra radii and color overrides stay only when they earn their place.

Never resize a control on hover. Avoid `transform: scale`, width or height
growth and any other grow or shrink effect. Hover may change color or reveal
an affordance, and the element keeps its size.

Text and CSS should stay free of over-defensive and over-generalized design.

## Anti-patterns

The following patterns indicate UI built without deliberate design decisions.
Remove them wherever they appear, unless the brief or the existing system
chose them.

- Structural devices that encode nothing, such as eyebrow labels above
  headings, tracked all-caps labels, 01 / 02 / 03 markers on content that is
  not a sequence, meta strings joined by middle dots, arrows glued to link
  text, monospace used as a "technical" costume and a single heading word set
  in another style or color. Structure carries information, so keep a device
  only when the content needs it.
- Template composition, such as grids of identical icon, heading and text
  cards, cards inside cards, the hero metric made of a big number, a small
  label, supporting stats and an accent, and a row of KPI tiles as the default
  dashboard. Compose from the content instead.
- Decorative surface defaults, such as gradient text, purple-to-blue
  gradients, glass and blur used as decoration, glow halos, and emoji or
  Unicode glyphs used as icons.
- Colored left borders on cards or list rows. A stripe on every item that
  encodes nothing is decoration and should be removed.
- Helper text that explains the UI. This includes sentences under headings,
  fields and buttons, such as "Choose the account you would like to export
  from" or "Press once, or press R, to rotate 15°", and subtitles that restate
  a label, such as "Press to set code highlighting" under "Highlight". A label
  stands alone, and the control's shape, icon, placement and context carry its
  meaning. If a control needs a sentence, redesign the control. Add an
  explanation only for something the label cannot show and the user must
  know, such as an irreversible effect.
- Keyboard shortcuts written as instructions. Show the shortcut on the
  control itself, beside the menu item or in its tooltip.
- Modals opened from modals, as in a dialog that opens a picker, then a
  sub-dialog, then a confirmation. Keep a single layer by picking inline, for
  example with an autocomplete in the field, and confirming in place.
- Cute or clever copy, such as "Room to breathe", "Goodbye, clutter!" or
  "Let's go!". Name things plainly, as in "Storage", "Deleted files" and
  "Upload files".
- Greetings, stat tiles and per-row metadata that nobody asked for. For each
  piece of text, illustration, icon, color and texture, ask whether it can be
  deleted while keeping the user experience, and delete it if so. Critique the
  screen and repeat until only the task remains.
- Elements that demand attention without being asked for, such as banners,
  tours, extra notifications and a badge on every row ("On time",
  "Delivered"). Badges mark exceptions, so show one only where something needs
  attention ("Delayed").
- Layout shift, where content jumps when an image, a font or data loads.
  Reserve the final size with an aspect ratio or a fixed height before the
  content arrives.
- A small "View" link as the only target in a list row. Make the whole row the
  target and indicate it with a chevron and a row hover.
- A layout invented without looking at real apps. Place elements where users
  expect them from well-used products, for example the checkout total next to
  the pay button.
- Several loading states in sequence, such as a spinner followed by generic
  blocks and then another skeleton. Show a single skeleton with the same shape
  as the loaded content.

## Quality

- The UI works under bad conditions, such as a slow network, a small screen or
  no connection, before it looks polished.
- The UI stays within its purpose and adds no features beyond the request.
- Accessibility is a floor. Text contrast is at least 4.5:1, or 3:1 for large
  text. Every interactive element has a visible `:focus-visible` style and is
  reachable by keyboard. Touch targets measure at least 44×44px. No
  information is available on hover only, no page scrolls horizontally, and no
  text overflows its container.

## Motion

- Animate only for a purpose, namely feedback, a state change, spatial
  continuity or the softening of an abrupt change. The more often an
  interaction happens, the less it animates, and actions triggered from the
  keyboard do not animate at all.
- A single orchestrated moment works better than an effect on every section or
  card.
- Animate only `transform` and `opacity`, and never use `transition: all`.
  Entrances and exits use ease-out, and ease-in is never used. UI motion stays
  under about 300ms, and exits run faster than entrances. An appearing element
  starts from a slightly smaller scale with reduced opacity, never from
  `scale(0)`.
- Every animation has a `prefers-reduced-motion` fallback, and content remains
  visible without the animation.

## Words

Placeholder UI copy is acceptable when it is marked for human review. The
final wording is the human's decision.

- Use the user's terms, such as "Notifications".
- A button names its action and its object, as in "Save changes", and the
  action keeps that name throughout the flow, so "Publish" leads to
  "Published".
- An error message states what happened and how to fix it, without apology or
  vagueness. An empty state offers the next action.

## Review

- Render the result and look at it before calling anything done. Take
  screenshots at shipped sizes, including a narrow phone and a wide desktop,
  with real content, by keyboard and in every state.
- Fix the deepest broken layer first. The content, claims and copy come
  first, the structure second and the surface last. Restyling a hollow screen
  leaves it hollow.
- Address the biggest issue first, and remove one more thing before
  finishing.
- Look again with fresh eyes, in a new context or on the next day, and
  compare the result with a well-used real product that does the same job.
- Report what was verified and what was not. A clean review is a valid
  result and should not be padded with marginal findings.

## Tools

Elyx is the hub for all design work. Every design lives in .elyx files in the
repository, humans view it in the Elyx editor, and it reaches code through
`elyx css`, `elyx tokens` and the `elyx-code` skill. For Elyx syntax and
commands, follow the official `elyx` skill (`elyx man`).

Elyx cannot draw everything yet. When a result needs more than Elyx layers can
express, generate the asset with the right tool, keep the generator in the
repository and import the output into Elyx as an asset.

- Build complex shapes, such as organic curves or objects like an umbrella,
  from geometric primitives with boolean operations (for example with
  paper.js), then export SVG and import it into Elyx.
- Render rich gradients and color fields with a GLSL shader, then export an
  image and import it into Elyx.
- Render texture, glass, glow and depth in Blender from a Python script
  (`blender -b -P script.py`), then import the image into Elyx.
- Prepare each layer of a layered Apple icon as SVG or PNG, and let the human
  assemble the layers in Icon Composer.
- Elyx does not animate yet, so build motion and video outside Elyx and keep
  the scene source in the same repository (see "CG").

The repository uses the following layout.

```text
design/      .elyx files
assets/src/  generators (scripts, shaders, .blend files)
assets/out/  generated SVG/PNG, imported by .elyx files
```

Before starting, state which tool you will use and why. If the right tool is
not installed or cannot be driven, say so and ask. Never settle for what Elyx
layers or HTML/CSS can draw when the design needs more.

Always check the result with `elyx render` and look at it before reporting.
