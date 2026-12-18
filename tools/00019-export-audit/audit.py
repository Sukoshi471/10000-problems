"""Review tag names from an ExifTool JSON report, without opening media."""
import argparse
import json
import re

DEFAULT = "GPSLatitude GPSLongitude GPSPosition GPSAltitude SerialNumber BodySerialNumber LensSerialNumber OwnerName CameraOwnerName"


def audit(records, tags=DEFAULT):
    rules = set(re.split(r"[\s,，]+", tags.strip().lower()))
    if not all(re.fullmatch(r"[\w-]+(?::[\w-]+)*", rule, re.ASCII) for rule in rules):
        raise ValueError("Use exact tag names separated by spaces.")
    if not isinstance(records, list) or not records:
        raise ValueError("Expected an ExifTool JSON array.")
    result = []
    for i, item in enumerate(records, 1):
        if (not isinstance(item, dict) or not isinstance(item.get("SourceFile"), str)
                or not item["SourceFile"] or len(item) < 2):
            raise ValueError(f"Missing source or tags in record {i}")
        hits = []
        for key in item:
            tag = key.lower().split(":")[-1]
            if tag in {"error", "warning"}:
                raise ValueError(f"Check ExifTool diagnostics for record {i}")
            if tag in rules or key.lower() in rules:
                hits.append(key)
        result.append(hits)
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("report")
    parser.add_argument("--tags", default=DEFAULT)
    args = parser.parse_args()
    try:
        with open(args.report, encoding="utf-8-sig") as stream:
            results = audit(json.load(stream), args.tags)
    except (OSError, RecursionError, UnicodeError, json.JSONDecodeError):
        parser.error("Cannot read UTF-8 JSON report.")
    except ValueError as error:
        parser.error(str(error))
    for i, hits in enumerate(results, 1):
        print(json.dumps({"record": i, "matched_keys": hits}))
