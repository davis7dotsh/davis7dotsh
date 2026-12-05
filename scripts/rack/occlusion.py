"""Bake one linear ambient-light multiplier per rack vertex in headless Blender."""

from math import cos, pi, sin, sqrt
from pathlib import Path
from struct import iter_unpack, unpack

from mathutils import Vector
from mathutils.bvhtree import BVHTree


def hemisphere(count):
    # Project a uniform sunflower disk onto the hemisphere for cosine weighting.
    # Keeping the pattern fixed across a flat panel avoids speckling the finish.
    for i in range(count):
        r2 = (i + 0.5) / count
        angle = i * pi * (3 - sqrt(5))
        yield Vector((sqrt(r2) * cos(angle), sqrt(r2) * sin(angle), sqrt(1 - r2)))


rays = list(hemisphere(40))
up = Vector((0, 0, 1))


def shade(cast, point, normal):
    if not normal.length_squared:
        return 255
    normal.normalize()
    # Work in millimeters. Start just clear of the printed faceplate decals.
    origin = point + normal * 0.35
    rotation = up.rotation_difference(normal)
    blocked = 0.0
    for ray in rays:
        distance = cast(origin, rotation @ ray, 240.0)[3]
        if distance is not None:
            # Tight contact shadows fade smoothly across the deeper shelves.
            blocked += (1 - distance / 240) / (1 + distance / 48)
    return round(255 * (1 - 0.82 * blocked / len(rays)))


with Path("surface.bin").open("rb") as source:
    vertices, triangles = unpack("<II", source.read(8))
    positions = [Vector(p) for p in iter_unpack("<fff", source.read(vertices * 12))]
    normals = [Vector(n) for n in iter_unpack("<fff", source.read(vertices * 12))]
    faces = list(iter_unpack("<III", source.read(triangles * 12)))
    variants = source.read()

if len(variants) != vertices or any(v > 2 for v in variants):
    raise ValueError("Expected one variant byte (0, 1 or 2) per vertex")

# Shared geometry uses the eero layout. Only the laptop sees the alternate
# occluders, so the two overlapping top-shelf arrangements never shade each other.
result = bytearray(vertices)
for laptop in (False, True):
    if laptop and 2 not in variants:
        continue
    hidden = 1 if laptop else 2
    visible = [face for face in faces if variants[face[0]] != hidden]
    cast = BVHTree.FromPolygons(positions, visible, all_triangles=True).ray_cast
    for i, variant in enumerate(variants):
        if (variant == 2) == laptop:
            result[i] = shade(cast, positions[i], normals[i])
            if i % 50000 == 0:
                print(f"Baking vertex {i:,} of {vertices:,}", flush=True)

Path("out").mkdir(exist_ok=True)
Path("out/ao.bin").write_bytes(result)
print(f"Baked {vertices:,} vertices across {triangles:,} triangles")
