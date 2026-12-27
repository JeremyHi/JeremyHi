import json
import unittest
from unittest.mock import patch

from traffic import Feed, FeedMessage, Subway, crossings, ferries, helicopters


class TrafficTest(unittest.TestCase):
    def train_feed(self):
        feed = FeedMessage()
        feed.header.gtfs_realtime_version = '2.0'
        feed.header.timestamp = 1000
        v = feed.entity.add(id='train').vehicle
        v.trip.trip_id = 'private'
        v.trip.start_date = '20261226'
        v.trip.route_id = 'Q'
        v.stop_id = 'R30N'
        v.timestamp = 755
        v.current_status = v.STOPPED_AT
        u = feed.entity.add(id='update').trip_update
        u.trip.CopyFrom(v.trip)
        u.stop_time_update.add(stop_id='Q01N').arrival.time = 1200
        return feed

    def test_rail(self):
        for route, city, brooklyn in [('B','D22','R30'), ('D','D22','R31'),
                                      ('N','Q01','R31'), ('Q','Q01','R30')]:
            for direction in ('N', 'S'):
                feed = self.train_feed()
                v, u = feed.entity[0].vehicle, feed.entity[1].trip_update
                v.trip.route_id = u.trip.route_id = route
                a, b = (city, brooklyn) if direction == 'S' else (brooklyn, city)
                v.stop_id = a+direction
                u.stop_time_update[0].stop_id = b+direction
                result = crossings(feed.SerializeToString(), 1002)
                self.assertEqual(result, dict(timestamp=1000, reports=[
                    dict(route=route, origin=a+direction, destination=b+direction, at=755, arrival=1200)]))

    def test_rail_suppression(self):
        for reason in ('tunnel', 'station', 'skip', 'mismatch', 'cancel', 'alert', 'reversed', 'no_event'):
            feed = self.train_feed()
            v, u = feed.entity[0].vehicle, feed.entity[1].trip_update
            nxt = u.stop_time_update[0]
            if reason == 'tunnel':
                nxt.stop_id = 'R29N'
                u.stop_time_update.add(stop_id='Q01N').arrival.time = 1300
            elif reason == 'station':
                nxt.stop_id = v.stop_id
            elif reason == 'skip':
                nxt.schedule_relationship = nxt.SKIPPED
            elif reason == 'mismatch':
                u.trip.start_date = '20261225'
            elif reason == 'cancel':
                u.trip.schedule_relationship = u.trip.CANCELED
            elif reason == 'alert':
                feed.entity.add(id='hold').alert.informed_entity.add().trip.CopyFrom(v.trip)
            elif reason == 'reversed':
                nxt.stop_id = 'Q01S'
            else:
                v.ClearField('timestamp')
            self.assertEqual(crossings(feed.SerializeToString(), 1002)['reports'], [], reason)

    @patch('traffic.read')
    def test_rail_cache_expiry(self, read):
        read.return_value = self.train_feed().SerializeToString()
        line = Subway('nqrw')
        with patch('traffic.time', return_value=1005):
            self.assertTrue(line.snapshot()['reports'])
            self.assertEqual(line.snapshot()['timestamp'], 1000)
        with patch('traffic.time', return_value=1060):
            self.assertIsNone(line.snapshot())
        read.assert_called_once()
        with self.assertRaises(ValueError):
            crossings(read.return_value, 1060)

    def test_boats(self):
        feed = FeedMessage()
        feed.header.gtfs_realtime_version = '2.0'
        v = feed.entity.add(id='boat').vehicle
        v.vehicle.id = 'private'
        v.timestamp = 100
        v.position.latitude = 40.703
        v.position.longitude = -74.004
        v.position.speed = 6
        source = Feed('', ferries, 40)
        source.update(feed.SerializeToString(), 104)
        v.timestamp = 109
        v.position.longitude += .0006
        source.update(feed.SerializeToString(), 110)
        source.update(feed.SerializeToString(), 111)
        trail = source.tracks['private']
        self.assertEqual(len(trail), 2)
        self.assertAlmostEqual(trail[-1]['course'], 90)
        self.assertAlmostEqual(trail[-1]['x'], -503, delta=1)
        self.assertAlmostEqual(trail[-1]['z'], 166.65, delta=1)
        v.timestamp = 110
        v.position.longitude += .005
        source.update(feed.SerializeToString(), 111)
        self.assertEqual(len(trail), 1, 'a discontinuity must break the track')

    @patch('traffic.time', return_value=102)
    @patch('traffic.read')
    def test_aircraft(self, read, now):
        base = dict(hex='private', flight='flight', category='A7', seen_pos=1,
                    alt_geom=500, gs=20, track=270, lat=40.705, lon=-74.001)
        ac = [base, dict(base, hex='plane', category='A3'),
              dict(base, hex='landed', alt_baro='ground'), dict(base, hex='old', seen_pos=25),
              dict(base, hex='missing', lat=None)]
        read.return_value = json.dumps(dict(ac=ac, now=100000))
        source = Feed('', helicopters, 20)
        first = source.snapshot()
        self.assertTrue(first['available'])
        self.assertEqual(len(first['tracks']), 1)
        self.assertNotIn('private', json.dumps(first))
        self.assertNotIn('flight', json.dumps(first))
        fix = first['tracks'][0][0]
        self.assertEqual(fix['at'], 99)
        self.assertEqual(fix['h'], 152.4)
        self.assertAlmostEqual(fix['speed'], 10.29)
        self.assertEqual(source.snapshot(), first)
        read.assert_called_once()
        now.return_value = 120
        self.assertEqual(source.snapshot()['tracks'], [])

    @patch('traffic.read', side_effect=TimeoutError)
    def test_offline(self, read):
        source = Feed('', helicopters, 20)
        with self.assertLogs(level='WARNING'):
            self.assertEqual(source.snapshot(), dict(available=False, tracks=[]))
        source.snapshot()
        read.assert_called_once()


if __name__ == '__main__':
    unittest.main()
