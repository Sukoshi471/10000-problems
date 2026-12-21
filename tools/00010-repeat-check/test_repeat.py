import unittest
from repeat import position


class TestRepeat(unittest.TestCase):
    def test_check(self):
        self.assertEqual(position(3,10,5,2), (1,5,True))
        self.assertEqual(position(3,10,5,8), (2,3,False))

    def test_single(self):
        self.assertEqual(position(4,4,4,5), (6,4,True))

    def test_invalid(self):
        for args in [(3,10,11,0),(1,1,1,-1),(4,2,3,0),(0,1,1,0)]:
            with self.assertRaises(ValueError):
                position(*args)
