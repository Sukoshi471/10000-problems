"""Count GEDCOM extension paths and flag _MIDN values absent from GIVN."""
import argparse
import json
import re
from collections import Counter

LINE = re.compile(r"([0-9]{1,3}) +(?:@[^@ \t]+@ +)?([A-Za-z0-9_]{1,64})(?: +(.*))?")


def contains(given, middle):
    """Compare contiguous words, avoiding substring matches like Ann in Anna."""
    words = given.casefold().split()
    target = middle.casefold().split()
    return any(words[i:i + len(target)] == target for i in range(len(words)))


def inspect_lines(lines):
    stack = []
    counts = Counter()
    flagged = []
    given = []
    middle = []
    name_line = None

    def close_name():
        if any(not any(contains(g, m) for g in given) for m in middle):
            flagged.append(name_line)
        given.clear()
        middle.clear()

    for number, raw in enumerate(lines, 1):
        line = raw.rstrip("\r\n")
        if not line.strip():
            continue
        match = LINE.fullmatch(line)
        if not match:
            raise ValueError(f"unrecognized structure on line {number}")
        level, tag, value = match.groups()
        level = int(level)
        if level > len(stack) or level > 99:
            raise ValueError(f"invalid nesting on line {number}")
        if level <= 1:
            close_name()
        del stack[level:]
        stack.append(tag.upper())
        if tag.startswith("_"):
            counts["/".join(stack)] += 1
        if stack == ["INDI", "NAME"]:
            name_line = number
        if level == 2 and stack[:2] == ["INDI", "NAME"] and value and value.strip():
            if stack[-1] == "GIVN":
                given.append(value)
            elif stack[-1] == "_MIDN":
                middle.append(value)
    if not stack:
        raise ValueError("empty input")
    close_name()
    return {"extensions": dict(sorted(counts.items())), "review_name_lines": flagged}


def read_tree(path):
    try:
        with open(path, encoding="utf-8-sig") as stream:
            return inspect_lines(stream)
    except UnicodeError:
        raise ValueError("expected UTF-8 GEDCOM") from None
    except OSError:
        raise ValueError("cannot read input") from None


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("before", help="UTF-8 GEDCOM source")
    parser.add_argument("after", nargs="?", help="optional re-export after import")
    args = parser.parse_args(argv)
    report = {}
    try:
        report["before"] = read_tree(args.before)
        if args.after:
            report["after"] = read_tree(args.after)
            before = report["before"]["extensions"]
            after = report["after"]["extensions"]
            report["count_changes"] = {
                path: after.get(path, 0) - before.get(path, 0)
                for path in sorted(before.keys() | after.keys())
                if after.get(path, 0) != before.get(path, 0)
            }
    except ValueError as exc:
        parser.error(str(exc))
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
