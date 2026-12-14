import io
import json
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path

from ged_inventory import inspect_lines, main


class InventoryTests(unittest.TestCase):
    def test_context(self):
        result = inspect_lines("""0 @I1@ INDI
1 NAME Secret
2 _MIDN Ann
2 GIVN Anna
1 _MIDN Private
1 NOTE _MIDN
0 @I2@ INDI
1 NAME
2 _MIDN Ann
2 GIVN Alice ANN
""".splitlines())
        self.assertEqual(result, {"extensions": {"INDI/NAME/_MIDN": 2, "INDI/_MIDN": 1},
                                  "review_name_lines": [2]})

    def test_name_scope_and_eof(self):
        result = inspect_lines(["0 INDI", "1 NAME", "2 GIVN Rae", "1 NAME", "2 _MIDN Rae"])
        self.assertEqual(result["review_name_lines"], [4])

    def test_blank_and_unicode(self):
        result = inspect_lines(["0 INDI", "", "1 NAME", "2 _MIDN Éva  Lu", "2 GIVN Zoë ÉVA Lu"])
        self.assertEqual(result["review_name_lines"], [])

    def test_invalid(self):
        for data in [[], ["1 NAME"], ["0 INDI", "2 _MIDN X"], ["0 HEAD", "bad"]]:
            with self.subTest(data=data), self.assertRaises(ValueError):
                inspect_lines(data)

    def test_comparison_and_privacy(self):
        with tempfile.TemporaryDirectory() as folder:
            a, b = Path(folder) / "private", Path(folder) / "after"
            a.write_bytes(b"\xef\xbb\xbf0 @Private@ INDI\r\n1 NAME Secret\r\n2 _MIDN Hidden")
            b.write_bytes(b"0 INDI\n1 _NEW abc")
            with redirect_stdout(io.StringIO()) as out:
                main([str(a), str(b)])
            for word in ["private", "secret", "hidden", "abc"]:
                self.assertNotIn(word, out.getvalue().lower())
            self.assertEqual(json.loads(out.getvalue())["count_changes"],
                             {"INDI/NAME/_MIDN": -1, "INDI/_NEW": 1})
            self.assertTrue(a.read_bytes().endswith(b"Hidden"))

    def test_error_does_not_print_path_or_value(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "secret.ged"
            for value in [None, b"secret\xff", b"secret"]:
                if value is not None:
                    path.write_bytes(value)
                with redirect_stderr(io.StringIO()) as err, self.assertRaises(SystemExit) as exc:
                    main([str(path)])
                self.assertEqual(exc.exception.code, 2)
                self.assertNotIn("secret", err.getvalue())
