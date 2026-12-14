import io
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from review_sheet import read_rows, render, sections


class ReviewTests(unittest.TestCase):
    def test_exact_and_floor(self):
        rows = read_rows(io.StringIO("3599.999999\t90000.04\tHi\n"))
        self.assertEqual(render(rows), "#1  00:59:59 – 25:00:00  Hi\n")
        self.assertIn("00:59:59.999999 – 25:00:00.040000", render(rows, precise=True))

    def test_empty_point_preserved(self):
        self.assertEqual(read_rows(io.StringIO("\n0\t0\n")), [(2, 0, 0, "")])

    def test_invalid(self):
        for line in ["-1\t2", "\\\t20\t30", "2\t1", "1.1234567\t2", "1", "0\tNaN", "1\t2\tA\x00"]:
            with self.subTest(line=line), self.assertRaisesRegex(ValueError, "line 2"):
                read_rows(io.StringIO("0\t0\n" + line))
        with self.assertRaises(ValueError):
            read_rows(io.StringIO(""))

    def test_html_escaped(self):
        html = render(read_rows(io.StringIO("0\t1\t<script>bad()</script>&\n")), html=True)
        self.assertNotIn("<script>", html)
        self.assertIn("&lt;script&gt;bad()&lt;/script&gt;&amp;", html)

    def test_balancing(self):
        rows = read_rows(io.StringIO("0\t1\t123456\n1\t2\tABC\n2\t3\tDEF"))
        self.assertEqual(list(sections(rows, 2)), [rows[:1], rows[1:]])
        for count in [0, 4]:
            with self.assertRaises(ValueError):
                render(rows, count)

    def test_no_lost_labels(self):
        rows = [(i, i, i, "a" * (i**3 % 17)) for i in range(33)]
        for count in range(1, 34):
            groups = list(sections(rows, count))
            self.assertEqual(len(groups), count)
            self.assertTrue(all(groups))
            self.assertEqual([row for group in groups for row in group], rows)

    def test_cli(self):
        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp)/"input.txt"
            output = Path(tmp)/"review.html"
            cmd = [sys.executable, str(Path(__file__).with_name("review_sheet.py")),
                   str(source), str(output), "--reviewers", "2"]
            source.write_text("0\t0\t一\n1\t2\t二", encoding="utf-8-sig")
            subprocess.run(cmd, capture_output=True, check=True)
            report = output.read_text(encoding="utf-8")
            self.assertEqual(report.count("<section>"), 2)
            self.assertIn("二", report)
            source.write_text("0\t1\n1\t3")
            self.assertNotEqual(subprocess.run(cmd, capture_output=True).returncode, 0)
            self.assertEqual(output.read_text(encoding="utf-8"), report)
