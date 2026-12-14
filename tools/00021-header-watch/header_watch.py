"""Check a batch of vendor files against a trusted CSV header, read-only."""
import argparse
import csv
import json
from collections import Counter
from pathlib import Path


def header(path, delimiter, skip=0):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        reader = csv.reader(stream, delimiter=delimiter, strict=True)
        for _ in range(skip):
            if next(reader, None) is None:
                raise ValueError("Missing header")
        row = next(reader, None)
        if not row:
            raise ValueError("Missing header")
        return row


def key(name):
    return " ".join(name.split()).casefold()


def ambiguities(names):
    return [name for name, count in Counter(map(key, names)).items()
            if not name or count > 1]


def compare(reference, incoming):
    """Preserve exact names. Never silently align duplicate columns."""
    expected, actual = set(reference), set(incoming)
    common = expected & actual
    return {
        "match": reference == incoming,
        "missing": sorted(expected - actual),
        "extra": sorted(actual - expected),
        "ambiguous_or_blank": ambiguities(incoming),
        "order_changed": ([n for n in reference if n in common] !=
                          list(dict.fromkeys(n for n in incoming if n in common))),
    }


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("reference", type=Path, help="Trusted header on first record")
    parser.add_argument("files", type=Path, nargs="+")
    parser.add_argument("--delimiter", choices=[",", ";", "|", "tab"], default=",")
    parser.add_argument("--skip", type=int, default=0,
                        help="Skip this many CSV records in each incoming file")
    args = parser.parse_args(argv)
    if args.skip < 0:
        parser.error("--skip must be nonnegative")
    delim = "\t" if args.delimiter == "tab" else args.delimiter
    errors = (OSError, ValueError, csv.Error)
    try:
        reference = header(args.reference, delim)
        if ambiguities(reference):
            raise ValueError("Blank or ambiguous reference column")
    except errors as exc:
        parser.error("Invalid reference: " + ascii(str(exc)))
    status = 0
    for path in args.files:
        try:
            result = compare(reference, header(path, delim, args.skip))
            if not result["match"]:
                status = max(status, 1)
        except errors as exc:
            result = {"error": str(exc)}
            status = 2
        print(json.dumps({"file": str(path), **result}))
    return status


if __name__ == "__main__":
    raise SystemExit(main())
