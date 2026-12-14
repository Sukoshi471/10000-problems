from io import StringIO
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from label_clock import convert, micros


class Labels(unittest.TestCase):
    def test_notes(self):
        self.assertEqual(convert(StringIO("0 - Intro\n\n25:00:01,02 — A - B\n")),
                         "0.000000\t0.000000\tIntro\n90001.020000\t90001.020000\tA - B\n")

    def test_csv(self):
        self.assertEqual(convert(StringIO('Title,Start,End\n"A, B",90:05.123456,5406\n'), "csv"),
                         "5405.123456\t5406.000000\tA, B\n")

    def test_time_validation(self):
        for value in ["", "-1", "NaN", "01:60", "1:60:00", "1:0:00", "1.0000001", "1e6"]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                micros(value)

    def test_bad_records(self):
        for row in ["2,1,X", "0,1,", "0,1", "1,,X\n0,,Y", '0,,"X\nY"', '0,,"X', "0,,a\tb"]:
            with self.subTest(row=row), self.assertRaisesRegex(ValueError, "line"):
                convert(StringIO("start,end,title\n" + row), "csv")

    def test_bad_headers(self):
        for text in ["start,start,title\n0,0,X", "start,title\n", "start,name\n0,X"]:
            with self.assertRaises(ValueError):
                convert(StringIO(text), "csv")

    def test_duration(self):
        with self.assertRaisesRegex(ValueError, "line 2"):
            convert(StringIO("start\tend\ttitle\n1\t2\tX"), "tsv", "1.999999")
        self.assertIn("2.000000", convert(StringIO("2 - X"), duration="2"))

    def test_cli(self):
        with tempfile.TemporaryDirectory() as tmp:
            source, dest = Path(tmp)/"input.csv", Path(tmp)/"out.txt"
            cmd = [sys.executable, str(Path(__file__).with_name("label_clock.py")),
                   str(source), str(dest), "--format", "semicolon"]
            source.write_text("start;title\n1;OK\nx;Oops", encoding="utf-8")
            self.assertNotEqual(subprocess.run(cmd, capture_output=True).returncode, 0)
            self.assertFalse(dest.exists())
            source.write_text("start;title\n0,01;第一章", encoding="utf-8-sig")
            subprocess.run(cmd, capture_output=True, check=True)
            self.assertEqual(dest.read_text(encoding="utf-8"), "0.010000\t0.010000\t第一章\n")
            dest.write_bytes(b"keep")
            self.assertNotEqual(subprocess.run(cmd, capture_output=True).returncode, 0)
            self.assertEqual(dest.read_bytes(), b"keep")
