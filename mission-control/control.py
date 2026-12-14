"""File-backed project queue. Run from any working directory."""
import argparse
from collections import Counter
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
WEIGHTS = (25, 20, 20, 15, 10, 10)
FLOW = "discovered validating validated queued designing building testing reviewing ready_to_publish published".split()
STATUS = FLOW + ["blocked", "rejected"]
FIELDS = set("""id title category problem_description target_users source_url
source_published_at discovered_at existing_solutions limitations_of_existing_solutions
proposed_solution estimated_complexity validation_status development_status scores""".split())


def score(row):
    values = row["scores"]
    if len(values) != 6 or any(type(v) is not int or not 0 <= v <= 5 for v in values):
        raise ValueError("Expected six integer scores from 0 through 5")
    return sum(a*b for a, b in zip(values, WEIGHTS)) // 5


def rank(rows):
    seen = set()
    for row in rows:
        if FIELDS - row.keys():
            raise ValueError(FIELDS - row.keys())
        key = row["id"]
        status = row["development_status"]
        if not re.fullmatch(r"[0-9]{5}", key) or status not in STATUS:
            raise ValueError((key, status))
        link = urlsplit(row["source_url"])
        if status in FLOW[2:] and (row["validation_status"] != "verified" or
                link.scheme not in ("http", "https") or not link.hostname):
            raise ValueError("Unverified: " + key)
        title = re.sub(r"[\W_]+", "", row["title"].casefold())
        source = (link.hostname, link.path.rstrip("/"), link.query)
        for item in (key, ("title", title), source if link.hostname else ("unknown", key)):
            if item in seen:
                raise ValueError(("Duplicate", key, item))
            seen.add(item)
        if status == "published" and not re.fullmatch("[a-f0-9]{40}", row.get("release", "")):
            raise ValueError("Missing release SHA: " + key)
    return sorted(rows, key=lambda r: (-score(r), r["id"]))


def load():
    return {p: [json.loads(s) for s in p.read_text(encoding="utf-8-sig").splitlines()
                if s.strip()] for p in sorted(DATA.glob("*.jsonl"))}


def save(path, body):
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_bytes(body.encode())
    tmp.replace(path)


def render(rows):
    counts = Counter(r["development_status"] for r in rows)
    verified = sum(r["validation_status"] == "verified" for r in rows)
    projects = []
    lines = ["# Mission Control", "",
             f"**{counts['published']} / 10,000** published · {len(rows)} candidates · {verified} verified", "",
             " · ".join(f"{s} {counts[s]}" for s in STATUS if counts[s]), "",
             "| Score | ID | Problem & evidence | Stage | Tool |",
             "|---:|---|---|---|---|"]
    for r in rows:
        key, stage = r["id"], r["development_status"]
        ref = ""
        if stage in ("ready_to_publish", "published"):
            folder, = (ROOT / "tools").glob(key + "-*")
            if not (folder / "README.md").is_file() or not list(folder.glob("test_*.py")):
                raise ValueError("Incomplete tool: " + key)
            path = folder.relative_to(ROOT).as_posix()
            ref = f"[{folder.name[6:]}](../{path}/)"
            projects.append(dict(id=key, title=r["title"], path=path, status=stage,
                                 release=r.get("release")))
        title = r["title"].replace("|", "／")
        lines.append(f"| {score(r)} | {key} | [{title}]({r['source_url']}) | {stage} | {ref} |")
    return {ROOT/"docs/progress.md": "\n".join(lines)+"\n",
            DATA/"projects.json": json.dumps(projects, ensure_ascii=False, indent=2)+"\n"}


def test():
    for folder in [ROOT/"mission-control", *sorted((ROOT/"tools").glob("?????-*"))]:
        if not list(folder.glob("test_*.py")):
            raise ValueError("No tests in " + str(folder))
        print(folder.name, flush=True)
        subprocess.run([sys.executable, "-m", "unittest", "discover"], cwd=folder,
                       check=True, timeout=60)


def audit(rows):
    """Check release commits against a freshly fetched origin/main."""
    def git(*args):
        return subprocess.check_output(["git", *args], cwd=ROOT, timeout=30).decode().strip()

    if git("remote", "get-url", "origin").removesuffix(".git") not in (
            "https://github.com/Sukoshi471/10000-problems",
            "git@github.com:Sukoshi471/10000-problems"):
        raise ValueError("Check origin URL")
    checked = set()
    for row in rows:
        if row["development_status"] != "published":
            continue
        sha = row["release"]
        if sha not in checked:
            git("merge-base", "--is-ancestor", sha, "origin/main")
            checked.add(sha)
        folder, = (ROOT/"tools").glob(row["id"]+"-*")
        for rev in (sha, "origin/main"):
            names = git("ls-tree", "--name-only", rev + ":tools/" + folder.name).splitlines()
            if "README.md" not in names or not any(
                    n.endswith(".py") and not n.startswith("test_") for n in names):
                raise ValueError("Missing release files: " + row["id"])
        print(row["id"], sha)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["check", "report", "next", "move", "audit"])
    parser.add_argument("id", nargs="?")
    parser.add_argument("stage", nargs="?", choices=STATUS)
    parser.add_argument("--note")
    args = parser.parse_args()
    groups = load()
    rows = rank([r for group in groups.values() for r in group])
    if args.action == "audit":
        audit(rows)
        return
    if args.action == "next":
        print(next((r for r in rows if r["development_status"] in ["validated","queued"]), None))
        return
    if args.action == "move":
        if (ROOT/"STOP").exists():
            sys.exit("Paused")
        path, row = next((p, r) for p, group in groups.items() for r in group if r["id"] == args.id)
        old, new = row["development_status"], args.stage
        if old in ("published", "rejected") or not new:
            parser.error("Invalid transition")
        if new in ("blocked", "rejected"):
            if not args.note:
                parser.error("Give a reason with --note")
            row["note"] = args.note
        elif new != ("validating" if old == "blocked" else FLOW[FLOW.index(old)+1]):
            parser.error("Advance one stage at a time")
        if new == "published":
            row["release"] = args.note
            if not args.note:
                parser.error("Supply the public commit with --note")
        row["development_status"] = new
        rank(rows)
        if new == "published":
            audit([row])
        if new in ("ready_to_publish", "published"):
            test()
    outputs = render(rows)
    if args.action == "check":
        for path, body in outputs.items():
            if path.read_text(encoding="utf8") != body:
                sys.exit("Stale report: " + str(path))
        test()
    else:
        if args.action == "move":
            save(path, "".join(json.dumps(r, ensure_ascii=False)+"\n" for r in groups[path]))
        for path, body in outputs.items():
            save(path, body)
    print("Candidates:", len(rows))


if __name__ == "__main__":
    main()
