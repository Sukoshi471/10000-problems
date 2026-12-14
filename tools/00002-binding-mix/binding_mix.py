"""Balance one cut per print for a straight-grain binding. All internal lengths are eighths of an inch."""
import argparse
import re
from fractions import Fraction


def inches(ticks):
    return f"{ticks / 8:.3f}".rstrip("0").rstrip(".")


def measure(value):
    if not re.fullmatch(r"[0-9]{1,6}(?:\.[0-9]{1,3}|/[1248])?", value):
        raise ValueError("use nonnegative inches like 7, 2.25 or 3/8")
    ticks = Fraction(value) * 8
    if ticks.denominator != 1:
        raise ValueError("all lengths must be multiples of 1/8 inch")
    return int(ticks)


def inventory(items):
    caps = []
    for item in items:
        amount, _, length = item.rpartition("x")
        if "x" in item and not re.fullmatch(r"[1-9][0-9]{0,3}", amount):
            raise ValueError("use LENGTH or COUNTxLENGTH, e.g. 48x10")
        count = int(amount or 1)
        if len(caps) + count > 5000:
            raise ValueError("at most 5000 prints")
        caps.extend([measure(length)] * count)
    return caps


def balance(perimeter, width, extra, caps):
    """Return raw cut lengths, distributing eighths evenly up to each stock cap."""
    if not caps or perimeter <= 0 or width <= 0 or extra < 0:
        raise ValueError("provide stock, positive perimeter and width, and nonnegative extra")
    # Two strip widths reserve room for a diagonal at both ends.
    minimum = 2 * width
    for i, cap in enumerate(caps, 1):
        if cap < minimum:
            raise ValueError(f"print {i} needs at least {inches(minimum)} inches for two ends")
    needed = perimeter + extra + width * (len(caps) - 1)
    if sum(caps) < needed:
        raise ValueError(f"short by {inches(needed - sum(caps))} inches across existing prints")
    # Saturate shorter pieces first. Preserve input order in the output.
    cuts = [0] * len(caps)
    remaining = max(needed, minimum * len(caps))
    for n, i in enumerate(sorted(range(len(caps)), key=caps.__getitem__)):
        cuts[i] = min(caps[i], remaining // (len(caps) - n))
        remaining -= cuts[i]
    return cuts


def main():
    parser = argparse.ArgumentParser(description="Plan one binding cut per print in inches.")
    parser.add_argument("perimeter", help="quilt perimeter")
    parser.add_argument("width", help="unfolded strip width")
    parser.add_argument("extra", help="total allowance including corners and final closure")
    parser.add_argument("stock", nargs="+", help="individual usable lengths or COUNTxLENGTH")
    args = parser.parse_args()
    try:
        perimeter, width, extra = map(measure, (args.perimeter, args.width, args.extra))
        cuts = balance(perimeter, width, extra, inventory(args.stock))
    except ValueError as exc:
        parser.error(str(exc))
    loss = width * (len(cuts) - 1)
    print(f"{len(cuts)} prints | raw {inches(sum(cuts))} in | join loss {inches(loss)} in")
    print(f"Open strip {inches(sum(cuts) - loss)} in | required {inches(perimeter + extra)} in")
    for i, cut in enumerate(cuts, 1):
        print(f"[ ] Print {i}: {inches(cut)} in")


if __name__ == "__main__":
    main()
