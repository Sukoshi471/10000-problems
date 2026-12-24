"""Validate and sort story bookmarks on standard output."""
import re
import sys
from pathlib import Path


def bookmarks(text):
    marks = {}
    for line, raw in enumerate(text.splitlines(), 1):
        if not raw.strip():
            continue
        m = re.fullmatch(r"(?:([0-9]{1,4}):)?([0-5]?[0-9]):([0-5][0-9])\s+(.+)", raw.strip())
        if not m:
            raise ValueError(f"Use 00:12:08 Title on line {line}")
        key = int(m[1] or 0), int(m[2]), int(m[3])
        if key in marks:
            raise ValueError(f"Duplicate time on line {line}")
        marks[key] = m[4]
    if not marks:
        raise ValueError("Add a bookmark first.")
    return "\n".join(f"{h:02}:{m:02}:{s:02} {marks[h,m,s]}" for h,m,s in sorted(marks))


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: python marks.py bookmarks.txt")
    try:
        print(bookmarks(Path(sys.argv[1]).read_text(encoding="utf-8-sig")))
    except (ValueError, OSError) as error:
        sys.exit(str(error))
