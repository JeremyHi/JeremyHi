"""Bake the main island in 640 metre cells. Run at repository root with a snapshot directory."""
from collections import defaultdict,Counter
import sys,json,math
from pathlib import Path
import numpy as np
import mapbox_earcut as ear
import shapely as sh
from shapely.geometry import shape,Point,box
from shapely.affinity import affine_transform
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from city_model import MODELLED

src=Path(sys.argv[1])
root=Path('assets/scenes')
out=root/'island'
out.mkdir(exist_ok=True)
read=lambda name:json.loads((src/(name+'.json')).read_bytes())
write=lambda path,data:path.write_text(json.dumps(data,separators=(',',':')))
def xy(lon,lat):return (lon+73.99744)*84400,(lat-40.7015)*111100
def project(geom):
    return affine_transform(shape(geom),[84400,0,0,111100,73.99744*84400,-40.7015*111100])
land=max(project(read('coast')[0]['the_geom']).geoms,key=lambda p:p.area).buffer(0).simplify(.9)
sh.prepare(land)
model=json.loads((root/'city.json').read_bytes())
old=MODELLED|{s[0] for s in model['shells']}
cells=defaultdict(lambda:dict(b=[],p=[],s=[],t=[]))
shops=defaultdict(list)
stats=Counter()
cell=lambda x,z:f'{math.floor(x/640)}_{math.floor(z/640)}'
def parts(g):
    if g.geom_type in ['LineString','Polygon']:yield g
    elif hasattr(g,'geoms'):
        for p in g.geoms:yield from parts(p)
def mesh(p):
    pts=[];ends=[]
    for r in [p.exterior,*p.interiors]:
        pts.extend((round(x*10),round(z*10)) for x,z in list(r.coords)[:-1])
        ends.append(len(pts))
    a=np.array(pts,dtype=np.int32)
    return [a.ravel().tolist(),ear.triangulate_int32(a,np.array(ends,dtype=np.uint32)).tolist(),ends]
def area(g,kind):
    if g.is_empty:return
    x,z,X,Z=g.bounds
    for i in range(math.floor(x/640),math.floor(X/640)+1):
        for j in range(math.floor(z/640),math.floor(Z/640)+1):
            for p in parts(g.intersection(box(i*640,j*640,i*640+640,j*640+640))):
                if p.geom_type=='Polygon' and p.area>3:
                    cells[f'{i}_{j}']['p'].append([kind,*mesh(p)[:2]])
area(land,0)
for kind,name,field in [(1,'parks','multipolygon'),(2,'lakes','the_geom')]:
    for r in read(name):
        if field not in r:continue
        g=project(r[field]).buffer(0).simplify(.75).intersection(land)
        if g.area>3:area(g,kind);stats[name]+=1
for name in ['streets','trails']:
    for r in read(name):
        trail=name=='trails'
        if not trail and r.get('rw_type') not in ['1','6','9']:continue
        geo=r.get('shape' if trail else 'the_geom')
        if not geo:continue
        g=project(geo).intersection(land).simplify(.85)
        for l in parts(g):
            if l.geom_type!='LineString' or l.length<2:continue
            for i in range(math.ceil(l.length/160)):
                from shapely.ops import substring
                path=substring(l,i*160,min(l.length,(i+1)*160))
                if path.length<1:continue
                width=2 if trail else max(5,min(32,round(float(r.get('streetwidth') or 32)*.3048)))
                cells[cell(*path.centroid.coords[0])]['s'].append([width, int(r.get('trafdir')=='TF'),*[round(v*10) for pt in path.coords for v in pt]])
                stats[name]+=1
trees=set()
for i in range(4):
    rows=read('trees'+str(i))
    if i==3:assert len(rows)<50000,'fetch next page of trees'
    for r in rows:
        x,z=xy(*r['location']['coordinates'])
        key=(round(x/10),round(z/10))
        if key in trees or not sh.contains_xy(land,x,z):continue
        trees.add(key)
        if z<1250:continue
        cells[cell(x,z)]['t'].extend([round(x),round(z),min(14,max(4,round(4+float(r.get('dbh') or 0)*.27)))])
        stats['trees']+=1
print(stats,flush=True)
business=defaultdict(dict)
for row in read('stores'):
    if row.get('bin','').isdigit() and row.get('dba') and row.get('latitude') and row.get('longitude'):
        business[int(row['bin'])][row['dba'].strip().upper()]=row
seen=set()
for r in sorted(read('buildings'),key=lambda r:int(r['bin'])):
    b=int(r['bin'])
    if b in old or b in seen:continue
    polygons=[p for p in parts(project(r['the_geom']).buffer(0)) if p.area>5]
    if not polygons:continue
    p=sh.orient_polygons(max(polygons,key=lambda p:p.area).simplify(.45))
    x,z=p.centroid.coords[0]
    if not sh.contains_xy(land,x,z):continue
    seen.add(b)
    height=round(float(r.get('height_roof') or 0)*.3048)
    if height<3:stats['estimated']+=1;height=10
    year=int(float(r.get('construction_year') or 1930))
    pts,idx,ends=mesh(p)
    if not idx:continue
    cells[cell(x,z)]['b'].append([b,height,year,pts,idx,ends])
    stats['buildings']+=1
    # Keep only unambiguous single-business matches at street-facing edges.
    if len(business[b])!=1:continue
    name,row=next(iter(business[b].items()))
    q=Point(xy(float(row['longitude']),float(row['latitude'])))
    if p.contains(q) or q.distance(p)>13:continue
    candidates=[]
    for a,c in zip(p.exterior.coords,list(p.exterior.coords)[1:]):
        l=sh.LineString([a,c])
        if l.length<4:continue
        if (q.x-a[0])*(c[1]-a[1])-(q.y-a[1])*(c[0]-a[0])<=0:continue
        candidates.append((q.distance(l),a,c))
    if not candidates:continue
    dist,a,c=min(candidates)
    if dist>13:continue
    l=sh.LineString([a,c]);half=min(4.5,l.length/2-.25)
    mid=max(half+.2,min(l.project(q),l.length-half-.2))
    A,B=[l.interpolate(mid+d).coords[0] for d in [-half,half]]
    X,Z=l.interpolate(mid).coords[0]
    key=f'{math.floor(X/128)}_{math.floor(Z/128)}'
    shops[key].append([*[round(v,2) for v in (*A,*B)],name,b,'DOHMH-'+row['camis'],row.get('building','')+' '+row.get('street','')])
    stats['fronts']+=1
for k,v in cells.items():write(out/(k+'.json'),v)
write(out/'index.json',sorted(cells))
for k,v in shops.items():write(out/('shop'+k+'.json'),v)
write(out/'shops.json',sorted(shops))
stats['cells']=len(cells)
write(out/'counts.json',stats)
print(stats,flush=True)

# A simplified shoreline keeps the island legible beyond the high detail cells.
write(out/'horizon.json',dict(p=[[16,*mesh(land.simplify(6))[:2]]],s=[],b=[],t=[]))
# The street inventory omits woodland. Add a reproducible visual approximation
# inside the surveyed park boundaries away from active fields and water.
rng=np.random.default_rng(1713)
masks=[project(r['shape']).buffer(0).simplify(1) for r in read('active') if 'shape' in r]
masks.extend(project(r['the_geom']).buffer(0) for r in read('lakes'))
for value in cells.values():
    for width,rev,*a in value['s']:
        masks.append(sh.LineString(np.array(a).reshape(-1,2)/10).buffer(width/2+2,quad_segs=2))
    for _,_,_,a,_,ends in value['b']:
        masks.append(sh.Polygon(np.array(a[:2*ends[0]]).reshape(-1,2)/10).buffer(1,quad_segs=1))
mask=sh.STRtree(masks)
for row in read('parks'):
    if 'multipolygon' not in row:continue
    g=project(row['multipolygon']).buffer(0).intersection(land)
    if g.area<2500:continue
    x,z,X,Z=g.bounds
    if (X-x)*(Z-z)>40e6:continue
    grid=np.mgrid[x:X:11,z:Z:11].reshape(2,-1)
    a,c=grid+rng.uniform(-4,4,size=grid.shape)
    ok=sh.contains_xy(g,a,c)&(rng.random(len(a))<.54+.25*np.sin(a/58)*np.sin(c/75))
    a,c=a[ok],c[ok]
    ok=np.ones(len(a),bool)
    ok[mask.query(sh.points(a,c),predicate='within')[0]]=False
    for x,z in zip(a[ok],c[ok]):
        k=(round(x/10),round(z/10))
        if k in trees:continue
        trees.add(k)
        cells[cell(x,z)]['t'].extend([round(x),round(z),int(rng.integers(7,17))])
        stats['illustrativeTrees']+=1
for k,v in cells.items():write(out/(k+'.json'),v)
write(out/'counts.json',stats)
print(stats,flush=True)
