"""Convert chapter notes or spreadsheet ranges into Audacity labels."""

import argparse
import csv
from pathlib import Path
import re


def micros(value):
    match = re.fullmatch(
        r"(?:(?:(\d{1,6}):)?([0-9]{1,8}):([0-5][0-9])|([0-9]{1,10}))(?:[.,]([0-9]{1,6}))?",
        value.strip(), re.ASCII)
    if not match:
        raise ValueError(f"invalid time {value!r}")
    hours, minutes, seconds, total, fraction = match.groups()
    if hours and (len(minutes) != 2 or int(minutes) >= 60):
        raise ValueError(f"invalid minutes in {value!r}")
    whole = int(total) if total else int(hours or 0)*3600 + int(minutes)*60 + int(seconds)
    return whole*1_000_000 + int((fraction or "").ljust(6, "0"))


def stamp(value):
    return f"{value // 1_000_000}.{value % 1_000_000:06d}"


def entries(stream, fmt):
    if fmt == "notes":
        for line, raw in enumerate(stream, 1):
            if not raw.strip():
                continue
            match = re.fullmatch(r"(\S+)\s+[-–—]\s+(.+)", raw.strip())
            if not match:
                raise ValueError(f"line {line}: expected TIME - TITLE")
            yield line, match[1], "", match[2]
        return

    reader = csv.reader(stream, delimiter={"csv": ",", "tsv": "\t", "semicolon": ";"}[fmt],
                        strict=True)
    try:
        header = [name.strip().lower() for name in next(reader, [])]
        if sorted(header) not in (["start", "title"], ["end", "start", "title"]):
            raise ValueError("expected columns start,title or start,end,title")
        for row in reader:
            if not row:
                continue
            if len(row) != len(header):
                raise ValueError(f"line {reader.line_num}: wrong column count")
            item = dict(zip(header, row))
            yield reader.line_num, item["start"], item.get("end", ""), item["title"]
    except csv.Error as exc:
        raise ValueError(f"line {reader.line_num}: {exc}") from exc


def convert(stream, fmt="notes", duration=None):
    limit = micros(duration) if duration is not None else None
    result = []
    previous = -1
    for line, start, end, title in entries(stream, fmt):
        try:
            a = micros(start)
            b = micros(end) if end.strip() else a
            if b < a:
                raise ValueError("end precedes start")
            if a < previous:
                raise ValueError("start times out of order")
            if limit is not None and b > limit:
                raise ValueError("label exceeds recording duration")
            if not title.strip() or not title.isprintable():
                raise ValueError("title is empty or contains control or separator characters")
            result.append(f"{stamp(a)}\t{stamp(b)}\t{title.strip()}\n")
            previous = a
        except ValueError as exc:
            raise ValueError(f"line {line}: {exc}") from exc
    if not result:
        raise ValueError("no labels found")
    return "".join(result)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path, help="new .txt file")
    parser.add_argument("--format", choices=["notes", "csv", "tsv", "semicolon"], default="notes")
    parser.add_argument("--duration", help="reject labels beyond this recording time")
    args = parser.parse_args()
    try:
        with args.source.open(encoding="utf-8-sig", newline="") as stream:
            labels = convert(stream, args.format, args.duration)
        with args.output.open("x", encoding="utf-8", newline="\n") as dest:
            dest.write(labels)
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
    print(f"Wrote {labels.count(chr(10))} labels")


if __name__ == "__main__":
    main()
