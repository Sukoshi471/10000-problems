import unittest
from even import plan


class TestEven(unittest.TestCase):
    def test_example(self):
        self.assertEqual(plan(11,3,1), [(2,3,4,7),(1,6,7,4),(1,9,10,1)])

    def test_edges(self):
        for n in range(2,70):
            for e in range(4):
                for d in range(1,(n-2*e)//2+1):
                    rows = plan(n,d,e)
                    self.assertGreaterEqual(rows[0][0],e)
                    self.assertGreaterEqual(rows[-1][-1],e)
                    self.assertEqual(sum(r[0]+2 for r in rows)+rows[-1][-1],n)
                    gaps = [r[0] for r in rows[1:]] or [0]
                    self.assertLessEqual(max(gaps)-min(gaps),1)

    def test_invalid(self):
        for args in [(5,3),(10,4,2),(9,0),(8,1,-1)]:
            with self.assertRaises(ValueError):
                plan(*args)
