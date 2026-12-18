# Promotional CG

This is the default look when someone asks for a promo image, hero shot, key visual or "a CG for the launch". The subject is not the point. Keycaps, tiles, pills, app icons and cubes all work, and so does anything else. The look comes from the rules below, so keep them and swap the object.

`scripts/promo_render.py` builds the whole scene in Blender (Cycles) and renders it headless. Start there, then change the constants at the top of the file.

```sh
blender -b -P scripts/promo_render.py -- --out promo.png --legend1 mark.svg --legend2 logo.svg
# while iterating: --size 768 --samples 64 (about 10 s on Apple Silicon); final: defaults (2048 px, 256 samples, about 2 min)
```

## The look

- **A field of identical, neutral objects.** They are warm off-white, matte, soft plastic, never pure white. They repeat in a tight grid with a thin shadow line between them. Repetition is the background. Don't add a scene, props or a pattern.
- **One or two heroes, and only colour and material set them apart.** They have the same shape and size as the rest. One is solid saturated plastic with subsurface, so its edges go deeper than its face. The other is frosted, translucent resin with a multi-hue gradient inside. Two heroes are enough, and three start to compete.
- **Colour bleeds.** The heroes tint their neighbours (light bounce plus a small emission). This bleed is what makes it read as a real photo and not a mockup, so don't remove it.
- **The brand mark is the only graphic.** It is a flat, white, slightly raised legend on the heroes only. Every other object stays blank, and there is no text or tagline in the image. Copy goes beside the image, not inside it.
- **Light is one big soft source from the top of the frame.** Shadows fall toward the viewer, and the front faces go soft grey. The light is high-key but not blown out. Contrast stays low, with AgX at Medium Low Contrast.
- **The camera is near top-down with a long lens.** It is tilted only a few degrees, enough to show the front faces. Depth of field is shallow, and the focus is on the heroes, so the far rows go soft.
- **Composition is mostly empty space.** The top third or more is empty floor. The grid runs off the right and bottom edges, and the heroes sit left of centre. The frame is square unless the placement calls for something else.

## Adapting it

- **Other subjects:** rewrite `make_piece`. `TAPER = 0` and `DISH_DEPTH = 0` give a plain rounded tile. Keep the same grid, light and materials.
- **Brand colours:** set `HERO_SOLID` and `HERO_GLASS_RAMP`. Keep `NEUTRAL` warm and unsaturated, because the heroes only pop against it.
- **Other aspect ratios:** change the resolution and `VIEW_WIDTH`/`CAMERA_TARGET` together, so the empty space stays on the side away from the grid.

## Review before handing it over

Render small, look at it, and nudge one constant at a time. Check these questions in order:

1. Does it look like a photo? If the edges are sharp, raise the bevel or subsurf. If the shadows are hard, make the light bigger.
2. Do the heroes read at thumbnail size, and does their colour reach the neighbours?
3. Is there anything other than the mark? Remove it.
4. Is the empty space generous, and does the grid clearly continue past the frame?
