"""Estimate identical pieces from a known length of warp per end."""
import argparse
import re
from fractions import Fraction


def decimal(value):
    if not re.fullmatch(r"[0-9]{1,9}(?:\.[0-9]{1,6})?", value):
        raise argparse.ArgumentTypeError("use a nonnegative decimal with up to six places")
    return Fraction(value)


def plan(warp, length, waste=0, gap=0, hem=0, shrink=0, takeup=0, goal=None):
    """Return count, spare warp, shortage for another, maximum length for goal."""
    if min(warp, length) <= 0 or min(waste, gap, hem, shrink, takeup) < 0:
        raise ValueError("warp and length must be positive and allowances nonnegative")
    if shrink >= 100 or waste > warp:
        raise ValueError("shrinkage must be below 100% and waste cannot exceed warp")
    if goal is not None and (type(goal) is not int or not 1 <= goal <= 10**9):
        raise ValueError("goal must be a whole count between 1 and 1000000000")
    factor = Fraction(100 + takeup, 100 - shrink)
    per_piece = (length + 2 * hem) * factor
    usable = warp - waste
    count = (usable + gap) // (per_piece + gap)
    spare = usable - count * per_piece - max(0, count - 1) * gap
    short = per_piece + (gap if count else 0) - spare
    maximum = None
    if goal is not None:
        maximum = max(0, (usable - (goal - 1) * gap) / (factor * goal) - 2 * hem)
    return count, spare, short, maximum


def display(value, round_up=False):
    # Show safe bounds: never overstate usable length or understate shortage.
    ticks = -(-value * 1000 // 1) if round_up else value * 1000 // 1
    return f"{ticks // 1000}.{ticks % 1000:03d}"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("warp", type=decimal, help="available length of one warp end")
    parser.add_argument("length", type=decimal, help="finished length per piece excluding hems")
    for key, help_text in [
        ("waste", "total reserved warp including sampling and outer waste"),
        ("gap", "unwoven warp between adjacent pieces"),
        ("hem", "finished cloth allowance at each end of each piece"),
        ("shrink", "percent length lost from woven cloth to finished cloth"),
        ("takeup", "percent extra warp over on-loom cloth length")
    ]:
        parser.add_argument("--" + key, type=decimal, default=0, help=help_text)
    parser.add_argument("--goal", type=int, help="also find maximum finished length for this count")
    args = parser.parse_args()
    try:
        count, spare, short, maximum = plan(**vars(args))
    except ValueError as exc:
        parser.error(str(exc))
    print(f"Whole pieces: {count}")
    print(f"Spare warp: {display(spare)}")
    print(f"Extra warp for one more: {display(short, True)}")
    if maximum is not None:
        print(f"Maximum finished length each for {args.goal}: {display(maximum)}")


if __name__ == "__main__":
    main()
