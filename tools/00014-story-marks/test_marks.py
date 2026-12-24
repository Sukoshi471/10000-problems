import unittest
from marks import bookmarks


class TestMarks(unittest.TestCase):
    def test_order(self):
        self.assertEqual(bookmarks("100:00:00 B\n1:05 故事 A"), "00:01:05 故事 A\n100:00:00 B")

    def test_invalid(self):
        for value in ("","1:60 X","00:00","0:01 A\n00:00:01 B"):
            with self.assertRaises(ValueError):
                bookmarks(value)
