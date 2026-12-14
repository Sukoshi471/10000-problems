import io
import unittest
from contextlib import redirect_stdout, redirect_stderr

from hoop_fit import main


class HoopTests(unittest.TestCase):
    def call(self, options):
        with redirect_stdout(io.StringIO()) as output:
            code = main(options.split())
        return code, output.getvalue()

    def test_both_limits_and_selection(self):
        code, out = self.call("42 56 --count 14 --hoops 7 5 6 6 --fabric 8 9 --gap .5 --grip 1")
        self.assertEqual(code, 0)
        self.assertEqual(out.splitlines(), [
            "5 in | square side 7 in | corners too close to rim",
            "6 in | square side 8 in | fits",
            "7 in | square side 9 in | fabric too small",
            "Smallest fit: 6 in"])

    def test_metric_exact(self):
        self.assertEqual(self.call(
            "42 56 --count 14 --unit cm --hoops 12.7 --fabric 14.7 15 --gap 0 --grip 1"
        )[0], 0)

    def test_short_by_millionth(self):
        self.assertEqual(self.call(
            "42 56 --count 14 --hoops 4.999999 --fabric 10 10 --gap 0 --grip 0"
        )[0], 1)

    def test_both_fail(self):
        code, out = self.call("42 56 --count 14 --hoops 5 --fabric 4 10 --gap 8 --grip 0")
        self.assertEqual(code, 1)
        self.assertIn("corners too close to rim, fabric too small", out)

    def test_bad_input(self):
        for item in ["--gap -1", "--grip NaN", "--count 0", "--hoops inf", "--fabric 1 0"]:
            with self.subTest(item=item), redirect_stderr(io.StringIO()), self.assertRaises(SystemExit) as e:
                self.call("42 56 --count 14 --hoops 5 --fabric 9 9 --gap 1 --grip 1 " + item)
            self.assertEqual(e.exception.code, 2)
