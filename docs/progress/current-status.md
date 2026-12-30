# Current status

Updated: 2026-12-30 (CDZ-02: intent v1 confirmed)

This records only the present, not history: at the end of a task, rewrite the affected lines instead of appending. Finished tasks are in the [task index](../plans/task-index.md) and their progress records.

## Where we are

- [Intent v1](../intent/2026-12-30-intent-v1.md) is confirmed, R-01 to R-29 (CDZ-02): a xianxia survivors game in the browser, built on how 余烬地牢 plays, with the lamp as its core mechanic. No product doc and no stack decision yet.
- The existing dungeon game (余烬地牢) is in `src/`, `tools/` and `emberdeep.html` as the starting point, unchanged. Remote: `origin` https://github.com/Arshi117/candeng-zhaojian (public).

## Waiting on you

- CDZ-02: is the task done? Its branch `claude/cdz-02-intent-v1` is not merged or pushed.
- Playing together: wanted, but not in this version (R-29). Tell us if it should be.

## Next steps

1. Decide what v1 promises and leaves out, in `docs/product/`, starting with the sects, characters and lamp rules; then finish the mocks of every screen and state until the owner calls them final (product-design).
2. Try out early whether managing the lamp is fun (prototype).
3. Only then choose the simplest stack that keeps those promises, in `docs/architecture/` (system-architecture); then scaffold it and add its checks to `scripts/check.py`.

## Recent progress records

At most 5, newest first; the full list is in the task index.

- [CDZ-02 Intent doc v1](2026-12-30-cdz02-intent-v1.md)
- [CDZ-01 Project init](2026-12-30-cdz01-project-init.md)
