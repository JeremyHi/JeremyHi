"""Fetch pinned sources for the offline Aconcagua bake, outside the site tree."""
import hashlib
import os
from pathlib import Path
from urllib.request import Request, urlopen

cache = Path(os.environ.get('ACONCAGUA_CACHE', Path.home()/'.cache'/'aconcagua'))
photo = 'Aconcagua_south_wall_2020.jpg'
sources = {
    photo: ('https://upload.wikimedia.org/wikipedia/commons/a/af/'+photo,
            '9ac87ca88c5f00a0246f8f604fb244dbd94c103e051d8d3dd4752a3407d1ab47')
}
for west, digest in [('070','67fa8d1ee0a378aacb091f2afe5badc694da19f9df0e31201afe0cc4669f5643'),
                     ('071','dd4f091f88edef2389204482a792b3c2ad47333e37bad941d29b119744ab75a0')]:
    tile = f'Copernicus_DSM_COG_10_S33_00_W{west}_00_DEM'
    sources[west+'.tif'] = (f'https://copernicus-dem-30m.s3.amazonaws.com/{tile}/{tile}.tif',digest)


def source(name):
    path = cache/name
    url, digest = sources[name]
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(f'Unexpected source, check revision at {url}')
    return path


if __name__ == '__main__':
    cache.mkdir(parents=True, exist_ok=True)
    for name, (url, _) in sources.items():
        path = cache/name
        if not path.exists():
            request = Request(url, headers={'User-Agent':'MountainBake/1.0 (https://jeremyhi.us)'})
            with urlopen(request, timeout=120) as response:
                path.write_bytes(response.read())
        print(source(name))
