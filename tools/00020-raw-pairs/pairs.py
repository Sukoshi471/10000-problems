"""Check two UTF-8 filename lists without opening any photo."""
import argparse
import json
from collections import Counter, defaultdict

RAW = "arw cr2 cr3 crw dng nef nrw orf pef raf rw2 srw raw rwl 3fr iiq".split()


def parse(lines, extensions):
    items = []
    for i, line in enumerate(lines, 1):
        if not line.strip():
            continue
        path, sep, rating = line.rstrip("\r\n").partition("\t")
        path = path.replace("\\", "/")
        key, _, ext = path.rpartition(".")
        if (not key.split("/")[-1] or ext.lower() not in extensions
                or (sep and rating not in list("012345"))):
            raise ValueError(f"Check filename and optional tab-separated rating on line {i}")
        items.append((key, path, rating))
    if not items:
        raise ValueError("Both lists need filenames")
    return items


def pair(picks, raws):
    selected = parse(picks, ["jpg", "jpeg"])
    counts = Counter(k for k, _, _ in selected)
    candidates = defaultdict(list)
    for k, path, stars in parse(raws, RAW):
        candidates[k].append((path, stars))
    rows = []
    for k, path, stars in selected:
        hits = candidates[k]
        raw = rating = ""
        if counts[k] > 1 or len(hits) > 1:
            status = "ambiguous"
        elif not hits:
            status = "missing"
        else:
            raw, rating = hits[0]
            status = ("same" if stars == rating else "different") if stars and rating else "paired"
        rows.append([path, stars, raw, rating, status])
    return rows


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("jpeg_list")
    parser.add_argument("raw_list")
    args = parser.parse_args()
    try:
        with open(args.jpeg_list, encoding="utf-8-sig") as a, open(args.raw_list, encoding="utf-8-sig") as b:
            print(json.dumps(pair(a, b)))
    except (OSError, UnicodeError):
        parser.error("Check both UTF-8 list files")
    except ValueError as error:
        parser.error(str(error))
