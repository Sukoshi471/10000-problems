"""Plan sleeve shaping offline. Row numbers start at one."""
import argparse
from bisect import bisect_left


def plan(start, target, rows, step=2, side="all", skip=()):
    """Return (row, stitch count after shaping) pairs in knitting order."""
    if not all(type(x) is int and 1 <= x <= 100000 for x in (start, target, rows, step)):
        raise ValueError("counts, rows and step must be integers from 1 to 100000")
    if side not in ("all", "odd", "even"):
        raise ValueError("side must be odd, even or all")
    excluded = set(skip)
    if any(type(x) is not int or not 1 <= x <= rows for x in excluded):
        raise ValueError("skipped rows must fall inside the taper")
    count, remainder = divmod(abs(start - target), step)
    if remainder:
        raise ValueError("stitch difference must be divisible by step")
    slots = [i for i in range(1, rows + 1)
             if i not in excluded and (side == "all" or i % 2 == (side == "odd"))]
    if count > len(slots):
        raise ValueError(f"need {count} shaping rows but only {len(slots)} available")
    delta = step if target > start else -step
    result = []
    low = 0
    for k in range(1, count + 1):
        # Keep enough slots for later rows. Compare exact scaled distances.
        high = len(slots) - (count - k) - 1
        ideal = k * rows
        j = bisect_left(slots, (ideal + count - 1) // count, low, high + 1)
        j = min(j, high)
        if j > low and abs(slots[j-1]*count - ideal) < abs(slots[j]*count - ideal):
            j -= 1
        result.append((slots[j], start + k * delta))
        low = j + 1
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("start", type=int, help="initial stitches")
    parser.add_argument("target", type=int, help="stitches before cuff")
    parser.add_argument("rows", type=int, help="total taper rows excluding cuff")
    parser.add_argument("--step", type=int, default=2, help="total change per shaping row (default 2)")
    parser.add_argument("--side", choices=["all", "odd", "even"], default="all")
    parser.add_argument("--skip", type=int, nargs="+", default=[], help="reserved row numbers")
    args = parser.parse_args()
    try:
        events = plan(**vars(args))
    except ValueError as exc:
        parser.error(str(exc))
    action = "increase" if args.target > args.start else "decrease"
    print(f"{args.rows} rows | {args.start} -> {args.target} stitches | shape only on listed rows")
    for row, total in events:
        print(f"[ ] Row {row}: {action} {args.step} -> {total} stitches")


if __name__ == "__main__":
    main()
