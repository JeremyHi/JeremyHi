"""Offline footprint bake for pier.mjs. Uses Shapely 2.2.0 (GEOS 3.14.1)."""
import json
import math
import sys
from statistics import median

from shapely import (get_parts, MultiPolygon, Polygon, box, constrained_delaunay_triangles,
                     maximum_inscribed_circle, orient_polygons, union_all)
from shapely.affinity import rotate

GRID = 20  # encoded units per metre


def roof_support(shape, angle, width, depth):
    """Fit the upper stories and equipment over solid roof, clear of courtyards."""
    local = rotate(shape, -angle, origin=(0, 0), use_radians=True)
    anchors = [(0, 0), local.centroid.coords[0], local.representative_point().coords[0],
               maximum_inscribed_circle(local, tolerance=1).coords[0]]
    best = 0
    for x, z in anchors:
        x, z = round(x), round(z)
        lo, hi = 0, 1
        for _ in range(10):
            scale = (lo + hi) / 2
            u, v = width * scale / 2, depth * scale / 2
            if local.covers(box(x-u, z-v, x+u, z+v)):
                lo = scale
            else:
                hi = scale
        if lo > best:
            best, result = lo, [x, z, int(width*lo), int(depth*lo)]
        if best > .998:
            break
    if not best or min(result[2:]) < 1:
        raise ValueError('No supported rooftop')
    return result


def pack(row, parts):
    bin_id, x, z, _, width, depth, angle, *_ = row
    raw = MultiPolygon([Polygon(outer, holes) for outer, *holes in parts])
    if not raw.is_valid:
        raise ValueError(f'Invalid NYC geometry for {bin_id}')
    def quantize(ring):
        return [(round((u-x)*GRID), round((v-z)*GRID)) for u,v in ring.coords[:-1]]
    shape = orient_polygons(MultiPolygon([
        Polygon(quantize(p.exterior), [quantize(h) for h in p.interiors])
        for p in get_parts(raw.simplify(1/GRID, preserve_topology=True))
    ]))
    if not shape.is_valid or shape.is_empty:
        raise ValueError(f'Invalid snapped rings for {bin_id}')
    lengths, points, indices, faces = [], [], [], []
    for poly in shape.geoms:
        lookup = {}
        for ring in [poly.exterior, *poly.interiors]:
            lengths.append(len(ring.coords)-1)
            for point in ring.coords[:-1]:
                lookup[point] = len(points)
                points.append(point)
        for triangle in constrained_delaunay_triangles(poly).geoms:
            faces.append(triangle)
            indices.extend(lookup[v] for v in orient_polygons(triangle).exterior.coords[:-1])
    if not union_all(faces).equals(shape) or sum(t.area for t in faces) != shape.area:
        raise ValueError(f'Roof triangles do not tile {bin_id}')
    def restore(ring):
        return [(x+u/GRID,z+v/GRID) for u,v in ring.coords]
    rebuilt = MultiPolygon([Polygon(restore(p.exterior), [restore(h) for h in p.interiors])
                            for p in shape.geoms])
    overlap = raw.intersection(rebuilt).area / raw.union(rebuilt).area
    if overlap < .98:
        raise ValueError(f'Footprint precision loss for {bin_id}: {overlap}')
    support = roof_support(shape, angle*.001, width*GRID, depth*GRID)
    coords = [int(v) for p in points for v in p]
    return row + support + [len(lengths)] + lengths + coords + indices, overlap


if __name__ == '__main__':
    rows = json.load(sys.stdin)
    if not rows or len({row[0] for row, _ in rows}) != len(rows):
        raise ValueError('Empty or duplicate NYC building IDs')
    model, scores = zip(*(pack(row, parts) for row, parts in rows))
    print(f'Median footprint overlap {median(scores):.3%}, minimum {min(scores):.3%}', file=sys.stderr)
    json.dump(model, sys.stdout, separators=(',', ':'))
