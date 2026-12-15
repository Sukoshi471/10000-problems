"""Find repeated sibling GEDCOM OBJE pointers without reading any media."""
import argparse
import json
import re


def inspect(lines):
    stack = []
    groups = {}
    for number, raw in enumerate(lines, 1):
        if not raw.strip():
            continue
        match = re.fullmatch(r"([0-9]{1,2}) +(?:@[^@\s]+@ +)?([A-Za-z0-9_]+)(?: +(.*))?",
                             raw.rstrip("\r\n"))
        if not match or int(match[1]) > len(stack):
            raise ValueError(f"Check GEDCOM syntax or nesting at line {number}")
        level = int(match[1])
        del stack[level:]
        value = (match[3] or "").strip()
        if level and match[2].upper() == "OBJE" and re.fullmatch(r"@[^@\s]+@", value):
            groups.setdefault((stack[-1], value), []).append(number)
        stack.append(number)
    if not groups:
        raise ValueError("No OBJE pointers found")
    return {"links": sum(map(len, groups.values())),
            "review": [{"parent": key[0], "lines": v} for key, v in groups.items() if len(v) > 1]}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tree")
    args = parser.parse_args()
    try:
        with open(args.tree, encoding="utf-8-sig") as source:
            print(json.dumps(inspect(source), indent=2))
    except OSError:
        parser.error("Cannot open file")
    except UnicodeError:
        parser.error("Export as UTF-8")
    except ValueError as error:
        parser.error(str(error))
