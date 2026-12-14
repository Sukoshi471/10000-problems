"""Batch-convert single-file audio CUE sheets to Audacity point labels."""

import argparse
from pathlib import Path
import re
import unicodedata


def parse(text):
    labels = []
    seen_file = False
    previous = -1
    number = 0
    index = -1
    title = None
    for line, raw in enumerate(text.splitlines(), 1):
        if not raw.strip():
            continue
        parts = raw.split(maxsplit=1)
        key = parts[0].upper()
        value = parts[1].strip() if len(parts) == 2 else ""

        def fail(message):
            raise ValueError(f"line {line}: {message}")

        if key in {"REM", "PERFORMER", "SONGWRITER", "ISRC", "CATALOG", "FLAGS", "CDTEXTFILE"}:
            continue
        if key == "FILE":
            if seen_file:
                fail("multiple FILE directives are unsupported")
            if not re.fullmatch(r'(?:"[^"]+"|[^"\s]+)\s+[A-Za-z0-9]+', value):
                fail("invalid FILE declaration")
            seen_file = True
        elif key == "TRACK":
            if not seen_file:
                fail("FILE required before TRACK")
            if number and index != 1:
                fail("previous track missing INDEX 01")
            match = re.fullmatch(r"([0-9]{2})\s+AUDIO", value.upper())
            if not match or int(match[1]) <= number:
                fail("expected ascending two-digit AUDIO tracks")
            number, index, title = int(match[1]), -1, None
        elif key == "TITLE":
            if not number:
                continue
            if title is not None or index >= 0:
                fail("expected one TITLE before indexes")
            if value.startswith('"') and value.endswith('"'):
                value = value[1:-1].strip()
            if not value or '"' in value or not value.isprintable():
                fail("invalid TITLE")
            title = value
        elif key == "INDEX":
            match = re.fullmatch(r"(0[01])\s+([0-9]{2,5}):([0-5][0-9]):([0-9]{2})", value)
            if not number or not match or int(match[4]) >= 75:
                fail("expected INDEX 00 or 01 with MM:SS:FF and frames 00–74")
            current, minutes, seconds, frames = map(int, match.groups())
            position = (minutes*60 + seconds)*75 + frames
            if current <= index or position <= previous:
                fail("duplicate or out-of-order index or timestamp")
            index, previous = current, position
            if index == 1:
                micros = (position*1_000_000 + 37)//75
                stamp = f"{micros//1_000_000}.{micros%1_000_000:06d}"
                name = title or f"Track {number:02}"
                labels.append(f"{stamp}\t{stamp}\t{name}\n")
        else:
            fail(f"unsupported directive {key!r}")
    if not number or index != 1:
        raise ValueError("expected an audio track with INDEX 01")
    return "".join(labels)


def batch(source, destination):
    outputs = {}
    names = set()
    for path in sorted(source.iterdir()):
        if path.suffix.lower() != ".cue":
            continue
        if path.is_symlink() or not path.is_file():
            raise ValueError(f"expected regular file: {path.name!r}")
        name = path.with_suffix(".txt").name
        key = unicodedata.normalize("NFC", name).casefold()
        if key in names:
            raise ValueError(f"output name collision: {name!r}")
        names.add(key)
        try:
            outputs[name] = parse(path.read_text(encoding="utf-8-sig"))
        except ValueError as exc:
            raise ValueError(f"{path.name!r}: {exc}") from exc
    if not outputs:
        raise ValueError("no .cue files in input directory")
    destination.mkdir()
    for name, content in outputs.items():
        with (destination/name).open("x", encoding="utf-8", newline="\n") as stream:
            stream.write(content)
    return len(outputs)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="folder containing .cue files")
    parser.add_argument("destination", type=Path, help="new folder for .txt files")
    args = parser.parse_args()
    try:
        count = batch(args.source, args.destination)
    except (ValueError, OSError) as exc:
        parser.error(str(exc))
    print(f"Wrote {count} label files")


if __name__ == "__main__":
    main()
