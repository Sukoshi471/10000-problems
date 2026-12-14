import io
import json
import tempfile
import unittest
from contextlib import redirect_stdout, redirect_stderr
from pathlib import Path
import header_watch as hw


class HeaderTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.folder = Path(temp.name)
        self.ref = self.file("ref", "id,name\n")

    def file(self, name, content):
        path = self.folder / name
        path.write_bytes(content.encode())
        return str(path)

    def check(self, code, *args):
        with redirect_stdout(io.StringIO()) as out:
            self.assertEqual(hw.main([self.ref, *args]), code)
        return [json.loads(s) for s in out.getvalue().splitlines()]

    def test_match(self):
        self.check(0, self.file("a", "\ufeffid,name\r\n1,secret"))

    def test_mixed(self):
        reports = self.check(2, self.file("bad", '"id'), self.ref,
                             self.file("drift", "name,id,x\n1,secret"))
        self.assertIn("error", reports[0])
        self.assertTrue(reports[1]["match"])
        self.assertTrue(reports[2]["order_changed"])
        self.assertEqual(reports[2]["extra"], ["x"])
        self.assertNotIn("secret", str(reports))

    def test_ambiguity(self):
        result, = self.check(1, self.file("a", "id, ID ,\n"))
        self.assertEqual(result["ambiguous_or_blank"], ["id", ""])
        self.assertEqual(result["missing"], ["name"])

    def test_multiline(self):
        self.ref = self.file("special", 'id;"a\nb"\n')
        self.check(0, self.file("a", '"x\ny"\nid;"a\nb"\n'),
                   "--skip", "1", "--delimiter", ";")

    def test_invalid_reference(self):
        for content in ["", "a,a", ",b", "a, A "]:
            with self.assertRaises(SystemExit) as exc, redirect_stderr(io.StringIO()):
                hw.main([self.file("bad", content), self.ref])
            self.assertEqual(exc.exception.code, 2)

    def test_bad_encoding_and_empty(self):
        binary = self.folder / "bad"
        binary.write_bytes(b"\xff")
        errors = self.check(2, str(binary), self.file("empty", ""))
        self.assertTrue(all("error" in r for r in errors))
