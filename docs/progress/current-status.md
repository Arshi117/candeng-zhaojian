# Current status

Updated: 2026-12-30 (CDZ-01: project init)

This records only the present, not history: at the end of a task, rewrite the affected lines instead of appending. Finished tasks are in the [task index](../plans/task-index.md) and their progress records.

## Where we are

- Project home set up (CDZ-01): agent rules, task IDs and the doc check. The owner's direction is a Chinese wuxia theme; no intent doc and no stack decision yet. The existing dungeon-themed game (余烬地牢) is in `src/`, `tools/` and `emberdeep.html` as the starting point, unchanged. Remote: `origin` https://github.com/Arshi117/candeng-zhaojian (public).

## Waiting on you

- Whether CDZ-01 is done.

## Next steps

1. Clarify what to build and write intent doc v1 in `docs/intent/` (clarify-intent).
2. Decide what v1 promises and leaves out, in `docs/product/`; then, if it has an interface, finish the mocks of every screen and state until the owner calls them final (product-design).
3. Only then choose the simplest stack that keeps those promises, in `docs/architecture/` (system-architecture); then scaffold it and add its checks to `scripts/check.py`.

## Recent progress records

At most 5, newest first; the full list is in the task index.

- [CDZ-01 Project init](2026-12-30-cdz01-project-init.md)
