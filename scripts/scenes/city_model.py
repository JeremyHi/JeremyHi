"""Offline bake of assets/scenes/city.json from surveyed and open data.

    python3 -m venv env && env/bin/pip install shapely==2.2.0 pyproj numpy mapbox-earcut
    env/bin/python scripts/scenes/city_model.py DATA_DIR

DATA_DIR holds saved responses. Nothing here runs in the browser or in CI.
  DA12_3D_Buildings_Merged.gml, DA19_3D_Buildings_Merged.gml
      NYC 3-D Building Model (tnru-abg2), CityGML LoD2, 2014 aerial survey
  footprints, pluto, landmarks, roadbed, parks, hydro, piers, transport,
  forestry (.json)
      NYC Open Data 5zhs-2jue, 64uk-42ks, gpmc-yuvp, i36f-5ih7, y6ja-fw4f,
      pjs3-c3z5, 6hbv-tek4, r9cu-9r7b and hn5i-inap around the scene
  parks-properties.json (optional)
      NYC Parks Properties enfh-gkve, used to keep inventoried trees in
      The Battery, City Hall Park, Columbus Park, Washington Market Park,
      Bowling Green, Battery Park City and Duane Park
  green-roofs.json (optional)
      NYC OTI NYC_Buildings_with_Green_Roofs FeatureServer, joined by BIN.
      HEIGHTROOF is feet; Asset_Area is square feet.
  osm.json
      Overpass `out tags geom` for building and building:part. (c) OpenStreetMap
      contributors, ODbL. Used for towers finished after the 2014 survey.

Run streets.py and then manhattan.mjs afterwards. The last one keeps Manhattan
and drops both far banks, which this bake still includes.

Positions are decimetres on the pier.json grid: east, up, north of Pier 1.
"""
import colorsys
import json
import math
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

import mapbox_earcut as earcut
import numpy as np
from pyproj import Transformer
from shapely import (LineString, MultiPolygon, Point, Polygon, box, constrained_delaunay_triangles,
                     get_parts, make_valid, orient_polygons, union_all)
from shapely.strtree import STRtree

data = Path(sys.argv[1]) if __name__ == "__main__" else None
FOOT = .3048006
load = lambda name: json.loads((data/(name+'.json')).read_text())


def local(lon, lat):
    return (lon+73.99744)*84400, (lat-40.7015)*111100


def shape(geometry):
    polygons = geometry['coordinates']
    if geometry['type'] == 'Polygon':
        polygons = [polygons]
    return make_valid(MultiPolygon([Polygon([local(*p[:2]) for p in rings[0]],
        [[local(*p[:2]) for p in hole] for hole in rings[1:]]) for rings in polygons]))


def survey(path):
    """Read wall and roof polygons for every building near the scene."""
    project = Transformer.from_crs(2263, 4326, always_xy=True)
    building = re.compile(rb'<bldg:Building .*?</bldg:Building>', re.S)
    surface = re.compile(rb'<bldg:(Roof|Wall)Surface.*?</bldg:\1Surface>', re.S)
    polygon = re.compile(rb'<gml:Polygon.*?</gml:Polygon>', re.S)
    ring = re.compile(rb'<gml:posList[^>]*>([^<]+)</gml:posList>')
    number = re.compile(rb'name="BIN">\s*<gen:value>(\d+)')
    model, rest = defaultdict(list), b''
    with open(path, 'rb') as source:
        while chunk := source.read(1 << 25):
            rest += chunk
            end = 0
            for match in building.finditer(rest):
                end, text = match.end(), match.group()
                first, key = ring.search(text), number.search(text)
                if not first or not key:
                    continue
                x, y = map(float, first.group(1).split()[:2])
                if not (976500 < x < 994000 and 189000 < y < 206500):
                    continue
                for s in surface.finditer(text):
                    for p in polygon.finditer(s.group()):
                        rings = []
                        for r in ring.findall(p.group()):
                            a = np.array(r.split(), float).reshape(-1, 3)
                            lon, lat = project.transform(a[:, 0], a[:, 1])
                            u, v = local(np.array(lon), np.array(lat))
                            rings.append(np.c_[u, a[:, 2]*FOOT, v])
                        model[int(key.group(1))].append((s.group(1)[:1].decode(), rings))
            rest = rest[end:]
    return dict(model)


def surveyed():
    # Parsing 2 GB of XML takes a minute. Keep the result beside the sources.
    import pickle
    cache = data/'survey.pickle'
    if not cache.exists():
        model = survey(data/'DA19_3D_Buildings_Merged.gml')
        model.update(survey(data/'DA12_3D_Buildings_Merged.gml'))
        cache.write_bytes(pickle.dumps(model))
    return pickle.loads(cache.read_bytes())


# Façades. Archetype, stone or metal, glass, bay in metres. Archetypes set
# proportions: P punched masonry, V continuous piers, R ribbons, G deep grid,
# C curtain wall, M dark Miesian, A apartments with slab edges, B blank.
KNOWN = {
    1000005: 'G b9bcbd 7d858a 3.05 recess=.85', 1000006: 'V b8bcae 757a78 2.82', 1000007: 'P b99a77 8b969a 2.7 home=1',
    1000016: 'P 9a7d62 60666a 3.4', 1000018: 'C 3c4140 7c8a84 1.5', 1000020: 'C 9aa7ad a5c0cc 1.5 coat=.38',
    1000021: 'V 2c2a28 5a5753 1.5', 1000023: 'C 2d414c 6f93a8 1.5', 1000025: 'P aaa69d 7e878a 2.9', 1000027: 'G a8a69e 7b8588 1.6',
    1000029: 'C 66757c 8fa7b3 1.5', 1000038: 'V c9bfa6 7e878a 2.6', 1000041: 'C 1d1f22 5b6670 1.6', 1000044: 'P e4dcba 7e878a 2.8',
    1000045: 'P d3cbb4 7e878a 3', 1000047: 'P b3916d 7e878a 2.6', 1000057: 'G b49c8a 7f9dab 1.6 roof=copper', 1000058: 'C 8a8f90 a9c2c6 1.8',
    1000059: 'G b59f8c 7f9dab 1.6 roof=copper', 1000060: 'G b59f8c 7f9dab 1.6 roof=copper', 1000793: 'P 8b7f74 7e878a 2.9 home=1',
    1000794: 'P b5a99a 7e878a 2.9 home=1', 1000802: 'P c4b89f 7e878a 2.6', 1000803: 'P b8a080 7e878a 2.6', 1000804: 'R 8d5b47 71828a 1.5',
    1000807: 'C 4d595c 7d9296 1.5', 1000808: 'P cfc8b6 7e878a 2.7', 1000810: 'P e2dabd 7e878a 2.7', 1000811: 'P cbc0a8 7e878a 2.8',
    1000813: 'P b9ae9b 7e878a 2.7', 1000815: 'V d6cdb9 6d7478 2.1', 1000816: 'P d8d2c2 7e878a 2.8', 1000817: 'V 8e8f8c 6d7478 1.6',
    1000819: 'P bfae91 7e878a 2.6', 1000821: 'V 4b4a48 5c6266 1.5', 1000825: 'P c7cbb8 7e878a 2.7', 1000826: 'P a89b89 7e878a 2.6 home=1',
    1000828: 'P b8a98f 7e878a 2.7 home=1', 1000829: 'P a08769 7e878a 2.7 home=1', 1000830: 'V ddd8c4 737a7c 2.5', 1000831: 'P b7a589 7e878a 2.6',
    1000832: 'G 9a9a95 717a7e 1.6', 1000833: 'P b89d80 7e878a 2.6', 1000849: 'P cdc3ac 7e878a 2.7', 1000855: 'P 8f5a48 71828a 2.2',
    1000859: 'G 8f8a80 6c757a 1.6 home=1', 1000863: 'C 55585a 7d8a90 1.5', 1000864: 'V 343337 5b6166 1.5 home=1', 1000865: 'P b09a7c 7e878a 2.7',
    1000867: 'R b59a90 6f9dce 1.45', 1000868: 'C 3e4a52 86a2b2 1.42', 1000871: 'P d9d0ba 7e878a 2.96', 1000872: 'C 8d9497 8ba0aa 1.5',
    1000874: 'C 2f4f4e 79bab2 1.5 coat=.2', 1000875: 'C 48555e 7d95a3 1.5', 1000876: 'G dfe0dc 6d7d88 4.4 aperture=.88,.60', 1000880: 'C 424a4d 73868c 1.5',
    1000881: 'P a79a88 7e878a 2.6', 1001004: 'R c3c5c6 7ba0ce 1.5 roof=slate', 1001005: 'P c2b79f 7e878a 2.7', 1001007: 'V cbbda4 747b7d 2.35 flood=1',
    1001014: 'P b9a88d 7e878a 2.7 home=1', 1001015: 'P cfc3a8 7e878a 2.8', 1001017: 'P c8b99c 7e878a 2.7', 1001018: 'P cdbf9f 7e878a 2.6 roof=copper',
    1001021: 'C b4bcc0 93a6b1 1.48', 1001022: 'P dfdeca 7e878a 2.7', 1001023: 'P d2c8b0 7e878a 2.7', 1001024: 'P d7d1b7 7e878a 2.7',
    1001025: 'P c8c3b6 7e878a 2.7 roof=stone', 1001026: 'P cfc5ae 7e878a 2.7', 1001027: 'M 1c1b1a 7a6b58 1.5', 1001029: 'P d3cbb8 7e878a 2.6',
    1001031: 'P cfc6b0 7e878a 2.7', 1001061: 'P 9a7a62 7e878a 2.6', 1001068: 'R 1e1d1d 5f6162 1.6', 1001069: 'G c4c4a2 71797c 1.6',
    1001084: 'P d9d3c0 7e878a 2.5 roof=copper', 1001109: 'P bfb194 7e878a 2.4', 1001115: 'P b69c7e 7e878a 2.6', 1001126: 'P b08a68 7e878a 2.6',
    1001127: 'P b4906e 7e878a 2.6', 1001134: 'C 24262a 63707a 1.5 home=1', 1001135: 'C 26282b 6f7c84 1.5 home=1', 1001137: 'R b0aca6 7d8e92 1.5',
    1001162: 'P 9c9784 6f828a 1.9', 1001163: 'C 6d7b70 93aa9c 1.5', 1001167: 'P b8a283 7e878a 2.6', 1001186: 'G 8f9494 6f7a7e 1.6',
    1001227: 'V e3dac6 6d7478 3.6', 1001228: 'P b58d68 7e878a 2.7', 1001241: 'P d2c5a3 7e878a 2.6', 1001244: 'C 8e9294 a3b1b8 1.6',
    1001245: 'G 9aa0a2 76858c 1.6', 1001249: 'P cdbba0 7e878a 2.6 roof=copper', 1001290: 'P 9b6a50 7e878a 2.6 home=1', 1001389: 'V d9d5c8 5c6164 3.4',
    1001394: 'P dcd3bf 7e878a 2.8', 1001408: 'C 7d8789 8fa3a9 1.5', 1001416: 'C 7f9390 a6c0ba 1.5', 1001572: 'P a2624a 7e878a 2.7',
    1001650: 'P a2866f 7e878a 2.7 home=1', 1001674: 'G b7b5ae 4c5154 1.5', 1001677: 'P dcd5c4 7e878a 2.8 roof=gold', 1002192: 'P a98562 7e878a 2.7',
    1066031: 'P 8e8075 65706f 1.7', 1075618: 'P a9a29a 6f828a 1.8', 1075702: 'V 1c1c1f 4a4d52 1.5', 1078985: 'P 8d857a 7e878a 2.5',
    1078988: 'P c9bfa9 7e878a 2.7', 1079043: 'G 9aa0a0 6e7c82 1.6', 1079063: 'P c9bda4 7e878a 2.7', 1082634: 'P ceb7aa 7e878a 2.7',
    1082759: 'C 202226 59656d 1.6', 1082816: 'G b99f8c 77909c 1.6', 1083094: 'P cbc3b3 7e878a 2.5', 1083346: 'V d4c8b2 6f7d8c 1.44',
    1085517: 'B b59683 7e878a 3', 1085789: 'P b59a80 86959c 2.2 home=1', 1085931: 'P a18172 86959c 2.5 home=1', 1085950: 'G 8a8d90 7690a0 1.6 home=1',
    1086256: 'P b79b80 86959c 2.6 home=1', 1086510: 'C 8b9ba8 b1c6d4 1.52 coat=.32', 1087146: 'P b5967a 86959c 2.6 home=1',
    1087167: 'V dcd5b9 747c7c 2.4 roof=copper flood=1', 1087217: 'G b49c8a 7f9dab 1.6 roof=copper', 1087239: 'C 8494a0 a6bdc9 1.5 coat=.27',
    1087243: 'P c08a5c 7e878a 2.6 home=1', 1087484: 'G 7f7368 6c757a 1.6', 1087618: 'C 55626a 88a0ae 1.6', 1087700: 'C 415a5e 6f9298 1.5',
    1087763: 'P cfc8bb 7e8a90 2.6', 1087947: 'P bdb7ab 8a98a0 2.4 home=1', 1087954: 'C 1f2124 5e6b75 1.6 home=1', 1088442: 'C 4d5962 8398a6 1.5 home=1',
    1088795: 'C 9aa9b2 c3d3dc 1.52 coat=.36', 1088797: 'C 8f9da6 b4c6d1 1.52 coat=.3', 1088815: 'C 76716a 8a979c 1.6', 1088967: 'C 5b6469 8596a0 1.6',
    1089428: 'P dcd5b9 7c868a 2.5 home=1', 1089698: 'C 9aa9b0 b0c5cf 1.6 coat=.3 home=1', 1090115: 'C 6f7579 93a3ac 1.5 home=1',
    1090192: 'C 74868d a2b8c1 1.6 coat=.28 home=1', 1090257: 'A b9b7b1 8ba0a8 1.6', 1090475: 'P ded8ca 86959c 2.7 home=1',
    1090562: 'P 45423d 7a8488 3.2 home=1 aperture=.72,.74', 1090832: 'C 75868e 9db1ba 1.6 home=1 coat=.26', 1090860: 'C 6c777d 9cafb8 1.6 home=1',
    1090972: 'C 8596a0 a9bfca 1.6 home=1 coat=.28', 1091905: 'C 6d7a81 93a7b1 1.6 home=1', 1088646: 'A c6c6c2 9ab0ba 1.6',
}
# Built by hand in src/city.ts: the ferry terminals, Pier 17, One World Trade
# Center's spire, 55 Water Street's ribs and the folds of 8 Spruce Street.
# 56 Leonard Street was still a building site in both surveys.
HEIGHTS = {1088646: 250}
MODELLED = {1085792, 1000003, 1090548, 1090738, 1088469, 1083346, 1087485, 1087760}
ARCH = {  # aperture w, h, recess, coat, fin, home, curtain, scan, metres
    'P': (.46, .56, .30, .055, 0, 0, 0), 'V': (.50, .965, .42, .085, 0, 0, 0), 'R': (.985, .50, .13, .14, 0, 0, 0),
    'G': (.76, .64, .42, .10, 0, 0, 0), 'C': (.955, .76, .07, .23, .09, 0, 1), 'M': (.95, .72, .09, .10, .2, 0, 1),
    'A': (.90, .79, .55, .12, 0, 1, 0), 'B': (0, 0, .1, .05, 0, 0, 0),
}
CSS = dict(lightgray='#d3d3d3', black='#1c1c1e', white='#e6e6e2', gray='#808080', grey='#808080', beige='#d9d2b8',
           brown='#7a4e38', red='#94513f', tan='#c4a987', silver='#b9bdbf', darkgray='#6b6b6b', blue='#6a86a0')


def linear(text):
    text = CSS.get(text.lower(), text).lstrip('#')
    if len(text) == 3:
        text = ''.join(c*2 for c in text)
    return [round((int(text[i:i+2], 16)/255)**2.2, 3) for i in (0, 2, 4)]


def tint(text):
    """Transmission of a coated pane, from the hue it shows by day."""
    c = [int(text.lstrip('#')[i:i+2], 16)/255 for i in (0, 2, 4)]
    return [round(v/max(c)*(.58+.38*max(c)), 3) for v in c]


def style(bin_id, year, height, lot, osm, landmark):
    """[wall rgb, glass rgb, w, h, recess, coat, fin, home, curtain, scan, metres, bay, roof, flood]"""
    spread = lambda salt: (math.sin(bin_id*salt)*43758.5453) % 1
    home = str(lot.get('bldgclass', ''))[:1] in 'ABCDNR' or lot.get('bldgclass') in ('H8',)
    if lot.get('bldgclass', '')[:2] in ('RB', 'RC', 'RA', 'RK'):
        home = False
    if spec := KNOWN.get(bin_id):
        arch, wall, glass, bay, *rest = spec.split()
        extra = dict(item.split('=') for item in rest)
    else:
        extra, material = {}, (landmark.get('mat_prim') or '').lower()
        colour, kind = osm.get('building:colour'), osm.get('building:material', '')
        if colour and not re.fullmatch(r'#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?', colour) and colour.lower() not in CSS:
            colour = None
        if kind == 'glass' or (year >= 1985 and height > 60 and not kind and not home):
            arch = 'C'
            wall = colour or ['#4c5960', '#5e666a', '#3a4348', '#6d7a80', '#4a5550', '#5a534c'][int(spread(4.2)*6)]
            glass = ['8ea3ae', '7f9aa6', '86a39a', '9aa8ae', '8a8478'][int(spread(9.4)*5)]
            bay = 1.42+spread(6.1)*.22
        elif year >= 1955 and height > 45 and not home:
            arch = 'G'
            wall = colour or ['#a5a298', '#8f8b83', '#b3ada0', '#77736c', '#9a9184', '#8b8680'][int(spread(4.2)*6)]
            glass = ['74808a', '6e7c84', '7a8684', '708090'][int(spread(9.4)*4)]
            bay = 1.48+spread(6.1)*.28
        else:
            if 'brown' in material:
                wall = '#80665a'
            elif 'cast' in material or 'marble' in material:
                wall = '#dcd6c4'
            elif any(m in material for m in ('limestone', 'granite', 'terra', 'stone')):
                wall = ['#cbc1aa', '#d2c8b2', '#c4b89a', '#bfb49a'][int(spread(8.1)*4)]
            elif 'brick' in material or kind == 'brick' or height < 40:
                wall = ['#8f6353', '#9b7260', '#86604f', '#b3977a', '#a78672', '#9a6a52'][int(spread(12.9)*6)]
            else:
                wall = ['#b9a68a', '#c6b99e', '#a8886a', '#b39b80', '#c2b49a', '#a89078'][int(spread(12.9)*6)]
            glass = ['7e878a', '768288', '848078', '7a8680', '808890'][int(spread(9.4)*5)]
            bay = 2.3+spread(7.7)*.7
            arch = 'P'
            wall = colour or wall
    w, h, recess, coat, fin, lived, curtain = ARCH[arch]
    if arch == 'P' and bin_id not in KNOWN:
        w, h = .40+.16*spread(3.1), .50+.12*spread(5.7)
    if 'aperture' in extra:
        w, h = map(float, extra['aperture'].split(','))
    rgb = linear(wall)
    hue, saturation, value = colorsys.rgb_to_hsv(*rgb)
    masonry = arch in 'PB' and saturation > .38
    scan, metres = (1, 2.6) if masonry else (3, 1.8) if arch in 'RG' else (2, 2.7) if arch == 'A' else (0, 6)
    roof = ['', 'copper', 'gold', 'slate', 'stone'].index(extra.get('roof', ''))
    rgb = [round(c*.8, 3) for c in rgb]  # weathered, and out of the clip
    if masonry:
        # The brick scan carries its own colour. Keep the tint restrained.
        grey = sum(rgb)/3
        rgb = [round(grey+(c-grey)*.62, 3) for c in rgb]
    home_flag = int(extra.get('home', lived if bin_id in KNOWN else max(lived, int(home))))
    return finish(bin_id, year, [*rgb, *tint(glass), round(w, 3), round(h, 3), float(extra.get('recess', recess)),
            float(extra.get('coat', coat)), fin, home_flag, curtain,
            scan, metres, round(float(bay), 2), roof, int(extra.get('flood', 0))], bin_id in KNOWN)


def finish(bin_id, year, style, known=False):
    """Restrained era and use variation so neighbouring mid-rises do not share one grid."""
    s = list(style)
    spread = lambda salt: (math.sin(bin_id*salt)*43758.5453) % 1
    clamp = lambda v, lo, hi: max(lo, min(hi, v))
    home, curtain, scan = s[11], s[12], s[13]
    # Keep researched landmark colour, but still break identical glass and bay repeats.
    if curtain:
        glass = [(.62, .74, .82), (.58, .72, .70), (.70, .76, .80), (.66, .62, .54), (.64, .73, .78)]
        mix = .28 if known else .46
        s[6] = round(clamp(s[6]+(spread(3.1)-.5)*(.03 if known else .05), .90, .985), 3)
        s[7] = round(clamp(s[7]+(spread(5.7)-.5)*(.05 if known else .09), .68, .84), 3)
        s[15] = round(clamp(s[15]+(spread(7.7)-.5)*(.10 if known else .20), 1.38, 1.70), 2)
        s[10] = round(clamp(s[10]+(spread(2.4)-.5)*.04, .04, .22), 3)
    elif scan == 3 or (year >= 1955 and not home and s[6] > .68):
        glass = [(.64, .70, .74), (.60, .68, .74), (.68, .72, .74), (.62, .66, .70)]
        mix = .30 if known else .50
        s[6] = round(clamp(s[6]+(spread(3.1)-.5)*(.06 if known else .12), .66, .86), 3)
        s[7] = round(clamp(s[7]+(spread(5.7)-.5)*(.06 if known else .12), .54, .74), 3)
        s[15] = round(clamp(s[15]+(spread(7.7)-.5)*(.12 if known else .26), 1.42, 1.88), 2)
    else:
        glass = [(.70, .74, .76), (.66, .70, .72), (.72, .73, .70), (.64, .69, .73), (.74, .76, .74)]
        if home:
            glass = [(.70, .76, .78), (.68, .74, .73), (.74, .77, .76), (.66, .72, .75)]
        mix = .22 if known else .48
        if known:
            s[6] = round(clamp(s[6]+(spread(3.1)-.5)*.05, .38, .62), 3)
            s[7] = round(clamp(s[7]+(spread(5.7)-.5)*.05, .48, .66), 3)
            s[15] = round(clamp(s[15]+(spread(7.7)-.5)*.16, 2.15, 3.20), 2)
        else:
            s[6] = round(clamp(.40+.16*spread(3.1), .38, .58), 3)
            s[7] = round(clamp(.50+.12*spread(5.7), .48, .64), 3)
            s[15] = round(clamp(s[15]+(spread(7.7)-.5)*.34, 2.15, 3.15), 2)
        if not curtain and scan in (0, 1):
            warm = (spread(12.9)-.5)*(.06 if known else .11)
            s[0] = round(clamp(s[0]*(1+warm), 0, 1), 3)
            s[1] = round(clamp(s[1]*(1+warm*.35), 0, 1), 3)
            s[2] = round(clamp(s[2]*(1-warm*.45), 0, 1), 3)
            family = [(1.08, 1.04, .96), (1.05, .98, .90), (.94, .94, .93), (1.09, .97, .88),
                      (.97, .99, 1.02), (1.02, 1.00, .95)][int(spread(8.1)*6)]
            strength = .55 if known else 1
            s[0] = round(clamp(s[0]*(1+(family[0]-1)*strength), 0, 1), 3)
            s[1] = round(clamp(s[1]*(1+(family[1]-1)*strength), 0, 1), 3)
            s[2] = round(clamp(s[2]*(1+(family[2]-1)*strength), 0, 1), 3)
            s[8] = round(clamp(s[8]+(spread(6.6)-.5)*(.06 if known else .12), .12, .92), 3)
    g = glass[int(spread(9.4)*len(glass))]
    generic = abs(s[3]-.717)+abs(s[4]-.769)+abs(s[5]-.786) < .02
    mix = .82 if generic and not known else mix
    jitter = lambda salt: (spread(salt)-.5)*.03
    s[3] = round(clamp(s[3]*(1-mix)+g[0]*mix+jitter(1.7), 0, 1), 3)
    s[4] = round(clamp(s[4]*(1-mix)+g[1]*mix+jitter(2.9), 0, 1), 3)
    s[5] = round(clamp(s[5]*(1-mix)+g[2]*mix+jitter(4.3), 0, 1), 3)
    return s


def triangles(rings):
    """Triangulate a planar polygon with holes in its own plane."""
    rings = [r[:-1] if np.allclose(r[0], r[-1]) else r for r in rings]
    rings = [r for r in rings if len(r) > 2]
    if not rings:
        return None
    r = rings[0]
    normal = sum(np.cross(r[i]-r[0], r[(i+1) % len(r)]-r[0]) for i in range(1, len(r)))
    size = np.linalg.norm(normal)
    if size < .05:
        return None
    normal /= size
    drop = int(np.argmax(np.abs(normal)))
    points = np.concatenate(rings)
    flat = np.delete(points, drop, 1)
    index = earcut.triangulate_float64(flat, np.cumsum([len(r) for r in rings]).astype(np.uint32))
    out = []
    for i in range(0, len(index), 3):
        a, b, c = index[i:i+3]
        # Earcut loses the winding. Restore it from the surveyed normal.
        out.append((a, b, c) if np.dot(np.cross(points[b]-points[a], points[c]-points[a]), normal) > 0 else (a, c, b))
    return points, normal, out


def shell(faces, base):
    """Weld vertices. Returns flat decimetres and faces, walls before roofs."""
    lookup, points, walls, roofs = {}, [], [], []
    low = min(p[1] for _, rings in faces for p in rings[0])

    def vertex(p):
        # Sink the lowest course to street level under the flat ground plane.
        y = 0 if p[1] < max(low, base)+1.2 else p[1]
        key = (round(p[0]*10), round(y*10), round(p[2]*10))
        if key not in lookup:
            lookup[key] = len(lookup)
            points.append(key)
        return lookup[key]
    for _, rings in faces:
        if not (result := triangles(rings)):
            continue
        pts, normal, tris = result
        ids = [vertex(p) for p in pts]
        kept = [t for t in ([ids[i] for i in tri] for tri in tris) if len(set(t)) == 3]
        if kept:
            (walls if abs(normal[1]) < .35 else roofs).append([i for t in kept for i in t])
    return [c for p in points for c in p], walls, roofs


def floors(points, walls, storey, ground):
    """Fit storey height and datum so that setbacks fall on floor lines."""
    tops = Counter()
    for face in walls:
        ys = [points[3*i+1] for i in face]
        high = max(ys)
        rim = [(points[3*i], points[3*i+2]) for i in face if points[3*i+1] > high-3]
        if high-min(ys) > 20:
            tops[high] += max(1, max(math.dist(a, b) for a in rim for b in rim))
    if not tops:
        return storey, ground
    y = np.array(list(tops))/10
    w = np.array(list(tops.values()), float)
    w /= w.sum()
    best = (9, storey, ground)
    for scale in np.linspace(.93, 1.07, 113):
        rise = storey*scale
        # The weighted circular mean gives the best datum for this height.
        turn = np.angle((w*np.exp(2j*np.pi*y/rise)).sum())/(2*np.pi)
        off = y/rise-turn
        cost = (w*(off-np.round(off))**2).sum()+.05*(scale-1)**2
        if cost < best[0]:
            best = cost, rise, (turn % 1)*rise
    return best[1:]


def extrude(area, low, top, roof=None, rise=0):
    """Faces for one prismatic part, optionally with a pyramid on top."""
    faces = []
    for p in get_parts(orient_polygons(area)):
        if p.geom_type != 'Polygon' or p.area < 2:
            continue
        for ring in [p.exterior, *p.interiors]:
            c = list(ring.coords)
            for (x, z), (X, Z) in zip(c, c[1:]):
                faces.append(('W', [np.array([[x, low, z], [x, top, z], [X, top, Z], [X, low, Z]], float)]))
        if roof == 'pyramidal' and rise:
            m, c = p.centroid, list(p.exterior.coords)
            for (x, z), (X, Z) in zip(c, c[1:]):
                faces.append(('R', [np.array([[x, top, z], [m.x, top+rise, m.y], [X, top, Z]], float)]))
        else:
            lift = lambda r: np.array([[x, top, z] for x, z in r.coords][::-1], float)
            faces.append(('R', [lift(p.exterior), *map(lift, p.interiors)]))
        if low > 6:
            faces.append(('R', [np.array([[x, low, z] for x, z in p.exterior.coords], float)]))
    return faces


def metres(value):
    match = re.match(r'\s*([\d.]+)\s*(\'|ft)?', str(value or ''))
    return float(match[1])*(.3048 if match[2] else 1) if match else None


# Species class stored as the fourth tree field. Crowns in waterfront.ts
# follow these silhouettes: 0 broadleaf/planetree, 1 honeylocust, 2 conifer,
# 3 ginkgo, 4 oak, 5 pear/zelkova.
MAJOR_PARKS = {
    'The Battery', 'City Hall Park', 'Columbus Park', 'Washington Market Park',
    'Bowling Green', 'Battery Park City', 'Duane Park',
}


def species_class(name):
    s = (name or '').lower()
    if any(k in s for k in ('pinus', 'juniper', 'picea', 'thuja', 'taxus', 'cedrus', 'abies')):
        return 2
    if 'ginkgo' in s:
        return 3
    if 'gleditsia' in s:
        return 1
    if 'quercus' in s:
        return 4
    if 'pyrus' in s or 'zelkova' in s:
        return 5
    return 0


def park_polygons(rows):
    """Named downtown park outlines in local metres, Manhattan only."""
    areas = []
    for row in rows or []:
        name = row.get('signname') or ''
        if name not in MAJOR_PARKS:
            continue
        if name == 'Columbus Park' and row.get('borough') not in (None, 'M', 'Manhattan'):
            continue
        geom = row.get('multipolygon')
        if not geom:
            continue
        areas.append(shape(geom))
    return union_all(areas) if areas else None


def green_roof_rows(raw):
    if isinstance(raw, dict) and 'features' in raw:
        return [f.get('attributes') or f for f in raw['features']]
    return list(raw or [])


def join_green_roofs(rows, shells):
    """Match OTI green-roof buildings to baked shells by BIN.

    HEIGHTROOF is feet above grade. When that height sits well below the
    shell roof the planting belongs on a setback, so the stored roof is
    the converted survey height rather than the tower top.
    """
    roofs = {int(s[0]): s[3] for s in shells}
    joined = {}
    for row in green_roof_rows(rows):
        try:
            bin_id = int(row.get('BIN') or 0)
        except (TypeError, ValueError):
            continue
        if bin_id not in roofs:
            continue
        height_ft = float(row.get('HEIGHTROOF') or 0)
        planted = round(height_ft*FOOT*10) if height_ft else roofs[bin_id]
        # Prefer the surveyed shell roof when the two measures agree.
        if abs(planted-roofs[bin_id]) <= 80:
            planted = roofs[bin_id]
        area = float(row.get('Asset_Area') or 0)
        area_class = 0 if area < 1500 else 1 if area < 5000 else 2
        prev = joined.get(bin_id)
        if not prev or area_class > prev[1]:
            joined[bin_id] = [bin_id, area_class, planted]
    return [joined[k] for k in sorted(joined)]


def select_trees(rows, river, near, parks=None, limit=2000):
    """Keep Forestry points, preferring shorefront and major downtown parks."""
    trees = []
    for r in rows:
        if r.get('tpstructure') != 'Full' or r.get('tpcondition') in ('Dead', 'Critical'):
            continue
        lon, lat = map(float, re.findall(r'-?[\d.]+', r.get('geometry') or '')[:2] or (0, 0))
        if not lon:
            loc = r.get('location') or {}
            coords = loc.get('coordinates') if isinstance(loc, dict) else None
            if not coords:
                continue
            lon, lat = map(float, coords[:2])
        x, z = local(lon, lat)
        dbh = float(r.get('dbh') or 0)
        if not 3 <= dbh < 60 or not near.contains(Point(x, z)):
            continue
        away = river.distance(Point(x, z))
        park = bool(parks and parks.contains(Point(x, z)))
        trees.append([round(x*10), round(z*10), round(dbh), species_class(r.get('genusspecies', '')),
                      round(away), park, dbh])
    shore = sorted((t for t in trees if t[4] < 110), key=lambda t: t[4])[:480]
    taken = {(t[0], t[1]) for t in shore}
    parks_kept = [t for t in trees if t[5] and (t[0], t[1]) not in taken]
    taken.update((t[0], t[1]) for t in parks_kept)
    front = [t for t in trees if t[4] < 150 and (t[0], t[1]) not in taken]
    taken.update((t[0], t[1]) for t in front)
    rest = sorted((t for t in trees if (t[0], t[1]) not in taken and (
        t[4] < 520 and t[6] > 9 or t[0] > -2500 and t[1] < 3300 and t[6] > 15 or t[6] > 19
    )), key=lambda t: -t[6]*(3 if t[4] < 420 else 1))
    kept = shore+parks_kept+front
    if len(kept) < limit:
        kept += rest[:limit-len(kept)]
    else:
        kept = kept[:limit]
        shore = [t for t in kept if t[4] < 110]
    return [t[:4] for t in kept], len(shore)


def main():
    model = surveyed()
    footprints = {int(r['bin']): r for r in load('footprints') if r.get('bin', '').isdigit()}
    lots = {int(float(r['bbl'])): r for r in load('pluto')}
    landmarks = {int(r['bin']): r for r in load('landmarks') if r.get('bin', '').isdigit()}
    elements = [e for e in load('osm')['elements'] if e['type'] == 'way' and len(e.get('geometry') or []) > 3]
    tagged, parts = {}, []
    for e in load('osm')['elements']:
        for b in e['tags'].get('nycdoitt:bin', '').split(';'):
            if b.strip().isdigit():
                tagged[int(b)] = e['tags']
    for e in elements:
        if 'building:part' in e['tags']:
            ring = [local(p['lon'], p['lat']) for p in e['geometry']]
            area = make_valid(Polygon(ring))
            if area.area > 2:
                parts.append((area, e['tags']))
    tree = STRtree([a for a, _ in parts])

    out, styles, sources = [], [], Counter()
    for bin_id, row in sorted(footprints.items()):
        if not row.get('height_roof'):
            continue
        area = shape(row['the_geom'])
        c = area.centroid
        height, ground = float(row['height_roof'])*.3048, float(row.get('ground_elevation') or 0)*.3048
        x, z = c.x, c.y
        # The far banks only appear from the bridges. Keep what stands out.
        bank = (z < 350 and x > max(-670, z*.59+138) and x < 1260 and (height > 38 or (z > -300 and area.area > 420 and height > 12)
                or (z > 40 and area.area > 260))) or (-220 <= x < 970 and z > 640 and (height > 34 or (z < 1400 and area.area > 420 and height > 12)))
        # What the opening camera can see from Pier 1.
        lat, lon = z/111100+40.7015, x/84400-73.99744
        scene = (40.699 < lat < 40.723 and -74.019 < lon < -73.992 and height > 4.6 and not (
            x > -220 or (x > -500 and z < 300) or (height < 32 and math.hypot(x, z) > 1400)))
        if bin_id in MODELLED or not (scene or bank):
            continue
        year = int(float(row.get('construction_year') or 1960))
        lot = lots.get(int(float(row.get('mappluto_bbl') or 0)), {})
        tags = tagged.get(bin_id, {})
        top = height+ground
        faces = model.get(bin_id)
        # A few footprints still carry the height of a half-built tower.
        mapped = HEIGHTS.get(bin_id) or metres(tags.get('height')) or 0
        if year >= 2013 and mapped > 1.4*height:
            height, top = mapped, mapped+ground
        known = max(p[:, 1].max() for _, r in faces for p in r) if faces else 0
        source = 'survey'
        if not faces or (year >= 2013 and abs(known-top) > .2*top):
            # Built since the survey. Use OpenStreetMap's massing when mapped.
            local_parts = [parts[i] for i in tree.query(area) if parts[i][0].intersection(area).area > .5*parts[i][0].area]
            faces, source = [], 'parts'
            for a, t in local_parts:
                hi = metres(t.get('height')) or (metres(t.get('building:levels')) or 0)*3.5
                lo = metres(t.get('min_height')) or (metres(t.get('building:min_level')) or 0)*3.5
                rise = metres(t.get('roof:height')) or 0
                if hi > lo:
                    faces += extrude(a, lo+ground, hi+ground-rise, t.get('roof:shape'), rise)
            tall = max((p[:, 1].max() for _, r in faces for p in r), default=0)
            if top*1.02 < tall < top*1.4:
                # Trust the city's roof height over the mapped one.
                for _, rings in faces:
                    for p in rings:
                        p[:, 1] *= top/tall
            if tall < .8*top:
                h = metres(tags.get('height')) or height
                faces, source = extrude(area, 0, max(h, height)+ground), 'footprint'
        points, walls, roofs = shell(faces, ground)
        if not walls:
            continue
        sources[source] += 1
        roofline = round(max(top, 0)*10)
        peak = max(points[1::3])
        if source != 'survey':
            roofline = peak
        if roofline > peak:
            roofline = peak
        levels = float(lot.get('numfloors') or 0)
        span = roofline/10-ground
        lived = style(bin_id, year, height, lot, tags, landmarks.get(bin_id, {}))[11]
        storey = span/levels if levels and (2.7 if lived else 3.4) < span/levels < 6.2 else 3.1 if lived else 4
        count = max(1, round(span/storey))
        count = max(count, math.ceil(span/6.2))
        storey, datum = floors(points, walls, max(2.7, span/count), ground)
        ox, oz = round(x)*10, round(z)*10
        points = [v-(ox if i % 3 == 0 else oz if i % 3 == 2 else 0) for i, v in enumerate(points)]
        styles.append(style(bin_id, year, height, lot, tags, landmarks.get(bin_id, {})))
        out.append([bin_id, ox, oz, roofline, round(datum*10), round(storey*1000), int(not scene), points, walls, roofs])
    print(sources, len(out), 'shells', sum(len(f) for b in out for k in (8, 9) for f in b[k])//3, 'triangles', file=sys.stderr)

    # Ground. Water is the complement of the land, so quays and piers follow.
    region = box(-2300, -1750, 2500, 3000)
    clip = lambda name, test=lambda r: True: union_all([make_valid(shape(r['the_geom'])) for r in load(name) if test(r)]).intersection(region)
    water = clip('hydro').simplify(.25)
    land = region.difference(water).buffer(0)
    # The Pier 11 terminal and its floats have their own model. The survey
    # supplies the rest of that pier, out to its river end.
    c, s = math.cos(2.285), math.sin(2.285)
    terminal = Polygon([(-752+c*u-s*v, 210+s*u+c*v) for u, v in ((-44, -19), (50, -19), (50, 19), (-44, 19))])
    deck = clip('piers').simplify(.25).difference(land.buffer(-.2)).difference(terminal).buffer(0)
    roads = clip('roadbed', lambda r: r['sub_code'] in ('350000', '350010')).simplify(.9).intersection(land)
    # Elevated roads. The two suspension bridges are modelled in src/city.ts
    # and src/bridge.ts on the axes of these same surveyed outlines.
    spans = [make_valid(shape(r['the_geom'])) for r in load('transport')
             if r['sub_code'] == '230000' and 'ridge' not in r.get('name', '')]
    highway = max(spans, key=lambda a: a.area).simplify(.3).intersection(region)
    raised = union_all([a for a in spans if a.area > 900]).simplify(.4).intersection(region)
    green = clip('parks').simplify(.4).intersection(land.union(deck))
    near = box(-1900, -1500, 1900, 2400)

    def flatten(area, minimum):
        lookup, points, index = {}, [], []
        for p in get_parts(area):
            if p.geom_type != 'Polygon' or p.area < minimum:
                continue
            p = Polygon(p.exterior, [h for h in p.interiors if Polygon(h).area > minimum])
            for t in constrained_delaunay_triangles(p).geoms:
                ids = []
                for u, v in list(orient_polygons(t).exterior.coords)[:3]:
                    key = round(u*10), round(v*10)
                    if key not in lookup:
                        lookup[key] = len(lookup)
                        points.extend(key)
                    ids.append(lookup[key])
                if len(set(ids)) == 3:
                    index.extend(ids)
        return [points, index]

    def outline(area, minimum):
        rings = []
        for p in get_parts(orient_polygons(area)):
            if p.geom_type == 'Polygon' and p.area > minimum:
                for r in [p.exterior, *p.interiors]:
                    if Polygon(r).area > minimum:
                        rings.append([round(c*10) for q in r.coords for c in q[:2]])
        return rings
    # Bents under the elevated highway, at right angles to South Street.
    street = LineString([(-890, 158), (-871, 174), (-780, 252), (-452, 545), (-214, 717), (-71, 807), (60, 838), (252, 864), (600, 905)])
    bents, reach = [], highway
    for s in np.arange(6, street.length, 18):
        a, b = street.interpolate(s), street.interpolate(s+1)
        dx, dz = b.x-a.x, b.y-a.y
        cut = LineString([(a.x+45*dz, a.y-45*dx), (a.x-45*dz, a.y+45*dx)]).intersection(reach)
        for line in get_parts(cut):
            if line.length > 5:
                m = line.interpolate(.5, normalized=True)
                bents.append([round(m.x*10), round(m.y*10), round(line.length*10), round(math.atan2(dz, dx)*1000)])
    river = LineString([(-1150, -20), (-880, 140), (-452, 520), (-214, 690), (-71, 780), (252, 840), (900, 930)])
    park_file = data/'parks-properties.json'
    parks = park_polygons(json.loads(park_file.read_text()) if park_file.exists() else [])
    # Planimetric open space fills unnamed downtown lawns when park names are absent.
    if parks is None:
        parks = green
    trees, shore = select_trees(load('forestry'), river, near, parks)
    roof_file = data/'green-roofs.json'
    green_roofs = join_green_roofs(json.loads(roof_file.read_text()), out) if roof_file.exists() else []
    ground = dict(land=flatten(land.intersection(near.buffer(400)), 40), roads=flatten(roads.intersection(near), 160),
                  green=flatten(green.intersection(near), 40), deck=flatten(deck, 12), raised=flatten(raised.intersection(near), 40),
                  quay=outline(land.intersection(near.buffer(400)), 40), berths=outline(deck, 12), parapet=outline(raised.intersection(near), 40),
                  bents=bents, trees=trees, shore=shore, greenRoofs=green_roofs)
    print({k: len(v[1])//3 if k in ('land', 'roads', 'green', 'deck', 'raised') else v if k == 'shore' else len(v) for k, v in ground.items()}, file=sys.stderr)
    print(len(trees), 'trees', shore, 'shore', len(green_roofs), 'green roofs', file=sys.stderr)
    text = json.dumps(dict(shells=out, styles=styles, ground=ground), separators=(',', ':'))
    Path('assets/scenes/city.json').write_text(text)
    import gzip
    print(len(text)/1e6, 'MB,', len(gzip.compress(text.encode(), 6))/1e6, 'MB compressed', file=sys.stderr)


if __name__ == "__main__":
    main()
