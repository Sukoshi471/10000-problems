from unittest import TestCase
from audit import audit


class Tests(TestCase):
    def test_private(self):
        r = audit([{"SourceFile":"private","GPS:GPSLatitude":"secret","ExifIFD:SerialNumber":0}])
        self.assertEqual(r, [["GPS:GPSLatitude","ExifIFD:SerialNumber"]])

    def test_groups(self):
        self.assertEqual(audit([{"SourceFile":"x","IPTC:City":"","XMP:City":"x"}], "iptc:city"), [["IPTC:City"]])

    def test_empty_match(self):
        self.assertEqual(audit([{"SourceFile":"a","Artist":"Name"}]), [[]])

    def test_invalid(self):
        for data in ([],{},[1],[{}],[{"SourceFile":"x"}],[{"SourceFile":"x","ExifTool:Error":"secret"}]):
            with self.assertRaises(ValueError):
                audit(data)

    def test_invalid_rule(self):
        with self.assertRaises(ValueError):
            audit([], "*")
