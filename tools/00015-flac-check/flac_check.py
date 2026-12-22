"""Read native FLAC STREAMINFO without decoding audio."""
import argparse
from pathlib import Path


def info(header):
    if (len(header) != 42 or header[:4] != b'fLaC' or header[4] & 127
            or int.from_bytes(header[5:8], 'big') != 34):
        raise ValueError('Choose native FLAC files with STREAMINFO.')
    word = int.from_bytes(header[18:26], 'big')
    rate, channels = word >> 44, ((word >> 41) & 7) + 1
    bits, samples = ((word >> 36) & 31) + 1, word & ((1 << 36)-1)
    if not rate or bits < 4:
        raise ValueError('Invalid rate or bit depth.')
    return channels, rate, bits, samples


def read(path):
    with path.open('rb') as stream:
        return info(stream.read(42))


def compare(source, tracks):
    changes = [item[:3] != source[:3] for item in tracks]
    known = source[3] and all(t[3] and t[1] == source[1] for t in tracks)
    return changes, sum(t[3] for t in tracks)-source[3] if known else None


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('tracks', nargs='+', type=Path)
    args = parser.parse_args()
    try:
        source = read(args.source)
        tracks = list(map(read, args.tracks))
    except (ValueError, OSError) as exc:
        parser.error(str(exc))
    changes, delta = compare(source, tracks)
    print('Original channels, Hz, bits, samples', source)
    for path, item, changed in zip(args.tracks, tracks, changes):
        print(path.name, item, 'Changed' if changed else 'Match')
    print('Sample difference', delta if delta is not None else '?')
