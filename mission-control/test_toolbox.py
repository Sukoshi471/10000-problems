import runpy
import unittest
from pathlib import Path


class ToolboxTests(unittest.TestCase):
    def test_examples(self):
        app = runpy.run_path(str(Path(__file__).resolve().parents[1]/"toolbox.py"))
        for key, (_, _, values, texts, _) in app["TOOLS"].items():
            with self.subTest(key=key):
                result = app["run"](key, values, texts)
                self.assertTrue(result)
                if key=="12":
                    self.assertIn("访谈",result)
                    self.assertEqual(result.count("<section>"),2)
