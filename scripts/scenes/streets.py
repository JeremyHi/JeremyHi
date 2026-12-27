"""Offline bake of the drivable street network into assets/scenes/streets.json.

    python scripts/scenes/streets.py osm-roads.json cscl.json jersey.json coast.json

osm-roads.json is an Overpass response for highway ways (out body geom) and
highway=traffic_signals nodes. Run after city_model.py: the FDR ramps are
added to city.json. cscl.json is the NYC Street Centerline
(data.cityofnewyork.us/resource/inkn-q76z.json), used to check directions.
jersey.json and coast.json are
Overpass responses for buildings with heights and natural=coastline around
Exchange Place and Newport, for the far bank of the Hudson.
Run manhattan.mjs last. It drops Brooklyn and Jersey City again.
Coordinates are tenths of a metre in the same grid as city.json.
"""
import heapq
import json
import math
import sys
from collections import Counter, defaultdict

from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon, shape
from shapely.ops import unary_union

ORIGIN = -73.99744, 40.7015
SCALE = 84400, 111100
BOX = -1680, -640, 1240, 1980  # x0, z0, x1, z1 with modelled ground
LANES = {'motorway': 3, 'motorway_link': 1, 'trunk': 2, 'trunk_link': 1, 'primary': 2, 'secondary': 2}
MPH = .44704

elements = json.load(open(sys.argv[1]))['elements']
model = json.load(open('assets/scenes/city.json'))
raised = unary_union([Polygon([(r[i]/10, r[i+1]/10) for i in range(0, len(r), 2)]).buffer(0)
                      for r in model['ground']['parapet']])


def metres(p):
    return (p['lon']-ORIGIN[0])*SCALE[0], (p['lat']-ORIGIN[1])*SCALE[1]


def inside(p):
    return BOX[0] < p[0] < BOX[2] and BOX[1] < p[1] < BOX[3]


signals = {e['id'] for e in elements if e['type'] == 'node'}
ways = [e for e in elements if e['type'] == 'way' and e['tags'].get('oneway') != 'reversible'
        and e['tags'].get('access') not in ('no', 'private')]
uses = Counter()
for way in ways:
    ids = way['nodes']
    uses.update(ids)
    uses.update([ids[0], ids[-1]])

edges = []
for way in ways:
    tags, ids, points = way['tags'], way['nodes'], [metres(p) for p in way['geometry']]
    name, kind = tags.get('name', ''), tags['highway']
    # The two suspension bridges are modelled below, on their own decks.
    if 'Brooklyn Bridge' in name or 'Manhattan Bridge' in name:
        continue
    if tags.get('tunnel') == 'yes' or int(tags.get('layer', 0)) < 0:
        level = 2
    else:
        # South Street runs beneath the FDR Drive, so the plan alone cannot
        # tell the two apart.
        level = int(tags.get('bridge') == 'yes' or int(tags.get('layer', 0)) > 0)
    oneway = tags.get('oneway')
    if oneway == '-1':
        ids, points = ids[::-1], points[::-1]
    single = oneway in ('yes', '-1') or kind == 'motorway'
    lanes = int(tags.get('lanes', LANES.get(kind, 1)*(1 if single else 2)).split(';')[0]
                if isinstance(tags.get('lanes'), str) else LANES.get(kind, 1)*(1 if single else 2))
    speed = float(tags.get('maxspeed', '20 mph').split()[0])*MPH
    start = 0
    for i in range(1, len(ids)):
        if uses[ids[i]] < 2 and i < len(ids)-1:
            continue
        part, nodes = points[start:i+1], (ids[start], ids[i])
        start = i
        if not all(map(inside, part)) or LineString(part).length < 1:
            continue
        up = level
        forward = lanes if single else max(1, lanes//2)
        edges.append([*nodes, up, forward, not single, speed, part, name])
        if not single:
            edges.append([*nodes[::-1], up, max(1, lanes-forward), True, speed, part[::-1], name])

# Heights. Viaducts sit on the surveyed deck; streets joining one climb to it
# at seven per cent.
DECK, STREET, GRADE = 9.93, 2.48, .07
climb = {n: DECK for e in edges if e[2] == 1 for n in e[:2]}
heap = [(-h, str(n), n) for n, h in climb.items()]
links = defaultdict(list)
for e in edges:
    if e[2] == 0:
        length = LineString(e[6]).length
        links[e[0]].append((e[1], length))
        links[e[1]].append((e[0], length))
heapq.heapify(heap)
while heap:
    h, _, n = heapq.heappop(heap)
    for other, length in links[n]:
        lower = -h-GRADE*length
        if lower > climb.get(other, STREET):
            climb[other] = lower
            heapq.heappush(heap, (-lower, str(other), other))

index, rows, ramps, seen = {}, [], [], set()
for a, b, level, lanes, two, speed, points, name in edges:
    line = LineString(points)
    if level == 0 and max(climb.get(a, 0), climb.get(b, 0)) > STREET+.05:
        line = line.segmentize(6)
    else:
        line = line.simplify(.15)
    path = []
    for p in line.coords:
        d = line.project(Point(p))
        y = DECK if level == 1 else -8 if level == 2 else max(
            STREET, climb.get(a, 0)-GRADE*d, climb.get(b, 0)-GRADE*(line.length-d))
        path += [round(p[0]*10), round(y*100), round(p[1]*10)]
    for node in (a, b):
        index.setdefault(node, len(index))
    rows.append([index[a], index[b], level, lanes, int(two), round(speed*100), path])
    outside = level == 1 and line.difference(raised.buffer(1)).length > 4
    if (outside or (level == 0 and max(path[1::3]) > STREET*100+15)) and (b, a) not in seen:
        seen.add((a, b))
        ramps.append([round(10*(3.3*lanes*(2 if two else 1)+1.6)), path])


def carriageway(origin, axis, ends, u, height, lanes, speed, to_brooklyn):
    """One direction of a suspension bridge, along its modelled deck."""
    span = list(range(ends[0], ends[1]+1, 15))
    path = []
    for t in span if to_brooklyn else span[::-1]:
        x, z = origin[0]+t*axis[0]-u*axis[1], origin[1]+t*axis[1]+u*axis[0]
        path += [round(x*10), round(height(t)*100), round(z*10)]
    n = len(index)
    index[f'span{n}a'], index[f'span{n}b'] = n, n+1
    rows.append([n, n+1, 3, lanes, 0, round(speed*MPH*100), path])


def brooklyn(t):
    if t < 0:
        return 36+max(-1, t/283)*5-max(0, (-t-283)/517)*18.5
    if t > 486:
        return 36-min(1, (t-486)/283)*5-max(0, (t-769)/411)*18.5
    return 36+7*(1-((t-243)/243)**2)


east = -74.8, 639.8
for side in (-1, 1):
    carriageway(east, (.6896, -.7242), (-790, 1170), side*7.9, lambda t: brooklyn(t)+.03, 2, 35, side < 0)
axis = .3912, -math.sqrt(1-.3912**2)
for side in (-1, 1):
    carriageway((589.8, 605), axis, (-870, 870), side*10.2, lambda t: 50.03-.000019*t*t, 2, 35, side < 0)
carriageway((589.8, 605), axis, (-870, 870), 0, lambda t: 43.69-.000019*t*t, 3, 35, False)
lit = sorted(index[n] for n in signals if n in index)

# Compare one-way directions against the city's own centreline.
city = []
for row in json.load(open(sys.argv[2])):
    if row.get('trafdir') in ('FT', 'TF') and row.get('rw_type') in ('1', '2'):
        for line in shape(row['the_geom']).geoms:
            pts = [((x-ORIGIN[0])*SCALE[0], (z-ORIGIN[1])*SCALE[1]) for x, z in line.coords]
            city.append(LineString(pts if row['trafdir'] == 'FT' else pts[::-1]))
tree, agree, total = STRtree(city), 0, 0
for e in edges:
    line = LineString(e[6])
    if e[4] or e[2] or line.length < 25:
        continue
    middle = line.interpolate(.5, normalized=True)
    near = city[tree.nearest(middle)]
    if near.distance(middle) > 5:
        continue
    def heading(l):
        d = l.project(middle)
        a, b = l.interpolate(max(0, d-5)), l.interpolate(d+5)
        n = math.hypot(b.x-a.x, b.y-a.y) or 1
        return (b.x-a.x)/n, (b.y-a.y)/n
    a, b = heading(line), heading(near)
    dot = a[0]*b[0]+a[1]*b[1]
    if abs(dot) > .8:
        total += 1
        agree += dot > 0
json.dump({'edges': rows, 'signals': lit}, open('assets/scenes/streets.json', 'w'), separators=(',', ':'))
# Jersey City as oriented boxes. Published heights replace two bad tags.
HEIGHTS = {'30 Hudson Street': 238, 'Jersey City Urby': 217}
towers = [[-3150, 1500, 34, 34, 271, 0]]  # 99 Hudson Street, untagged in OSM
for e in json.load(open(sys.argv[3]))['elements']:
    tags = e['tags']
    try:
        tall = float(tags.get('height', '0').replace('m', '').split()[0]) or 3.3*float(tags.get('building:levels', 0))
    except (ValueError, IndexError):
        continue
    tall = HEIGHTS.get(tags.get('name'), tall)
    outline = Polygon([metres(p) for p in e['geometry']]).buffer(0)
    if tall < 20 or outline.is_empty or outline.area < 250:
        continue
    corners = list(outline.minimum_rotated_rectangle.exterior.coords)
    w, d = (math.dist(corners[i], corners[i+1]) for i in (0, 1))
    angle = math.atan2(corners[1][1]-corners[0][1], corners[1][0]-corners[0][0])
    fill = min(1, math.sqrt(outline.area/(w*d)))
    towers.append([round(outline.centroid.x), round(outline.centroid.y), round(w*fill), round(d*fill), round(tall), round(angle*1000)])
coast = [LineString([metres(p) for p in e['geometry']]) for e in json.load(open(sys.argv[4]))['elements']]
bank = []
for z in range(-1300, 5400, 60):
    crossing = [p.x for line in coast for p in getattr(line.intersection(LineString([(-5400, z), (-2300, z)])), 'geoms',
                [line.intersection(LineString([(-5400, z), (-2300, z)]))]) if p.geom_type == 'Point']
    bank.append(round(max(crossing) if crossing else bank[-1] if bank else -3200))
model['ground']['jersey'] = {'towers': towers, 'bank': bank}
print(len(towers), 'Jersey City buildings, bank from', min(bank), 'to', max(bank))
# The ramps are geometry, so they travel with the city model.
model['ground']['ramps'] = ramps
json.dump(model, open('assets/scenes/city.json', 'w'), separators=(',', ':'))
length = sum(LineString(e[6]).length*e[3] for e in edges)
print(len(rows), 'directed edges', len(index), 'nodes', len(lit), 'signals', round(length/1000, 1), 'lane km',
      Counter(e[2] for e in rows), len(ramps), 'ramps')
print('one-way directions matching the city centreline: %d of %d' % (agree, total))
