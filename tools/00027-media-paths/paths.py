"""Review local GEDCOM attachment paths without opening attachments."""
import argparse
import re
from collections import Counter
from pathlib import Path


def review(ged, names):
    counts = Counter(re.split(r"[\\/]", n)[-1] for n in names if n.strip())
    if not counts:
        raise ValueError("Supply filenames.")
    rows = []
    depth = media = -1
    for index, line in enumerate(ged.lstrip("\ufeff").splitlines(), 1):
        if not line.strip():
            continue
        m = re.fullmatch(r"([0-9]{1,2}) +(?:@[^@\s]+@ +)?([A-Za-z0-9_]+)(?: +(.*))?", line)
        if not m or int(m[1]) > depth+1:
            raise ValueError(f"Check GEDCOM line {index}")
        depth = int(m[1])
        if depth <= media:
            media = -1
        if m[2] == "OBJE":
            media = depth
        if media < 0 or depth != media+1 or m[2] != "FILE":
            continue
        path = (m[3] or "").strip()
        name = re.split(r"[\\/]", path)[-1]
        if name and not re.match(r"[a-z][a-z0-9+.-]+:", path, re.I):
            rows.append((path[:-len(name)] or ".", name, index, counts[name]))
    if not rows:
        raise ValueError("Export local OBJE and FILE paths.")
    return sorted(rows, key=lambda r: (r[0], r[2]))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("tree", type=Path)
    p.add_argument("list_file", type=Path)
    args = p.parse_args()
    try:
        rows = review(args.tree.read_text(encoding="utf-8-sig"),
                      args.list_file.read_text(encoding="utf-8-sig").splitlines())
    except (ValueError, OSError) as exc:
        p.error(str(exc))
    print("Old folder | Filename | Line | Matches")
    for row in rows:
        print(*row, sep=" | ")
