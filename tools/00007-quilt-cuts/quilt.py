"""Calculate whole-piece backing and batting cuts."""
import re
from decimal import Decimal


def cuts(width, length, backing, batting):
    values = []
    for raw in (width, length, backing, batting):
        value = str(raw).strip().replace(",", ".")
        if not re.fullmatch(r"[0-9]{1,6}(\.[0-9]{1,3})?", value):
            raise ValueError("Use nonnegative measurements with up to six digits and three decimals.")
        values.append(Decimal(value))
    w, h, b, v = values
    if not w or not h:
        raise ValueError("Width and length must be positive.")
    return [(w + 2*x, h + 2*x) for x in (b, v)]


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    for field in ("width", "length", "backing_per_side", "batting_per_side"):
        parser.add_argument(field)
    try:
        for label, (width, length) in zip(("Backing", "Batting"), cuts(*vars(parser.parse_args()).values())):
            print(label, width, "×", length)
    except ValueError as error:
        parser.error(str(error))
