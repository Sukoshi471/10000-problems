"""Build a team proofing sheet from an Audacity standard label export."""

import argparse
from html import escape
from pathlib import Path
import re


def timestamp(raw):
    if not re.fullmatch(r"[0-9]{1,10}(?:\.[0-9]{1,6})?", raw):
        raise ValueError(f"expected nonnegative decimal seconds, got {raw!r}")
    whole, _, fraction = raw.partition(".")
    return int(whole) * 1_000_000 + int(fraction.ljust(6, "0"))


def clock(value, precise=False):
    seconds, fraction = divmod(value, 1_000_000)
    hours, rest = divmod(seconds, 3600)
    minutes, seconds = divmod(rest, 60)
    text = f"{hours:02}:{minutes:02}:{seconds:02}"
    return text + (f".{fraction:06}" if precise else "")


def read_rows(stream):
    rows = []
    for line, raw in enumerate(stream, 1):
        if not raw.strip():
            continue
        fields = raw.rstrip("\r\n").split("\t", 2)
        try:
            if len(fields) < 2:
                raise ValueError("expected tab-separated start and end")
            start, end = map(timestamp, fields[:2])
            if end < start:
                raise ValueError("end precedes start")
            label = fields[2].replace("\t", " ") if len(fields) == 3 else ""
            if any(ord(c) < 32 or c in "\x85\u2028\u2029" for c in label):
                raise ValueError("unexpected control character")
            rows.append((line, start, end, label))
        except ValueError as exc:
            raise ValueError(f"line {line}: {exc}") from exc
    if not rows:
        raise ValueError("empty label track")
    return rows


def sections(rows, count):
    """Split in source order, approximating equal text length without splitting labels."""
    if not 1 <= count <= len(rows):
        raise ValueError("reviewer count must be between 1 and the number of labels")
    weights = [max(1, len(row[3])) for row in rows]
    remaining = sum(weights)
    i = 0
    for left in range(count, 0, -1):
        begin = i
        size = weights[i]
        i += 1
        while i <= len(rows) - left:
            if left > 1 and abs((size + weights[i])*left - remaining) >= abs(size*left - remaining):
                break
            size += weights[i]
            i += 1
        remaining -= size
        yield rows[begin:i]


HEADER = """<!doctype html>
<html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>Transcript review</title>
<style>
body{max-width:60rem;margin:2rem auto;padding:0 1rem;color:#192e42;font:1rem/1.5 system-ui}
h2{border-bottom:3px solid #05756d;padding-bottom:.5rem}
small{color:#05756d;font:normal .88rem monospace}
p{margin:0;border-bottom:1px solid #cfdbdf;padding:.7rem 0;overflow-wrap:anywhere}
@media print{section+section{break-before:page}p,h2{break-inside:avoid}p{padding-bottom:1.6rem}}
</style><body>"""


def render(rows, reviewers=1, precise=False, html=False):
    output = [HEADER] if html else []
    for number, group in enumerate(sections(rows, reviewers), 1):
        if reviewers > 1 or html:
            heading = f"Review {number} / {reviewers} · {len(group)} labels"
            output.append(f"<section><h2>{heading}</h2>" if html else heading)
        for line, start, end, label in group:
            ref = f"#{line}  {clock(start, precise)} – {clock(end, precise)}"
            if html:
                output.append(f"<p>□ <small>{ref}</small> <bdi>{escape(label)}</bdi></p>")
            else:
                output.append(f"{ref}  {label}")
        if html:
            output.append("</section>")
    if html:
        output.append("</body></html>")
    return "\n".join(output) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path, help="new .txt or .html file")
    parser.add_argument("--reviewers", type=int, default=1)
    parser.add_argument("--precise", action="store_true", help="include fractional seconds")
    args = parser.parse_args()
    suffix = args.destination.suffix.lower()
    if suffix not in {".txt", ".html"}:
        parser.error("choose a .txt or .html destination")
    try:
        with args.source.open(encoding="utf-8-sig") as stream:
            rows = read_rows(stream)
        report = render(rows, args.reviewers, args.precise, suffix == ".html")
        with args.destination.open("x", encoding="utf-8") as dest:
            dest.write(report)
    except (ValueError, OSError) as exc:
        parser.error(str(exc))
    print(f"{len(rows)} labels across {args.reviewers} review sections")


if __name__ == "__main__":
    main()
