"""Attach mapped subway access points and bike stations to their containing cells."""
import sys, json, math, subprocess
from pathlib import Path
from shapely.geometry import Point,shape
from shapely import prepare
data=Path(sys.argv[1])
out=Path('assets/scenes/island')
def read(path):return json.loads(path.read_bytes())
def save(path,obj):path.write_text(json.dumps(obj,separators=(',',':')))
island=max(shape(read(data/'coast.json')[0]['the_geom']).geoms,key=lambda p:p.area)
prepare(island)
cells={key:read(out/(key+'.json')) for key in read(out/'index.json')}
for c in cells.values():c['m']=[]
stats=read(out/'counts.json')
for name,url in [('subway','https://data.ny.gov/resource/i9wp-a4ja.json?$limit=5000'),
                 ('bikes','https://gbfs.citibikenyc.com/gbfs/en/station_information.json')]:
    f=data/(name+'.json')
    if not f.exists():subprocess.run(['curl','-fsSL',url,'-o',str(f)],check=True)
    rows=read(f)
    if name=='bikes':rows=rows['data']['stations']
    else:assert len(rows)<5000
    points=set()
    for r in rows:
        if name=='subway':
            if r.get('entrance_type')!='Stair':continue
            lon,lat=float(r['entrance_longitude']),float(r['entrance_latitude'])
        else:lon,lat=r['lon'],r['lat']
        if not island.contains(Point(lon,lat)):continue
        x,z=round((lon+73.99744)*84400,1),round((lat-40.7015)*111100,1)
        if (x,z) in points:continue
        points.add((x,z))
        cells[f'{math.floor(x/640)}_{math.floor(z/640)}']['m'].append([x,z,int(name=='bikes')])
    stats[name]=len(points)
for key,c in cells.items():save(out/(key+'.json'),c)
save(out/'counts.json',stats)
print(stats)
