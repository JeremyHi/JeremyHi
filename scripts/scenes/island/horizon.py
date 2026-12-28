"""Distant proxies from the tallest mapped roof per 75 m square."""
import json
from pathlib import Path
root=Path('assets/scenes/island')
path=root/'horizon.json'
data=json.loads(path.read_bytes())
groups={}
for key in json.loads((root/'index.json').read_bytes()):
    for bin_id,height,year,p,idx,ends in json.loads((root/(key+'.json')).read_bytes())['b']:
        x,X=min(p[::2]),max(p[::2])
        z,Z=min(p[1::2]),max(p[1::2])
        k=((x+X)//1500,(z+Z)//1500)
        if height>15 and (k not in groups or height>groups[k][4]):
            groups[k]=[x,z,X,Z,height,*map(int,key.split('_'))]
data['far']=list(groups.values())
path.write_text(json.dumps(data,separators=(',',':')))
print(len(data['far']),'distant forms')
