"""Compare sweater ease across pattern sizes and swatches. Output is CSV."""
import argparse
import csv
import re
import sys
from fractions import Fraction


def number(value):
    if not re.fullmatch(r"-?[0-9]{1,5}(?:\.[0-9]{1,4})?", value):
        raise argparse.ArgumentTypeError("use decimals with up to five digits and four places")
    return Fraction(value)


def compare(body, pattern, ease, sizes, swatches, error=0):
    """Return rows of size, gauge, circumference, ease, bounds and status."""
    low, high = ease
    if low > high:
        raise ValueError("minimum ease must not exceed maximum")
    if not sizes or not swatches or len(sizes) * len(swatches) > 10000:
        raise ValueError("provide between 1 and 10000 comparisons")
    if min(body, pattern, *sizes) <= 0:
        raise ValueError("body, pattern gauge and finished sizes must be positive")
    if error < 0 or min(swatches) <= error:
        raise ValueError("uncertainty must be nonnegative and below every swatch gauge")
    result = []
    for swatch in swatches:
        for size in sizes:
            stitches = Fraction(size * pattern)
            actual = stitches / swatch
            minimum = stitches / (swatch + error) - body
            maximum = stitches / (swatch - error) - body
            if minimum >= low and maximum <= high:
                status = "inside"
            elif maximum < low:
                status = "below"
            elif minimum > high:
                status = "above"
            else:
                status = "borderline"
            result.append((size, swatch, actual, actual - body, minimum, maximum, status))
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("body", type=number, help="body circumference")
    parser.add_argument("pattern", type=number, help="pattern stitch gauge")
    parser.add_argument("--ease", type=number, nargs=2, required=True, metavar=("MIN", "MAX"))
    parser.add_argument("--sizes", type=number, nargs="+", required=True,
                        help="finished garment circumferences")
    parser.add_argument("--swatches", type=number, nargs="+", required=True,
                        help="blocked stitch gauges over the same span as the pattern gauge")
    parser.add_argument("--error", type=number, default=0, help="plus or minus stitches per span")
    args = parser.parse_args()
    try:
        rows = compare(**vars(args))
    except ValueError as exc:
        parser.error(str(exc))
    writer = csv.writer(sys.stdout, lineterminator="\n")
    writer.writerow(["pattern_size", "swatch", "circumference", "ease", "min_ease", "max_ease", "status"])
    for *values, status in rows:
        writer.writerow([f"{float(x):.4f}" for x in values] + [status])


if __name__ == "__main__":
    main()
