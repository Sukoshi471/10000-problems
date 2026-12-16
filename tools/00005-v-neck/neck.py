"""Compare independent V-neck plans. Odd panel rows are right-side rows."""
import argparse


def plan(end, depth, stitches):
    if not (2 <= depth <= end <= 10000 and 1 <= stitches <= depth):
        raise ValueError("Use 2 to 10000 rows and 1 to depth stitches per side")
    start = end - depth + 1
    odd = (end+1)//2 - start//2

    def delta(i, slots):
        return ((i+1)*stitches + slots//2)//slots - (i*stitches + slots//2)//slots

    return [(r, delta(r-start, depth), delta((r-start)//2, odd) if r%2 else 0)
            for r in range(start, end+1)]


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    for field in ("end", "depth", "stitches"):
        p.add_argument(field, type=int)
    try:
        rows = plan(**vars(p.parse_args()))
    except ValueError as error:
        p.error(str(error))
    print("panel_row,both_faces,odd_only")
    for item in rows:
        print(*item, sep=",")
