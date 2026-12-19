import unittest
from pairs import pair


class Tests(unittest.TestCase):
    def test_paths(self):
        self.assertEqual(pair(["a/X.JPG\t4"], ["b/X.NEF", "a\\X.arw\t3"]),
                         [["a/X.JPG", "4", "a/X.arw", "3", "different"]])

    def test_duplicate(self):
        for picks, raws in [(["x.jpg"], ["x.arw", "x.dng"]),
                            (["x.jpg","x.jpeg"], ["x.nef"])]:
            self.assertTrue(all(r[4]=="ambiguous" and not r[2] for r in pair(picks,raws)))

    def test_absent_and_unrated(self):
        rows=pair(["a.jpg","b.jpg","c.jpg\t0"],["a.dng","c.orf\t0"])
        self.assertEqual([r[4] for r in rows],["paired","missing","same"])

    def test_reject(self):
        for a,b in [([],["a.arw"]),(["a.jpg"],[]),(["a.jpg\t6"],["a.arw"]),(["a.png"],["a.arw"])]:
            with self.assertRaises(ValueError):
                pair(a,b)
