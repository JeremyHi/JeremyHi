"""Download the three pilot input tables. Pass a scratch directory outside Git."""
import json, sys, hashlib
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

dest = Path(sys.argv[1])
dest.mkdir(parents=True, exist_ok=True)

def fetch(name, resource, where, limit, select=None):
    params = {'$where': where}
    if select:
        params['$select'] = select
    params['$limit'] = limit
    url = 'https://'+resource+'.json?'+urlencode(params)
    with urlopen(url, timeout=120) as response:
        payload = response.read()
    rows = json.loads(payload)
    if not isinstance(rows,list) or not 0 < len(rows) < limit:
        raise ValueError(f'{name}: unexpected size, review query or paginate before baking')
    (dest/name).write_bytes(payload)
    print(name,len(rows),hashlib.sha256(payload).hexdigest())

fetch('buildings','data.cityofnewyork.us/resource/5zhs-2jue',
      'within_box(the_geom,40.719,-74.019,40.699,-73.994)',10000)
fetch('places','data.cityofnewyork.us/resource/43nn-pn8j',
      'latitude > 40.699 AND latitude < 40.715 AND longitude > -74.019 AND longitude < -73.999',
      5000,'distinct camis,dba,building,street,latitude,longitude,bin,cuisine_description')
fetch('retail','data.ny.gov/resource/9a8c-vfzj',
      'zip_code in ("10004","10005","10006","10007","10038")',1000)
