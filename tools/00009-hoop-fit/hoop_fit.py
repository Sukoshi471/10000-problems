"""Find round display hoops that fit both a chart and a fabric remnant."""
import argparse
import re
from fractions import Fraction


def measurement(value):
    if not re.fullmatch(r"(?:[0-9]{1,6}(?:\.[0-9]{1,6})?|\.[0-9]{1,6})", value):
        raise argparse.ArgumentTypeError("use a nonnegative decimal with up to six digits per part")
    return Fraction(value)


def positive(value):
    number = measurement(value)
    if not number:
        raise argparse.ArgumentTypeError("must be positive")
    return number


def stitches(value):
    if not re.fullmatch("[0-9]{1,6}", value) or int(value) == 0:
        raise argparse.ArgumentTypeError("enter 1 to 999999 whole stitches")
    return int(value)


def assess(width, height, count, hoops, fabric, gap, grip, unit):
    # Squared comparisons avoid rounding the diagonal at exact boundaries.
    scale = (Fraction(127, 50) if unit == "cm" else Fraction(1)) / count
    diagonal_sq = (width ** 2 + height ** 2) * scale ** 2
    for diameter in sorted(set(hoops)):
        opening = diameter - 2 * gap
        cut = diameter + 2 * grip
        issues = []
        if opening <= 0 or opening ** 2 < diagonal_sq:
            issues.append("corners too close to rim")
        if min(fabric) < cut:
            issues.append("fabric too small")
        yield diameter, cut, issues


def decimal(number):
    return f"{float(number):.6f}".rstrip("0").rstrip(".")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("width", type=stitches, help="chart width in stitches")
    parser.add_argument("height", type=stitches, help="chart height in stitches")
    parser.add_argument("--count", type=positive, required=True, help="effective stitches per inch")
    parser.add_argument("--unit", choices=["in", "cm"], default="in")
    parser.add_argument("--hoops", type=positive, nargs="+", required=True,
                        help="measured inner diameters")
    parser.add_argument("--fabric", type=positive, nargs=2, required=True,
                        metavar=("WIDTH", "HEIGHT"))
    parser.add_argument("--gap", type=measurement, required=True,
                        help="minimum space between each corner and rim")
    parser.add_argument("--grip", type=measurement, required=True,
                        help="extra fabric beyond inner opening per side")
    args = parser.parse_args(argv)
    best = None
    for diameter, cut, issues in assess(**vars(args)):
        status = ", ".join(issues) if issues else "fits"
        print(f"{decimal(diameter)} {args.unit} | square side {decimal(cut)} {args.unit} | {status}")
        if not issues and best is None:
            best = diameter
    if best is None:
        print("No available hoop fits both constraints.")
        return 1
    print(f"Smallest fit: {decimal(best)} {args.unit}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
