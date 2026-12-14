import subprocess
import sys
import unittest
from fractions import Fraction
from pathlib import Path

from warp_capacity import display, plan


class WarpTests(unittest.TestCase):
    def test_four_yards(self):
        self.assertEqual(plan(144, 25, waste=24, gap=2, hem=1, goal=5),
                         (4, 6, 23, Fraction("20.4")))

    def test_exact_fit(self):
        self.assertEqual(plan(71, 25, 3, 2, 1, 10, 10, 2), (2, 0, 35, 25))

    def test_no_outer_gaps(self):
        self.assertEqual(plan(10, 10, gap=100), (1, 0, 110, None))
        self.assertEqual(plan(9, 10, gap=100, goal=2), (0, 9, 1, 0))

    def test_invalid(self):
        for options in [dict(waste=11), dict(shrink=100), dict(goal=0), dict(hem=-1)]:
            with self.assertRaises(ValueError):
                plan(10, 3, **options)

    def test_limits(self):
        self.assertEqual(plan(5, 3, waste=5), (0, 0, 3, None))
        self.assertEqual(display(Fraction(1,3)), "0.333")
        self.assertEqual(display(Fraction(1,3), True), "0.334")

    def test_round_trip(self):
        for length in range(1, 10):
            for gap in range(5):
                for n in range(1, 15):
                    warp = (length + 2) * Fraction(107, 89) * n + 5 + gap * (n - 1)
                    args = (length, 5, gap, 1, 11, 7, n)
                    self.assertEqual(plan(warp, *args)[::3], (n, length))
                    self.assertEqual(plan(warp - Fraction(1, 10000), *args)[0], n - 1)

    def test_cli(self):
        command = [sys.executable, str(Path(__file__).with_name("warp_capacity.py"))]
        ok = subprocess.run(command + ["0.3", "0.1"], capture_output=True, text=True, check=True)
        self.assertIn("Whole pieces: 3", ok.stdout)
        for bad in ["nan", "1e90", "-2", "0"]:
            self.assertEqual(subprocess.run(command + [bad, "1"], capture_output=True).returncode, 2)


if __name__ == "__main__":
    unittest.main()
