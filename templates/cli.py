"""Copy into a tool directory and implement the transformation."""
import argparse


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("value")
    args = parser.parse_args()
    print(transform(args.value))


def transform(value):
    raise NotImplementedError


if __name__ == "__main__":
    main()
