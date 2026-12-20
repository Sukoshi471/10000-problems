import unittest
from quilt import cuts


class TestCuts(unittest.TestCase):
    def test_example(self):
        self.assertEqual(cuts(120,150,10,5), [(140,170),(130,160)])

    def test_decimal(self):
        self.assertEqual(cuts("1,5",2,0,"0.25"), [(1.5,2),(2,2.5)])

    def test_invalid(self):
        for args in [(0,1,2,3),(1,2,-1,3),(1,2,3,""),(1,2,3,"NaN")]:
            with self.assertRaises(ValueError):
                cuts(*args)
