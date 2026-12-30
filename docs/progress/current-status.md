# Current status

Updated: 2026-12-30 (CDZ-03: lamp rules approved, waiting for sign-off)

This records only the present, not history: at the end of a task, rewrite the affected lines instead of appending. Finished tasks are in the [task index](../plans/task-index.md) and their progress records.

## Where we are

- [Intent v2](../intent/2026-12-30-intent-v2.md) is confirmed, R-01 to R-29: a xianxia survivors game in the browser, built on how 余烬地牢 plays, with the lamp as its core mechanic.
- [Product v1](../product/2026-12-30-product-v1.md) has its first part approved (CDZ-03): the promise, hard gates H-01 to H-09 and lamp rules P-01 to P-09 (the lamp is the hero's life). No stack decision yet.
- The existing dungeon game (余烬地牢) is in `src/`, `tools/` and `emberdeep.html` as the starting point, unchanged. Remote: `origin` https://github.com/Arshi117/candeng-zhaojian (public).

## Waiting on you

- CDZ-03: is it done, or is there more to change? Its branch `claude/cdz-03-product-v1` is not merged.
- Playing together: wanted, but not in this version (R-29). Its kind (co-op, versus or rankings) and version are still to be decided.

## Next steps

1. Try out whether the lamp as life is fun and more than a health bar, with a small experiment inside the existing game that the owner plays (prototype).
2. Decide the rest of the product doc: sects and characters, places, realms and the other screens; then finish the mocks of every screen and state until the owner calls them final (product-design).
3. Only then choose the simplest stack that keeps those promises, in `docs/architecture/` (system-architecture); then scaffold it and add its checks to `scripts/check.py`.

## Recent progress records

At most 5, newest first; the full list is in the task index.

- [CDZ-03 Product doc v1](2026-12-30-cdz03-product-v1.md)
- [CDZ-02 Intent doc v1](2026-12-30-cdz02-intent-v1.md)
- [CDZ-01 Project init](2026-12-30-cdz01-project-init.md)
