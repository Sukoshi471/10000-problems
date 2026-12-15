from unittest import TestCase
from media_links import inspect


class Check(TestCase):
    def test_siblings(self):
        self.assertEqual(inspect("0 @I1@ INDI\n1 SOUR @S@\n2 OBJE @M@\n3 NOTE private\n2 OBJE @M@\n1 SOUR @S@\n2 OBJE @M@".splitlines()),
                         {"links":3,"review":[{"parent":2,"lines":[3,5]}]})

    def test_shared(self):
        self.assertFalse(inspect(["0 INDI","1 OBJE @a@","0 INDI","1 OBJE @a@"])["review"])

    def test_invalid(self):
        for data in [[],["0 HEAD","2 OBJE @M@"],["0 OBJE","1 FILE test.jpg"]]:
            with self.assertRaises(ValueError):
                inspect(data)
