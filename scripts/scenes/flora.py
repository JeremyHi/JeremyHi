"""Patch downtown trees and green roofs into assets/scenes/city.json.

    python3 scripts/scenes/flora.py [DATA_DIR]

Reads saved forestry, parks-properties and green-roofs snapshots when present.
Otherwise downloads NYC Parks Forestry Tree Points (hn5i-inap), Parks
Properties (enfh-gkve) and the NYC OTI green-roof FeatureServer. Nothing
here runs in the browser or in CI.

Brooklyn Bridge Park is omitted: Forestry holds one point there, and the
downtown model is Manhattan only. The Brooklyn bank is open water, so
illustrative park trees would stand on the river.
"""
import json
import sys
import urllib.parse
import urllib.request
from pathlib import Path

from shapely.geometry import LineString, box

from city_model import join_green_roofs, park_polygons, select_trees

ROOT = Path(__file__).resolve().parents[2]
CITY = ROOT/'assets/scenes/city.json'
AGENT = 'JeremyHi-flora-bake/1.0'
FORESTRY = 'https://data.cityofnewyork.us/resource/hn5i-inap.json'
PARKS = 'https://data.cityofnewyork.us/resource/enfh-gkve.json'
ROOFS = ('https://services2.arcgis.com/IsDCghZ73NgoYoz5/ArcGIS/rest/services/'
         'NYC_Buildings_with_Green_Roofs/FeatureServer/0/query')


def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': AGENT})
    with urllib.request.urlopen(req, timeout=120) as response:
        return json.loads(response.read())


def soda(url, params, page=5000):
    rows, offset = [], 0
    while True:
        query = dict(params, **{'$limit': page, '$offset': offset})
        chunk = fetch(url+'?'+urllib.parse.urlencode(query))
        rows.extend(chunk)
        if len(chunk) < page:
            return rows
        offset += page


def load_or_fetch(folder, name, builder):
    path = folder/name
    if path.exists():
        return json.loads(path.read_text())
    data = builder()
    path.write_text(json.dumps(data))
    return data


def main():
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('/tmp/flora-inputs')
    folder.mkdir(parents=True, exist_ok=True)
    forestry = load_or_fetch(folder, 'forestry.json', lambda: soda(FORESTRY, {
        '$select': 'dbh,tpstructure,tpcondition,genusspecies,geometry,location',
        '$where': "tpstructure='Full' AND within_box(location, 40.72310, -74.01995, 40.68800, -73.97493)",
    }))
    parks = load_or_fetch(folder, 'parks-properties.json', lambda: soda(PARKS, {
        '$select': 'signname,typecategory,acres,multipolygon,gispropnum,borough',
    }, page=1000))
    roofs = load_or_fetch(folder, 'green-roofs.json', lambda: fetch(ROOFS+'?'+urllib.parse.urlencode({
        'where': '1=1',
        'outFields': 'BIN,HEIGHTROOF,Asset_Area,Address,Latitude,Longitude,Borough,Source',
        'returnGeometry': 'false',
        'f': 'json',
        'resultRecordCount': 2000,
    })))
    model = json.loads(CITY.read_text())
    river = LineString([(-1150, -20), (-880, 140), (-452, 520), (-214, 690), (-71, 780), (252, 840), (900, 930)])
    near = box(-1900, -1500, 1900, 2400)
    trees, shore = select_trees(forestry, river, near, park_polygons(parks))
    # The committed model is already trimmed to Manhattan.
    channel = [(-2600, -500), (-800, -400), (-300, 200), (300, 520), (900, 620), (1700, 900), (2600, 1000)]

    def manhattan(x, z):
        x, z = x/10, z/10
        if x < -2000:
            return False
        i = max(1, next(k for k, p in enumerate(channel) if k and x <= p[0]))
        (ax, az), (bx, bz) = channel[i-1], channel[i]
        return z > az+(bz-az)*(x-ax)/(bx-ax)

    shore_trees = [t for t in trees[:shore] if manhattan(t[0], t[1])]
    rest = [t for t in trees[shore:] if manhattan(t[0], t[1])]
    trees, shore = shore_trees+rest, len(shore_trees)
    green_roofs = join_green_roofs(roofs, model['shells'])
    model['ground']['trees'] = trees
    model['ground']['shore'] = shore
    model['ground']['greenRoofs'] = green_roofs
    text = json.dumps(model, separators=(',', ':'))
    CITY.write_text(text)
    print(len(trees), 'trees', shore, 'shore', len(green_roofs), 'green roofs',
          len(text.encode()), 'bytes', file=sys.stderr)


if __name__ == '__main__':
    main()
