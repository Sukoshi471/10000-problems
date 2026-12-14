import csv
import subprocess
import sys
import unittest
from fractions import Fraction
from pathlib import Path

from gauge_drift import compare


class GaugeTest(unittest.TestCase):
    def test_multiple(self):
        rows = compare(90, 20, (5, 10), [90, 100], [18, 20])
        self.assertEqual([r[-1] for r in rows], ["inside", "above", "below", "inside"])
        self.assertEqual(rows[0][2:4], (100, 10))

    def test_negative(self):
        row, = compare(100, 20, (-6, -5), [94], [20])
        self.assertEqual(row[-1], "inside")

    def test_uncertainty(self):
        row, = compare(90, 20, (5, 10), [90], [18], 1)
        self.assertEqual(row[-1], "borderline")
        self.assertEqual(row[4:6], (Fraction(1800,19) - 90, Fraction(1800,17) - 90))

    def test_interval_contains_range(self):
        row, = compare(90, 20, (5, 6), [100], [20], 2)
        self.assertEqual(row[-1], "borderline")

    def test_monotonic(self):
        rows = compare(90, 20, (0, 10), [90], list(range(10, 50)), 1)
        for first, second in zip(rows, rows[1:]):
            self.assertGreater(first[2], second[2])
            self.assertLess(first[4], first[3])
            self.assertGreater(first[5], first[3])

    def test_invalid(self):
        for args in [((2,1), [2], [3], 0), ((1,2), [0], [3], 0),
                     ((1,2), [1], [3], 3), ((1,2), [1], [3], -1),
                     ((1,2), [1] * 101, [3] * 100, 0)]:
            with self.assertRaises(ValueError):
                compare(100, 20, *args)

    def test_cli(self):
        cmd = [sys.executable, str(Path(__file__).with_name("gauge_drift.py")),
               "100", "20", "--ease", "-8", "-4", "--sizes", "94", "--swatches"]
        result = subprocess.run(cmd + ["20"], capture_output=True, text=True, check=True)
        row, = csv.DictReader(result.stdout.splitlines())
        self.assertEqual(row["status"], "inside")
        for value in ["nan", "0", "1e999", "=1+1"]:
            failed = subprocess.run(cmd + [value], capture_output=True)
            self.assertEqual(failed.returncode, 2)
            self.assertFalse(failed.stdout)


if __name__ == "__main__":
    unittest.main()
