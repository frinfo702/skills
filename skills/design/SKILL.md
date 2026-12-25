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
  loading, error, partial data, overflow/long text, idle, success) and design
  each one, including the transitions between them.
- Use real content. No lorem ipsum: use realistic text lengths and data.
- Build with rules, not magic numbers. Use tokens and layout constraints for
  spacing, color and type.
- Render and look. Take a screenshot at real size and check it yourself before
  calling anything done.
- When tuning is hard (animation, color, spacing), build a small playground
  with sliders instead of guessing values.
- Version your design. Commit at each milestone; keep alternative directions
  side by side so they can be compared.

## Cut before you ship

For each of text, illustration, icon, color and texture, ask: "Can I delete
this while keeping the user experience?" If yes, delete it. Also remove
anything that demands attention without being asked for (banners, badges,
tours, extra notifications).

Check the CSS with the same question: delete every rule no element uses and
every declaration that does not change what is drawn. Look especially at
design CSS (decorative gradients, shadows, glows, transitions, transforms,
extra radii or color overrides) and remove what does not earn its place.

Never resize a control on hover. No `transform: scale`, no width/height
growth, no grow or shrink effect on hover. Hover may change color or reveal an
affordance, but the element keeps its size.

We want to avoid over-defensive and over-generalized design from the perspective of text, CSS.

## Anti-patterns

Signs of generated, unconsidered UI. Fix each one on sight.

- Colored left borders on cards or list rows. A stripe per item that encodes
  nothing is decoration; drop it.
- Helper text under every heading, field and button ("Choose the account you
  would like to export from"). Keep the labels, delete the sentences.
- Modals opened from modals (dialog → picker → sub-dialog → confirm). Keep one
  layer: pick inline (e.g. an autocomplete in the field) and confirm in place.
- Cute or clever copy ("Room to breathe", "Goodbye, clutter!", "Let's go!").
  Name things plainly: "Storage", "Deleted files", "Upload files".
- Greetings, stat tiles and per-row metadata nobody asked for. Critique the
  screen, then delete again until only the task remains.
- A badge on every row ("On time", "Delivered"). Badges mark exceptions;
  show one only where something needs attention ("Delayed").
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

## Words

Placeholder UI copy is fine, but mark it for human review. Final wording is
the human's call.

Do not explain how the UI works in text. No helper sentences under controls
such as "Press once, or press R, to rotate 15°". The button's shape, icon,
label, placement, motion and surrounding context carry its meaning. If a
control needs a sentence to explain it, redesign the control instead of adding
copy.

Labels stand alone. Name a setting by its label ("Highlight") and do not add a
subtitle that restates the action ("Press to set code highlighting"). Add an
explanation only when the label cannot show something the user must know, such
as an irreversible effect.

Keyboard shortcuts belong on the control, not in prose: a shortcut pair shown
beside a menu item or in a tooltip. Do not write instructions telling the user
which key to press.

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
