"""Find the next row and check point in a repeating section."""
import argparse


def position(first, last, check, completed=0):
    if not 1 <= first <= check <= last <= 9999 or completed < 0:
        raise ValueError("Use 1 <= first <= check <= last <= 9999 and a nonnegative count.")
    cycle, offset = divmod(completed, last-first+1)
    return cycle+1, first+offset, first+offset == check


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("first", "last", "check", "completed"):
        parser.add_argument(name, type=int)
    args = parser.parse_args()
    try:
        cycle, row, pause = position(**vars(args))
    except ValueError as error:
        parser.error(str(error))
    print("Repeat", cycle, "Row", row, "Check after this row" if pause else "")
