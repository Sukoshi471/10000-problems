"""List repeated personal events without printing names or places."""
import re
import sys
from pathlib import Path


def find(text):
    groups = {}
    person = event = None
    depth = -1
    seen = False

    def finish():
        if event and (event.get("DATE") or event.get("PLAC")):
            key = person, event["tag"], event.get("DATE"), event.get("PLAC")
            groups.setdefault(key, []).append(event["line"])

    for line, raw in enumerate(text.lstrip("\ufeff").splitlines(), 1):
        if not raw.strip():
            continue
        match = re.fullmatch(r"(\d{1,2}) +(?:@[^@\s]+@ +)?([A-Za-z0-9_]+)(?: +(.*))?", raw)
        if not match or int(match[1]) > depth+1:
            raise ValueError(f"Check GEDCOM at line {line}")
        depth, tag = int(match[1]), match[2]
        if depth < 2:
            finish()
            event = None
        if depth == 0:
            person = line if tag == "INDI" else None
            seen = seen or bool(person)
        if person and depth == 1 and tag in "BIRT DEAT BURI CHR BAPM RESI CREM".split():
            event = dict(tag=tag, line=line)
        if event and depth == 2 and tag in ("DATE", "PLAC"):
            event[tag] = (match[3] or "").strip()
    finish()
    if not seen:
        raise ValueError("Choose a GEDCOM with individual records.")
    return [(key[0], key[1], lines) for key, lines in groups.items() if len(lines)>1]


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: python events.py tree.ged")
    try:
        rows = find(Path(sys.argv[1]).read_text(encoding="utf-8-sig"))
    except (ValueError, OSError) as error:
        sys.exit(str(error))
    print("Possible groups", len(rows))
    for row in rows:
        print(*row)
