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
AIRCRAFT = 'https://opendata.adsb.fi/api/v3/lat/40.7015/lon/-73.9974/dist/12'
SUBWAY = 'https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs-'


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


# Nose-to-tail length in metres by ADS-B emitter category. A1 is light, A2
# small, A3 large (most airliners), A4 the 757 and A5 heavy.
LENGTHS = dict(A1=9, A2=19, A3=39, A4=47, A5=64)


def aircraft(data):
    """Yield ('air' or 'planes', fix) from one shared response."""
    feed = json.loads(data)
    for a in feed['ac']:
        size = LENGTHS.get(a.get('category'))
        copter = a.get('category') == 'A7'
        if not (copter or size) or not a.get('hex') or a.get('alt_baro') == 'ground':
            continue
        feet = a.get('alt_geom')
        if not finite(feet):
            feet = a.get('alt_baro')
        age = a.get('seen_pos')
        if not finite(feet) or not (25 if copter else 250) < feet < (4000 if copter else 16000) or not finite(age) or age < 0:
            continue
        knots = a.get('gs')
        yield (a['hex'], feed['now']/1000-age, a.get('lat'), a.get('lon'),
               feet*.3048, knots*.514444 if finite(knots) else 0, a.get('track'), size or 0)


def helicopters(data):
    return (fix for fix in aircraft(data) if not fix[7])


def airplanes(data):
    return (fix for fix in aircraft(data) if fix[7])


def read(url):
    request = Request(url, headers={'User-Agent': 'Pier1 / jeremyhi.us'})
    with urlopen(request, timeout=3) as response:
        data = response.read(1_000_001)
        if len(data) > 1_000_000:
            raise ValueError('Oversize feed')
        return data


class Source:
    """One upstream response, shared by every feed decoded from it."""
    def __init__(self, url):
        self.url = url
        self.lock = Lock()
        self.next_poll = 0
        self.data = None

    def get(self):
        with self.lock:
            if monotonic() >= self.next_poll:
                try:
                    self.data = read(self.url)
                except Exception as error:
                    logging.warning('%s unavailable (%s)', self.url.split('/')[2],
                                    getattr(error, 'code', type(error).__name__))
                    self.data = None
                self.next_poll = monotonic() + (4 if self.data else 30)
            return self.data


class Feed:
    def __init__(self, url, decode, ttl, source=None):
        self.url, self.decode, self.ttl, self.source = url, decode, ttl, source
        self.lock = Lock()
        self.tracks = {}
        self.next_poll = 0
        self.available = False

    def update(self, data, now):
        # Keep a short trail for interpolation, even on the first page view.
        # The projection matches scripts/scenes/city_model.py. Units are metres,
        # seconds, and clockwise degrees from north. Never publish IDs.
        for key, at, lat, lon, h, speed, bearing, *size in self.decode(data):
            if not all(map(finite, (lat, lon, at, speed))) or not -2 <= now-at < self.ttl:
                continue
            x, z = (lon+73.99744)*84400, (lat-40.7015)*111100
            plane = size and size[0]
            limit = 300 if plane else 100 if h else 22
            # Airliners stay visible for miles. Boats and helicopters matter
            # only around the harbour.
            near = -5000 < x < 700 and -1400 < z < 5000
            wide = -22000 < x < 4000 and -9000 < z < 22000
            if not 0 <= speed <= limit or not (wide if plane else near):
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
            fix = dict(at=round(at, 2), x=round(x, 2), z=round(z, 2),
                       h=round(h, 2), speed=round(speed, 2), course=course)
            if plane:
                fix['size'] = plane
            trail.append(fix)
            del trail[:-6]

    def snapshot(self):
        with self.lock:
            if monotonic() >= self.next_poll:
                try:
                    data = self.source.get() if self.source else read(self.url)
                    if data is None:
                        raise ValueError('No upstream response')
                    self.update(data, time())
                    self.available = True
                except Exception as error:
                    logging.warning('%s unavailable (%s)', self.decode.__name__, getattr(error, 'code', type(error).__name__))
                    self.available = False
                self.next_poll = monotonic() + (4 if self.available else 30)
            now = time()
            self.tracks = {k: v for k, v in self.tracks.items() if now-v[-1]['at'] < self.ttl}
            return dict(available=self.available, tracks=list(self.tracks.values()))


def crossings(data, now):
    """Return source observations, not synthetic coordinates or train IDs."""
    feed = FeedMessage.FromString(data)
    stamp = feed.header.timestamp
    if not -3 <= now - stamp < 60 or feed.header.incrementality:
        raise ValueError('Need a fresh full subway feed')
    updates, delayed = {}, set()
    for e in feed.entity:
        if e.HasField('alert'):
            delayed.update(i.trip.trip_id for i in e.alert.informed_entity)
        if e.HasField('trip_update'):
            u = e.trip_update
            if u.trip.trip_id in updates or e.is_deleted:
                delayed.add(u.trip.trip_id)
            updates[u.trip.trip_id] = u
    reports = []
    for e in feed.entity:
        if not e.HasField('vehicle') or e.is_deleted:
            continue
        v = e.vehicle
        trip = v.trip
        route = trip.route_id
        u = updates.get(trip.trip_id)
        if (not trip.trip_id or not trip.start_date or trip.trip_id in delayed or
                not u or u.trip.start_date != trip.start_date or u.trip.route_id != route or
                trip.schedule_relationship or u.trip.schedule_relationship or
                route not in ('B', 'D', 'N', 'Q') or not u.stop_time_update):
            continue
        # NYCT keeps the last station event in VehiclePosition. A trip still
        # listing that stop first has no evidence of departure. Never search
        # ahead past a tunnel stop, skip or canceled service.
        nxt = u.stop_time_update[0]
        if (v.current_status != v.STOPPED_AT or nxt.schedule_relationship or
                not v.timestamp or v.timestamp > stamp or not nxt.HasField('arrival')):
            continue
        a, b = v.stop_id, nxt.stop_id
        city = 'D22' if route in ('B', 'D') else 'Q01'
        south = a == city+'S' and b in ('R30S', 'R31S')
        north = b == city+'N' and a in ('R30N', 'R31N')
        if not (north or south):
            continue
        arrival = nxt.arrival.time
        if not 240 <= arrival-v.timestamp <= 840 or arrival <= stamp:
            continue
        reports.append(dict(route=route, origin=a, destination=b, at=v.timestamp, arrival=arrival))
    return dict(timestamp=stamp, reports=reports)


class Subway:
    def __init__(self, group):
        self.url = SUBWAY + group
        self.lock = Lock()
        self.next_poll = 0
        self.result = None

    def snapshot(self):
        with self.lock:
            if monotonic() >= self.next_poll:
                try:
                    self.result = crossings(read(self.url), time())
                except Exception as error:
                    logging.warning('Subway feed unavailable (%s)', type(error).__name__)
                    self.result = None
                self.next_poll = monotonic() + (12 if self.result else 30)
            if self.result and time() - self.result['timestamp'] < 60:
                return self.result
            return None


water = Feed(FERRIES, ferries, 40)
sky = Source(AIRCRAFT)
air = Feed(AIRCRAFT, helicopters, 20, sky)
planes = Feed(AIRCRAFT, airplanes, 20, sky)
workers = ThreadPoolExecutor(max_workers=3)
rail = [Subway('bdfm'), Subway('nqrw')]
rail_workers = ThreadPoolExecutor(max_workers=2)


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/api/pier-traffic?trains=1':
            groups = list(rail_workers.map(Subway.snapshot, rail))
            result = dict(now=time(), groups=groups)
        elif self.path == '/api/pier-traffic':
            boats, flights, jets = workers.map(Feed.snapshot, [water, air, planes])
            result = dict(now=time(), ferries=boats, helicopters=flights, airplanes=jets)
        else:
            return self.send_error(404)
        body = json.dumps(result, allow_nan=False, separators=(',', ':')).encode()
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
