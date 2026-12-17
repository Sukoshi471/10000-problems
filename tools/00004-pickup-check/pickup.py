"""Compare sleeve pickup counts at the next shaping checkpoint."""
import argparse


def check(pattern, actual, target):
    if any(type(x) is not int or not 1 <= x <= 100000 for x in (pattern, actual, target)):
        raise ValueError("Use whole stitch counts between 1 and 100000")
    if target > pattern:
        raise ValueError("Choose a checkpoint with no increase over the pattern pickup")
    decreases = pattern - target
    if decreases >= actual:
        raise ValueError("The planned decreases would leave no stitches. Recheck counts.")
    return actual-pattern, decreases, actual-decreases, target-actual


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("pattern", "actual", "target"):
        parser.add_argument(name, type=int)
    try:
        result = check(**vars(parser.parse_args()))
    except ValueError as error:
        parser.error(str(error))
    print("pickup_delta,planned_decreases,projected_count,net_change_needed")
    print(*result, sep=",")
