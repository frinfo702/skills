---
name: design
description: >-
  Use when designing, building or reviewing UI, screens, components, icons,
  illustrations or visual layouts. Covers how to start rough, design behavior
  and states rather than static images, verify by rendering, and cut anything
  that does not serve the user.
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
