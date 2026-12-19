# CG

Fix the quality bar and the process, never the look. Each piece gets its own idea.

## The bar

- **One idea, readable at a glance.** You can say in a sentence what the image is about. If it needs a caption, it isn't working yet.
- **Restraint.** Everything in frame serves the idea. Remove things until something breaks, then put one back.
- **Consistent.** Light, material, scale and focus obey the rules the image sets up, whether it is photoreal or stylised. Nothing looks pasted in.
- **Craft at 100 %.** Edges, contact, noise and aliasing all hold up at full size.
- **Composition with intent.** You can say why everything sits where it does.

## Process

1. **Brief.** Write down what the image is for, where it will be seen, and what it should make someone feel or understand.
2. **Diverge before you render.** Write several concepts that differ on many axes at once. Don't stop at the first obvious idea, and don't reuse the look of an exemplar or of past work.
3. **Sketch-render.** Make small, fast renders of a few concepts side by side, and pick with the user. Don't polish yet.
4. **Refine one.** Change one variable at a time and re-render small. Check each version against the bar.
5. **Final.** Render at full size, then check it both as a thumbnail and at 100 %.

## Tools

Blender (Cycles) is installed and runs headless: `blender -b -P scene.py -- args`. Build the scene in code, so every decision is a named constant you can nudge. Iterate at low resolution and low samples, then render the final at full settings.

`scripts/keycaps.py` is one scene built this way. Reuse its techniques: bmesh modelling, bevel plus subsurf, Principled materials (subsurface, transmission, ramps, emission for colour bleed), an SVG or text placed on a surface, depth of field, GPU selection and AgX. Don't reuse its look.

## Exemplar: calibration, not a template

A top-down grid of matte off-white keycaps. Two of them stand out in colour and material: solid coral, and frosted iridescent resin. Each carries a white mark, and their colour bleeds onto the neighbours. One soft light, shallow focus, lots of empty space, and the grid running off the edges. `scripts/keycaps.py` approximates it.

What it teaches is the bar. A single contrast carries the idea. Nothing else is in frame. Bounce light and focus fall-off make it consistent. The crop implies a larger whole. Other work should reach the same bar by a different route.
