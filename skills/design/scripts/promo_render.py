"""Render a soft, high-key studio shot: a field of neutral objects with one or two hero pieces.

Run headless:
  blender -b -P promo_render.py -- --out promo.png --legend1 S --legend2 logo.svg

Every look decision is a named constant below. Change the subject by editing `make_piece`
(taper=0, dish=0 gives a plain rounded tile; keep the grid, light and materials as they are).
"""

import argparse
import math
import sys

import bmesh
import bpy

# MARK: - Layout (units = one grid pitch)
COLS, ROWS = 5, 5
PIECE_SIZE = 0.94          # footprint inside a 1.0 pitch, the gap is the shadow line
PIECE_HEIGHT = 0.5
TAPER = 0.2                # top is this much narrower than the base
DISH_MARGIN = 0.11         # rim width around the dished top
DISH_DEPTH = 0.09
HEROES = [(1, 0, "solid"), (1, 1, "glass")]  # (row, col, material); keep them left of centre

# MARK: - Camera: near top-down, long lens, grid bleeds off right and bottom
LENS_MM = 100
VIEW_WIDTH = 4.1           # pitches visible across the frame
CAMERA_TARGET = (1.13, -0.68)
CAMERA_TILT_DEG = 4        # just enough to show the front skirts
F_STOP = 2.0               # shallow, the far rows go soft

# MARK: - Light: one big soft source from the top of frame
KEY_LIGHT_SIZE = 5.0
KEY_LIGHT_POWER = 2200
WORLD_FILL = 0.12

# MARK: - Colour
NEUTRAL = (0.80, 0.78, 0.75)         # warm off-white, never pure white
FLOOR = (0.86, 0.86, 0.86)
HERO_SOLID = (1.0, 0.22, 0.06)       # coral; subsurface turns the edges red-orange
HERO_GLASS_RAMP = [(0.0, (0.1, 0.55, 1.0)), (0.3, (0.55, 0.2, 1.0)), (0.6, (1.0, 0.25, 0.35)),
                   (0.85, (1.0, 0.4, 0.05)), (1.0, (1.0, 0.85, 0.05))]
HERO_GLOW = 0.6           # small emission so the colour bleeds onto neighbours
LEGEND = (0.95, 0.95, 0.95)


def clear_scene():
    """Start from an empty file."""
    bpy.ops.wm.read_factory_settings(use_empty=True)


def principled(name, color, roughness, **inputs):
    """Make a Principled BSDF material and set any extra inputs by socket name."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = roughness
    for key, value in inputs.items():
        bsdf.inputs[key].default_value = value
    return mat


def glass_material():
    """Frosted resin with a diagonal colour gradient baked into it."""
    mat = principled("hero_glass", (1, 1, 1), 0.28,
                     **{"Transmission Weight": 0.9, "IOR": 1.45, "Emission Strength": HERO_GLOW * 1.6})
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes["Principled BSDF"]
    coord = nodes.new("ShaderNodeTexCoord")
    mapping = nodes.new("ShaderNodeMapping")
    mapping.inputs["Rotation"].default_value = (0, 0, math.radians(45))
    mapping.inputs["Scale"].default_value = (0.75, 0.75, 0.75)
    mapping.inputs["Location"].default_value = (0.5, 0, 0)  # object coords are centred, the ramp wants 0..1
    grad = nodes.new("ShaderNodeTexGradient")
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements.remove(ramp.color_ramp.elements[1])
    first = ramp.color_ramp.elements[0]
    first.position, first.color = HERO_GLASS_RAMP[0][0], (*HERO_GLASS_RAMP[0][1], 1)
    for pos, col in HERO_GLASS_RAMP[1:]:
        ramp.color_ramp.elements.new(pos).color = (*col, 1)
    links.new(coord.outputs["Object"], mapping.inputs["Vector"])
    links.new(mapping.outputs["Vector"], grad.inputs["Vector"])
    links.new(grad.outputs["Color"], ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    links.new(ramp.outputs["Color"], bsdf.inputs["Emission Color"])
    return mat


def make_piece(name, mat):
    """Build one keycap-like piece: tapered rounded box with a shallow dish, base at z=0."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= PIECE_SIZE
        v.co.y *= PIECE_SIZE
        v.co.z = (v.co.z + 0.5) * PIECE_HEIGHT
        if v.co.z > 0:
            v.co.x *= 1 - TAPER
            v.co.y *= 1 - TAPER
    top = next(f for f in bm.faces if f.normal.z > 0.9)
    bmesh.ops.inset_individual(bm, faces=[top], thickness=DISH_MARGIN)
    for v in top.verts:
        v.co.z -= DISH_DEPTH
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bevel = obj.modifiers.new("bevel", "BEVEL")
    bevel.width, bevel.segments, bevel.limit_method = 0.1, 1, "ANGLE"  # one chamfer, subsurf does the rounding
    obj.modifiers.new("subsurf", "SUBSURF").levels = 2
    obj.modifiers["subsurf"].render_levels = 3
    obj.data.materials.append(mat)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    return obj


def add_legend(source, x, y, mat):
    """Place a flat white mark on a hero's dish: an SVG path or a short text string."""
    z = PIECE_HEIGHT - DISH_DEPTH + 0.004
    if source.lower().endswith(".svg"):
        before = set(bpy.data.objects)
        bpy.ops.import_curve.svg(filepath=source)
        parts = [o for o in bpy.data.objects if o not in before]
        bpy.ops.object.select_all(action="DESELECT")
        for o in parts:
            o.select_set(True)
        bpy.context.view_layer.objects.active = parts[0]
        bpy.ops.object.join()
        obj = parts[0]
        bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="BOUNDS")
        span = max(obj.dimensions.x, obj.dimensions.y) or 1
        obj.scale = [0.32 / span * s for s in obj.scale]
    else:
        curve = bpy.data.curves.new("legend", "FONT")
        curve.body, curve.align_x, curve.align_y, curve.size = source, "CENTER", "CENTER", 0.36
        obj = bpy.data.objects.new("legend", curve)
        bpy.context.collection.objects.link(obj)
    obj.data.extrude = 0.004
    obj.location = (x, y, z)
    obj.data.materials.clear()
    obj.data.materials.append(mat)


def build_scene(legends):
    """Lay out the grid, floor, light and camera."""
    neutral = principled("neutral", NEUTRAL, 0.5, **{"Subsurface Weight": 0.2, "Subsurface Scale": 0.05})
    solid = principled("hero_solid", HERO_SOLID, 0.42,
                       **{"Subsurface Weight": 0.6, "Subsurface Scale": 0.15,
                          "Emission Color": (*HERO_SOLID, 1), "Emission Strength": HERO_GLOW * 0.4})
    hero_mats = {"solid": solid, "glass": glass_material()}
    legend_mat = principled("legend", LEGEND, 0.6)
    floor_mat = principled("floor", FLOOR, 0.85)

    heroes = {(r, c): kind for r, c, kind in HEROES}
    for r in range(ROWS):
        for c in range(COLS):
            kind = heroes.get((r, c))
            piece = make_piece(f"piece_{r}_{c}", hero_mats[kind] if kind else neutral)
            piece.location = (c, -r, 0)
    for (r, c), legend in zip(sorted(heroes), legends):
        if legend:
            add_legend(legend, c, -r, legend_mat)

    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0))
    bpy.context.object.data.materials.append(floor_mat)

    light_data = bpy.data.lights.new("key", "AREA")
    light_data.shape, light_data.size, light_data.energy = "DISK", KEY_LIGHT_SIZE, KEY_LIGHT_POWER
    light = bpy.data.objects.new("key", light_data)
    light.location = (CAMERA_TARGET[0] - 1, CAMERA_TARGET[1] + 8, 6)
    light.rotation_euler = (math.radians(-52), 0, math.radians(-8))
    bpy.context.collection.objects.link(light)

    world = bpy.data.worlds.new("world")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (1, 1, 1, 1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = WORLD_FILL
    bpy.context.scene.world = world

    cam_data = bpy.data.cameras.new("cam")
    cam_data.lens, cam_data.sensor_width = LENS_MM, 36
    distance = VIEW_WIDTH * LENS_MM / 36
    tilt = math.radians(CAMERA_TILT_DEG)
    cam = bpy.data.objects.new("cam", cam_data)
    cam.location = (CAMERA_TARGET[0], CAMERA_TARGET[1] - distance * math.sin(tilt), distance * math.cos(tilt))
    cam.rotation_euler = (tilt, 0, 0)
    cam_data.dof.use_dof = True
    cam_data.dof.aperture_fstop = F_STOP
    cam_data.dof.focus_distance = math.dist(cam.location, (0.5, -1, PIECE_HEIGHT))
    bpy.context.collection.objects.link(cam)
    bpy.context.scene.camera = cam


def configure_render(out, size, samples):
    """Cycles on the GPU if there is one, soft AgX tone mapping, square frame."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for backend in ("METAL", "OPTIX", "CUDA", "HIP"):
        try:
            prefs.compute_device_type = backend
            prefs.get_devices()
            if any(d.type != "CPU" for d in prefs.devices):
                for d in prefs.devices:
                    d.use = True
                scene.cycles.device = "GPU"
                break
        except TypeError:
            continue
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x = scene.render.resolution_y = size
    scene.view_settings.view_transform = "AgX"
    for look in ("AgX - Medium Low Contrast", "Medium Low Contrast"):
        try:
            scene.view_settings.look = look
            break
        except TypeError:
            continue
    scene.render.filepath = out


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default="//promo.png")
    parser.add_argument("--size", type=int, default=2048)
    parser.add_argument("--samples", type=int, default=256)
    parser.add_argument("--legend1", default="", help="text or .svg for the first hero")
    parser.add_argument("--legend2", default="", help="text or .svg for the second hero")
    args = parser.parse_args(argv)
    clear_scene()
    build_scene([args.legend1, args.legend2])
    configure_render(args.out, args.size, args.samples)
    bpy.ops.render.render(write_still=True)


main()
