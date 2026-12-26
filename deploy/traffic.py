"""On-demand, read-only traffic relay for Pier 1. No storage or visitor input."""
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import logging
import math
from threading import Lock
from time import monotonic, time
from urllib.request import Request, urlopen

from google.transit.gtfs_realtime_pb2 import FeedMessage

FERRIES = 'https://nycferry.connexionz.net/rtt/public/utility/gtfsrealtime.aspx/vehicleposition'
AIRCRAFT = 'https://opendata.adsb.fi/api/v3/lat/40.7015/lon/-73.9974/dist/3'


def finite(value):
    return type(value) in (float, int) and math.isfinite(value)


def ferries(data):
    feed = FeedMessage.FromString(data)
    for entry in feed.entity:
        v = entry.vehicle
        p = v.position
        key = v.vehicle.id or v.vehicle.label
        if key and v.timestamp and v.HasField('position'):
            yield (key, v.timestamp, p.latitude, p.longitude, 0, p.speed,
                   p.bearing if p.HasField('bearing') else None)


def helicopters(data):
    feed = json.loads(data)
    for a in feed['ac']:
        if a.get('category') != 'A7' or not a.get('hex') or a.get('alt_baro') == 'ground':
            continue
        feet = a.get('alt_geom')
        if not finite(feet):
            feet = a.get('alt_baro')
        age = a.get('seen_pos')
        if not finite(feet) or not 25 < feet < 4000 or not finite(age) or age < 0:
            continue
        knots = a.get('gs')
        yield (a['hex'], feed['now']/1000-age, a.get('lat'), a.get('lon'),
               feet*.3048, knots*.514444 if finite(knots) else 0, a.get('track'))


def read(url):
    request = Request(url, headers={'User-Agent': 'Pier1 / jeremyhi.us'})
    with urlopen(request, timeout=3) as response:
        data = response.read(1_000_001)
        if len(data) > 1_000_000:
            raise ValueError('Oversize feed')
        return data


class Feed:
    def __init__(self, url, decode, ttl):
        self.url, self.decode, self.ttl = url, decode, ttl
        self.lock = Lock()
        self.tracks = {}
        self.next_poll = 0
        self.available = False

    def update(self, data, now):
        # Keep a short trail for interpolation, even on the first page view.
        # The projection matches scripts/scenes/pier.mjs. Units are metres,
        # seconds, and clockwise degrees from north. Never publish IDs.
        for key, at, lat, lon, h, speed, bearing in self.decode(data):
            if not all(map(finite, (lat, lon, at, speed))) or not -2 <= now-at < self.ttl:
                continue
            x, z = (lon+73.99744)*84400, (lat-40.7015)*111100
            limit = 100 if h else 22
            if not 0 <= speed <= limit or not -5000 < x < 700 or not -1400 < z < 5000:
                continue
            if h == 0 and z-x > 1200:  # Exclude the Hudson beyond Manhattan.
                continue
            trail = self.tracks.setdefault(key, [])
            if trail:
                prev = trail[-1]
                dt = at-prev['at']
                if dt < .5:
                    continue
                distance = math.hypot(x-prev['x'], z-prev['z'])
                if dt > self.ttl or distance > limit*dt+25:
                    trail.clear()
                elif not finite(bearing):
                    # Some GTFS vehicles report speed but omit bearing.
                    bearing = (math.degrees(math.atan2(x-prev['x'], z-prev['z']))
                               if distance > 4 else prev['course'])
            course = round(bearing % 360, 1) if finite(bearing) else None
            trail.append(dict(at=round(at, 2), x=round(x, 2), z=round(z, 2),
                              h=round(h, 2), speed=round(speed, 2), course=course))
            del trail[:-6]

    def snapshot(self):
        with self.lock:
            if monotonic() >= self.next_poll:
                try:
                    data = read(self.url)
                    self.update(data, time())
                    self.available = True
                except Exception as error:
                    logging.warning('%s unavailable (%s)', self.decode.__name__, getattr(error, 'code', type(error).__name__))
                    self.available = False
                self.next_poll = monotonic() + (4 if self.available else 30)
            now = time()
            self.tracks = {k: v for k, v in self.tracks.items() if now-v[-1]['at'] < self.ttl}
            return dict(available=self.available, tracks=list(self.tracks.values()))


water = Feed(FERRIES, ferries, 40)
air = Feed(AIRCRAFT, helicopters, 20)
workers = ThreadPoolExecutor(max_workers=2)


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path != '/api/pier-traffic':
            return self.send_error(404)
        boats, flights = workers.map(Feed.snapshot, [water, air])
        body = json.dumps(dict(now=time(), ferries=boats, helicopters=flights),
                          allow_nan=False, separators=(',', ':')).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        try:
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass  # Navigating or pausing cancels a pending browser request.


if __name__ == '__main__':
    ThreadingHTTPServer(('127.0.0.1', 8094), Handler).serve_forever()
