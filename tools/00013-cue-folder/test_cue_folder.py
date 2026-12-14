from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

from cue_folder import batch, parse


HEAD = 'FILE "../../nonexistent disc.flac" WAVE\nTRACK 01 AUDIO\n'
CUE = HEAD + "INDEX 01 00:00:00\n"


class CueTests(unittest.TestCase):
    def test_tracks(self):
        sheet = ('TITLE "Album"\n' + CUE + 'TRACK 02 AUDIO\n  TITLE "第二首"\n'
                 'INDEX 00 01:00:00\nINDEX 01 01:00:74\n')
        self.assertEqual(parse(sheet),
                         "0.000000\t0.000000\tTrack 01\n60.986667\t60.986667\t第二首\n")

    def test_frames(self):
        self.assertIn("0.013333", parse(HEAD + "INDEX 01 00:00:01"))

    def test_no_external_paths(self):
        with patch.object(Path, "open", side_effect=AssertionError), \
                patch.object(Path, "stat", side_effect=AssertionError), \
                patch("builtins.open", side_effect=AssertionError):
            self.assertIn("Track 01", parse(CUE))

    def test_bad_sheets(self):
        for sheet in [CUE + CUE, CUE + "file b.wav WAVE", HEAD, "", CUE + "TRACK 02 AUDIO",
                      CUE.replace("AUDIO", "MODE1/2352"), CUE + "INDEX 01 00:02:00",
                      CUE + "TRACK 02 AUDIO\nINDEX 01 00:00:00", HEAD+"INDEX 01 00:00:75",
                      HEAD+"INDEX 01 00:60:00", HEAD+"PREGAP 00:01:00", CUE+"INDEX 02 00:00:02",
                      HEAD+'TITLE "a\tb"\nINDEX 01 00:01:00']:
            with self.subTest(sheet=sheet), self.assertRaises(ValueError):
                parse(sheet)

    def test_batch_validation(self):
        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp)
            target = source/"labels"
            (source/"a.cue").write_text(CUE)
            (source/"b.cue").write_text(CUE + CUE)
            with self.assertRaisesRegex(ValueError, "multiple FILE"):
                batch(source, target)
            self.assertFalse(target.exists())

    def test_cli(self):
        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp)
            target = source/"labels"
            for name in ["first.cue", "second.CUE"]:
                (source/name).write_text(CUE, encoding="utf-8-sig")
            cmd = [sys.executable, str(Path(__file__).with_name("cue_folder.py")),
                   str(source), str(target)]
            subprocess.run(cmd, capture_output=True, check=True)
            self.assertEqual(sorted(p.name for p in target.iterdir()), ["first.txt", "second.txt"])
            output = target/"first.txt"
            self.assertIn("Track 01", output.read_text())
            output.write_text("existing")
            self.assertNotEqual(subprocess.run(cmd, capture_output=True).returncode, 0)
            self.assertEqual(output.read_text(), "existing")
