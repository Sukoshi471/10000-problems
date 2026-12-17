import unittest
from pickup import check


class PickupTests(unittest.TestCase):
    def test_question(self):
        self.assertEqual(check(75,65,70), (-10,5,60,5))

    def test_no_decreases(self):
        self.assertEqual(check(75,66,66), (-9,9,57,0))
        self.assertEqual(check(75,75,75), (0,0,75,0))

    def test_surplus(self):
        self.assertEqual(check(75,79,70), (4,5,74,-9))

    def test_invalid(self):
        for args in [(5,0,4),(4,5,6),(9,2,7),(3,2.5,2)]:
            with self.assertRaises(ValueError):
                check(*args)
