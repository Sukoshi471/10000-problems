"""Plan evenly spaced two-to-one decreases in one flat row."""
import argparse


def plan(total, remove, edge=0):
    free = total - 2 * (remove + edge)
    if not 2 <= total <= 99999 or remove < 1 or edge < 0 or free < 0:
        raise ValueError("Allow two stitches per decrease plus both edges.")
    used = 0
    rows = []
    for i in range(remove):
        before = edge + 2*i + ((2*i+1)*free + remove)//(2*remove)
        rows.append((before-used, before+1, before+2, total-before-2))
        used = before+2
    return rows


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("total", type=int)
    p.add_argument("remove", type=int)
    p.add_argument("--edge", type=int, default=0)
    args = p.parse_args()
    try:
        rows = plan(**vars(args))
    except ValueError as exc:
        p.error(str(exc))
    for work, left, right, remaining in rows:
        print("Work", work, "then join original stitches", left, "and", right)
    print("Finish with", remaining, "in pattern. Final count", args.total-args.remove)
