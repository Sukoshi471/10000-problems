import subprocess
import sys
import unittest
from pathlib import Path

from sleeve_rows import plan


class SleeveTest(unittest.TestCase):
    def test_fractional(self):
        self.assertEqual(plan(60, 54, 8), [(3, 58), (5, 56), (8, 54)])

    def test_reserved(self):
        self.assertEqual(plan(60, 54, 8, skip=[5]), [(3, 58), (6, 56), (8, 54)])

    def test_capacity(self):
        self.assertEqual(plan(8, 11, 9, 1, "odd", [7, 9]), [(1, 9), (3, 10), (5, 11)])

    def test_no_change(self):
        self.assertEqual(plan(5, 5, 3), [])

    def test_invalid(self):
        for args in [(0, 2, 3), (5, 2, 3), (6, 2, 1), (6, 2, 4, 0),
                     (6, 2, 3, 2, "even"), (5, 3, 3, 2, "odd", [4])]:
            with self.assertRaises(ValueError):
                plan(*args)

    def test_spacing(self):
        for rows in range(1, 60):
            for n in range(1, rows+1):
                events = plan(2*n+1, 1, rows)
                self.assertEqual(events[-1], (rows, 1))
                for k, (row, total) in enumerate(events, 1):
                    self.assertLessEqual(abs(row - k*rows/n), 0.5)
                    self.assertEqual(total, 2*(n-k)+1)

    def test_cli(self):
        run = subprocess.run([sys.executable, str(Path(__file__).with_name("sleeve_rows.py")),
                              "60", "54", "8", "--skip", "5"], capture_output=True, text=True, check=True)
        self.assertIn("Row 6: decrease 2 -> 56 stitches", run.stdout)


if __name__ == "__main__":
    unittest.main()
