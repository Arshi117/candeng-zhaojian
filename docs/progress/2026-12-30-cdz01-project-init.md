---
type: progress
status: done
date: 2026-12-30
task: CDZ-01
scope: Project home set up with the init-project skill
topics: [setup]
---

# CDZ-01 · Project init (init-project)

## What was done

- Set up the project home with the init-project skill: [AGENTS.md](../../AGENTS.md) (red lines and routes), `CLAUDE.md` (imports AGENTS.md), `.gitignore`, the [project profile](../agents/project-profile.md), [planning](../agents/planning.md), [validation](../agents/validation.md) and [document governance](../agents/document-governance.md) rules, the [task index](../plans/task-index.md) and [current status](current-status.md). The other docs folders are made by the first document written into them.
- Task-ID prefix `CDZ`, chosen by the owner.
- Remote: `origin` https://github.com/Arshi117/candeng-zhaojian, public, chosen by the owner and created with `gh repo create`.
- Scripts: `scripts/check.py` is the one check command (today it runs the doc check, `scripts/verify_ai_document_authority.py`); `scripts/task_id.py` claims task IDs.
- Pre-existing game (`src/`, `tools/`, `emberdeep.html`, `README.md`, `.claude/launch.json`) committed where it was, on the owner's answer to commit it to the public repo; scanned first, nothing private found.
- Owner sign-off: "完成了" (2026-12-30).

## Problems met

None.

## Evidence / checks

- `python3 scripts/check.py`: passed before each commit.
- The game's own tests were not run for this task; the game files were committed unchanged.

## Still open

- No intent doc or stack yet.

## Next step

Clarify what to build and write intent doc v1 (clarify-intent), in a task claimed with `scripts/task_id.py`.
