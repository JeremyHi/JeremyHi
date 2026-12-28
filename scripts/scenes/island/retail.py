"""Conservative secondary storefront pass for NYS retail food store points."""
import json,math,subprocess,sys
from collections import defaultdict
from pathlib import Path
import shapely as sh
src=Path(sys.argv[1])/'retail.json'
if not src.exists():
    subprocess.run(['curl','-fsSG','https://data.ny.gov/resource/9a8c-vfzj.json','--data-urlencode',"$where=county='NEW YORK'",'--data-urlencode','$limit=10000','-o',str(src)],check=True)
out=Path('assets/scenes/island')
read=lambda f:json.loads(f.read_bytes())
write=lambda f,a:f.write_text(json.dumps(a,separators=(',',':')))
shops=defaultdict(list)
used=set()
for key in read(out/'shops.json'):
    for row in read(out/('shop'+key+'.json')):
        if row[6].startswith('NYS-'):continue
        used.add(row[5])
        shops[key].append(row)
bins=[];areas=[]
for key in read(out/'index.json'):
    for b,h,year,pts,idx,ends in read(out/(key+'.json'))['b']:
        p=sh.Polygon([(pts[i]/10,pts[i+1]/10) for i in range(0,ends[0]*2,2)])
        bins.append(b);areas.append(p)
index=sh.STRtree(areas)
rows=read(src)
assert len(rows)<10000
matched=defaultdict(list)
for r in rows:
    if not r.get('dba_name') or 'georeference' not in r or not r.get('street_number'):continue
    lon,lat=r['georeference']['coordinates']
    point=sh.Point((lon+73.99744)*84400,(lat-40.7015)*111100)
    near=index.query(point,predicate='dwithin',distance=8)
    if len(near)==1 and bins[near[0]] not in used:matched[near[0]].append((point,r))
added=0
for i in sorted(matched):
    if len(matched[i])!=1:continue
    q,r=matched[i][0]
    p=areas[i]
    if p.contains(q):continue
    faces=[]
    for a,b in zip(p.exterior.coords,list(p.exterior.coords)[1:]):
        edge=sh.LineString([a,b])
        if edge.length<4 or (q.x-a[0])*(b[1]-a[1])<=(q.y-a[1])*(b[0]-a[0]):continue
        faces.append((q.distance(edge),a,b))
    if not faces:continue
    distance,a,b=min(faces)
    if distance>8:continue
    l=sh.LineString([a,b])
    half=min(4,l.length/2-.22)
    mid=max(half+.2,min(l.project(q),l.length-half-.2))
    A,B=[l.interpolate(mid+d).coords[0] for d in [-half,half]]
    x,z=l.interpolate(mid).coords[0]
    key=f'{math.floor(x/128)}_{math.floor(z/128)}'
    shops[key].append([*[round(v,2) for v in (*A,*B)],r['dba_name'].strip(),bins[i],
                       'NYS-'+r['license_number'],r['street_number']+' '+r.get('street_name','')])
    added+=1
for k,v in shops.items():write(out/('shop'+k+'.json'),v)
write(out/'shops.json',sorted(shops))
stats=read(out/'counts.json')
stats['retail']=added
stats['fronts']=sum(len(v) for v in shops.values())
write(out/'counts.json',stats)
print(stats)
