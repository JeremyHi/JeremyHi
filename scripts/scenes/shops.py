"""Generate estimated storefront bays attached to actual survey walls."""
import json, math, sys
from pathlib import Path
from collections import Counter, defaultdict
from shapely import Point, LineString, STRtree
from city_model import shape, local

root = Path('assets/scenes')
data = Path(sys.argv[1])
read = lambda path: json.loads(path.read_text())
model = read(root/'city.json')
shells = {s[0]:s for s in model['shells']}
areas = {int(row['bin']):shape(row['the_geom']) for row in read(data/'buildings')
         if int(row['bin']) in shells}
keys = list(areas)
tree = STRtree(list(areas.values()))
report = Counter()
bays = defaultdict(list)
seen = set()

def walls(b,point):
    _,ox,oz,_,_,_,_,p,faces,_ = shells[b]
    def xyz(k):
        return (ox+p[k*3])/10,p[k*3+1]/10,(oz+p[k*3+2])/10
    for f in faces:
        pts = [xyz(i) for i in f]
        if min(t[1] for t in pts)>2.5 or max(t[1] for t in pts)<6:
            continue
        line = LineString([(x,z) for x,y,z in pts]).convex_hull
        if line.geom_type!='LineString' or line.length<3.3 or line.distance(point)>15:
            continue
        a,c = line.coords
        mid = line.interpolate(line.project(point))
        # Face the geocoded street, rejecting party walls and interior returns.
        dx,dz = (c[0]-a[0])/line.length,(c[1]-a[1])/line.length
        offset = dz*(point.x-mid.x)-dx*(point.y-mid.y)
        if offset<0:
            a,c = c,a
            dx,dz = -dx,-dz
        outer = Point((a[0]+c[0])/2+dz*1.6,(a[1]+c[1])/2-dx*1.6)
        if len(tree.query(outer,predicate='within')):
            continue
        # The outward normal is (dz,-dx). Keep endpoints in reading order.
        yield line.distance(point)+.5*point.distance(mid)-.4*abs(offset),a,c

def add(b,pt,name,source,address):
    if b not in areas or not name or not name.strip():
        report['unmatched']+=1
        return
    key = b,''.join(c for c in name.upper() if c.isalnum())
    if key in seen:
        report['duplicate']+=1
        return
    seen.add(key)
    wall = min(walls(b,pt),default=None)
    if wall is None:
        report['no_exposed_wall']+=1
        return
    _,a,c = wall
    bays[b,a,c].append((LineString([a,c]).project(pt),name.strip().upper().replace('CAF�','CAFE'),source,address))

for r in sorted(read(data/'places'),key=lambda r:r['camis']):
    if not r.get('bin','').isdigit() or not r.get('building','').isdigit() or not r.get('street'):
        report['missing_address']+=1
        continue
    add(int(r['bin']),Point(local(float(r['longitude']),float(r['latitude']))),r.get('dba'),
        'DOHMH-'+r['camis'],r['building']+' '+r['street'])
for r in sorted(read(data/'retail'),key=lambda r:r['license_number']):
    if not r.get('georeference') or not r.get('street_number'):
        report['missing_address']+=1
        continue
    pt = Point(local(*r['georeference']['coordinates']))
    matches = tree.query(pt,predicate='dwithin',distance=7)
    if len(matches)!=1:
        report['unmatched']+=1
        continue
    add(keys[matches[0]],pt,r.get('dba_name'),'NYS-'+r['license_number'],r['street_number']+' '+r['street_name'])

tiles = defaultdict(list)
for (b,a,c),shops in sorted(bays.items()):
    line = LineString([a,c])
    size = line.length/len(shops)
    if size<3.1:
        report['crowded']+=len(shops)
        continue
    for i,(pos,name,source,address) in enumerate(sorted(shops)):
        width = min(size-.36,10)
        center = max(size*i+width/2+.18,min(pos,size*(i+1)-width/2-.18))
        start,end = [line.interpolate(center+d).coords[0] for d in [-width/2,width/2]]
        x,z = line.interpolate(center).coords[0]
        key = f'{math.floor(x/128)}_{math.floor(z/128)}'
        tiles[key].append([*[round(v,3) for v in (*start,*end)],name,b,source,address])
        report[source.split('-')[0]]+=1
out = root/'district'
out.mkdir(exist_ok=True)
for path in out.glob('*_*.json'):
    path.unlink()
for key,rows in tiles.items():
    (out/(key+'.json')).write_text(json.dumps(rows,separators=(',',':')))
(out/'index.json').write_text(json.dumps(sorted(tiles)))
print(report,len(tiles),max(map(len,tiles.values())))
