"""End-to-end interoperability using synthetic chapter notes."""
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

TOOLS = Path(__file__).resolve().parents[1] / "tools"


class Workflow(unittest.TestCase):
    def test_proof_sheet(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root/"notes.txt").write_text("0 - Intro\n1:02.5 - <访谈>\n", encoding="utf8")
            for tool, args in [
                ("00011-label-clock/label_clock.py", ["notes.txt", "labels.txt"]),
                ("00012-review-sheet/review_sheet.py",
                 ["labels.txt", "sheet.html", "--precise", "--reviewers", "2"])
            ]:
                subprocess.run([sys.executable, str(TOOLS/tool), *args], cwd=root, timeout=10,
                               check=True, capture_output=True)
            sheet = (root/"sheet.html").read_text(encoding="utf8")
            self.assertEqual(sheet.count("<section>"), 2)
            self.assertIn("00:01:02.500000", sheet)
            self.assertIn("&lt;访谈&gt;", sheet)
