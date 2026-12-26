import unittest
from paths import review


class TestPaths(unittest.TestCase):
    def test_scope(self):
        ged = "0 HEAD\n1 FILE tree.ged\n0 @M@ OBJE\n1 FILE C:\\Å\\猫.jpg\n1 FILE https://test/a.jpg\n1 FILE x/A.JPG"
        self.assertEqual(review(ged, ["猫.jpg","b/猫.jpg","A.jpg"]),
                         [("C:\\Å\\","猫.jpg",4,2),("x/","A.JPG",6,0)])

    def test_inline(self):
        self.assertEqual(review("0 @I@ INDI\n1 OBJE\n2 FILE a.png",["a.png"]),[(".","a.png",3,1)])

    def test_bad(self):
        for s in ["0 HEAD\n1 FILE x.ged","0 OBJE\n2 FILE a","", "bad"]:
            with self.assertRaises(ValueError):
                review(s,["x"])
