import unittest
from neck import plan


class NeckTests(unittest.TestCase):
    def test_dense(self):
        rows = plan(100, 30, 29)
        self.assertEqual(rows[0][0], 71)
        self.assertEqual(max(x[1] for x in rows), 1)
        self.assertEqual(max(x[2] for x in rows), 2)

    def test_conservation(self):
        for end in range(2, 30):
            for depth in range(2, end+1):
                for n in range(1, depth+1):
                    rows = plan(end, depth, n)
                    self.assertEqual(sum(r[1] for r in rows), n)
                    self.assertEqual(sum(r[2] for r in rows), n)
                    self.assertTrue(all(not r[2] for r in rows if not r[0]%2))

    def test_invalid(self):
        for args in [(2,3,1),(2,1,1),(8,2,3),(8,5,0)]:
            with self.assertRaises(ValueError):
                plan(*args)
