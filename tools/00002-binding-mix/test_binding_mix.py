import subprocess
import sys
import unittest
from itertools import product
from pathlib import Path

from binding_mix import balance, inches, inventory, measure


class BindingTest(unittest.TestCase):
    def test_trial_join(self):
        cuts = balance(12*8, 2*8, 0, inventory(["7", "7"]))
        self.assertEqual(sum(cuts) - 2*8, 12*8)

    def test_48_prints(self):
        cuts = balance(320*8, 2*8, 12*8, inventory(["48x10"]))
        self.assertEqual(cuts, [71]*48)
        self.assertEqual(inches(cuts[0]), "8.875")

    def test_stock_limits(self):
        self.assertEqual(balance(20*8, 16, 0, inventory(["10","5","10"])), [76,40,76])

    def test_too_short(self):
        with self.assertRaisesRegex(ValueError, "short by 90 inches"):
            balance(320*8, 16, 12*8, inventory(["48x7"]))

    def test_invalid(self):
        for item in ["-3", "1/0", "0x8", "9999x8", "3.1", "nan", "x3", "1x2x3"]:
            with self.assertRaises(ValueError):
                inventory([item])
        for args in [(0,1,0,[3]), (10,0,0,[10]), (10,3,0,[5,20]), (1,1,0,[])]:
            with self.assertRaises(ValueError):
                balance(*args)

    def test_eighths(self):
        self.assertEqual(measure("3/8"), measure("0.375"))

    def test_small_inventories(self):
        for caps in product(range(4, 11), repeat=3):
            for perimeter in range(1, sum(caps) - 3):
                cuts = balance(perimeter, 2, 0, caps)
                self.assertEqual(sum(cuts), max(perimeter + 4, 12))
                for cut, cap in zip(cuts, caps):
                    self.assertTrue(4 <= cut <= cap)
                    self.assertTrue(cut == cap or max(cuts) - cut <= 1)

    def test_cli(self):
        command = [sys.executable, str(Path(__file__).with_name("binding_mix.py")), "320", "2", "12"]
        good = subprocess.run(command + ["48x10"], capture_output=True, text=True, check=True)
        self.assertIn("Open strip 332 in", good.stdout)
        bad = subprocess.run(command + ["48x7"], capture_output=True, text=True)
        self.assertEqual(bad.returncode, 2)
        self.assertFalse(bad.stdout)


if __name__ == "__main__":
    unittest.main()
