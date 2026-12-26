import json
import unittest
from unittest.mock import patch

from traffic import Feed, FeedMessage, ferries, helicopters


class TrafficTest(unittest.TestCase):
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
