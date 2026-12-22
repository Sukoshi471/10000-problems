import unittest
from flac_check import info, compare


class TestFlac(unittest.TestCase):
    def test_header(self):
        word = (48000 << 44) | (5 << 41) | (23 << 36) | (1 << 34)
        header = b'fLaC'+bytes([128,0,0,34])+bytes(10)+word.to_bytes(8,'big')+bytes(16)
        self.assertEqual(info(header), (6,48000,24,1 << 34))
        for bad in [header[:-1],bytes(42),b'OggS'+header[4:]]:
            with self.assertRaises(ValueError):
                info(bad)

    def test_mixdown(self):
        self.assertEqual(compare((6,48000,24,10),[(2,48000,24,9)]), ([True],-1))

    def test_unknown(self):
        for track in [(6,44100,24,5),(6,48000,24,0)]:
            self.assertIsNone(compare((6,48000,24,10),[track])[1])
