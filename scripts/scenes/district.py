"""Extend the original Manhattan survey from pinned, local open-data snapshots."""
from collections import Counter
import json, sys
from pathlib import Path
from city_model import MODELLED, shape, shell, extrude, style

root = Path('assets/scenes')
data = Path(sys.argv[1])
model = json.loads((root/'city.json').read_text())
# Always replace the previous extension and its styles on refresh.
n = model.setdefault('surveyCount', len(model['shells']))
for k in ['shells','styles']:
    del model[k][n:]
ids = {s[0] for s in model['shells']}
report = Counter()
def load(name):
    return json.loads((data/name).read_text())

footprints = {}
for row in sorted(load('buildings'), key=lambda r: -float(r['shape_area'])):
    b = int(row['bin'])
    if not 1000000 < b < 2000000 or row['feature_code'] != '2100':
        continue
    area = shape(row['the_geom'])
    x,z = area.centroid.coords[0]
    if z > 1500 or x > -130 or b in footprints:
        continue
    footprints[b] = area
    if b in ids or b in MODELLED:
        report['existing'] += 1
        continue
    h = float(row.get('height_roof') or 0)*.3048
    if h < 2.6 or area.area < 6:
        report['small_or_missing_height'] += 1
        continue
    base = max(2.4,float(row.get('ground_elevation') or 0)*.3048)
    points,walls,roofs = shell(extrude(area,0,h+base),base)
    if len(walls)<3 or not roofs:
        report['invalid_geometry'] += 1
        continue
    ox,oz = round(x*10),round(z*10)
    offsets = [v-(ox,0,oz)[i%3] for i,v in enumerate(points)]
    storey = max(2700,round(1000*h/max(1,round(h/3.5))))
    model['shells'].append([b,ox,oz,max(points[1::3]),round(base*10),storey,0,offsets,walls,roofs])
    model['styles'].append(style(b,int(float(row.get('construction_year') or 1960)),h,{}, {}, {}))
    report['added'] += 1
model.pop('sky',None)
(root/'city.json').write_text(json.dumps(model,separators=(',',':')))
print(report)
