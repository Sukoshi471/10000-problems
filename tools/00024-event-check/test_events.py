import unittest
from events import find


class TestEvents(unittest.TestCase):
    def test_lines(self):
        self.assertEqual(find("0 @I@ INDI\n1 BIRT\n2 DATE 1900\n1 BIRT\n2 DATE 1900"), [(1,"BIRT",[2,4])])

    def test_scope(self):
        self.assertEqual(find("0 @A@ INDI\n1 BIRT\n2 DATE 1900\n0 @B@ INDI\n1 BIRT\n2 DATE 1900\n1 DEAT\n1 DEAT"), [])

    def test_bad(self):
        for text in ("", "0 HEAD", "0 @A@ INDI\n2 DATE 1900"):
            with self.assertRaises(ValueError):
                find(text)
