# Operating the queue

The coordinator serializes edits to data/*.jsonl. Each domain file holds one JSON object per line. See [instructions](../AGENTS.md) for fields and roles. The score is the sum of six ratings times their weights divided by five. Matching IDs, normalized titles and source URLs fail validation. Manually check related posts, translations and overlapping features.

From the root run `python mission-control/control.py` followed by one of these arguments.

- `next` shows the highest scoring validated or queued record.
- `move 00002 queued` advances one step. Use validating, validated, queued, designing, building, testing, reviewing, ready_to_publish and published in order. Record source verification separately after inspecting the request. Use blocked or rejected with --note and a reason. Resume blocked items at validating.
- `report` refreshes docs/progress.md and data/projects.json after edits or interrupted writes.
- `check` verifies generated files and runs unittest suites with a 60 second limit per folder. Run only reviewed code, in a sandbox. Tests are separate processes and not a security boundary.
- After checking public main, use `move ID published --note COMMIT_SHA` with the full 40-character release commit. The CLI checks format and tests. The coordinator verifies the GitHub commit and access.

Run `git fetch origin main` before publishing or auditing. The `audit` command checks the configured remote, commit ancestry and presence of Python tools and instructions in the release and on origin/main. A ZIP download supports tests but lacks Git history for audits.

Place STOP at repository root to suspend transitions and signal the coordinator. This does not terminate an active process. Scheduling is external to this repository. No daemon, paid APIs or always-on cloud runner required.
