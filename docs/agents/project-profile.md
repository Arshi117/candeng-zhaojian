# Project profile

verified: 2026-12-30 (CDZ-01, before the first commit)

Facts only, each with its source; what is not known yet goes under Unknowns. Rules live in AGENTS.md and the docs it routes to.

## Identity
- Project name: 残灯照剑; a xianxia survivors game for the browser, described in `docs/intent/` (source: owner, 2026-12-30)
- Task-ID prefix: `CDZ`, fixed (source: owner's choice, 2026-12-30, CDZ-01)

## Stack
- Not decided for 残灯照剑. Accepted choices will be in `docs/architecture/` (source: CDZ-01)
- Starting point, made before this project home: a finished dungeon-themed game, 余烬地牢 (Emberdeep), in plain JavaScript, Canvas 2D and WebAudio with no dependencies; `src/` builds into one file, `emberdeep.html` (source: README.md, tools/build.mjs)
- Repo tools are Python 3 scripts run with `python3` (source: checked 2026-12-30)

## Commands
- check (the one entry): `python3 scripts/check.py` (source: scripts/check.py)
- claim a task ID: `python3 scripts/task_id.py claim --title … --slug … [--branch-prefix …]` (source: scripts/task_id.py)
- existing game, build: `node tools/build.mjs`; test: `node --test tools/test.mjs`; not part of the check command yet (source: README.md)

## Conventions
- language: owned by [document-governance.md](document-governance.md); commits and branches: owned by [planning.md](planning.md); base branch `main`

## Delivery
- remote: `origin` https://github.com/Arshi117/candeng-zhaojian, public (source: `gh repo create` 2026-12-30)
- license, CI, release, deploy: none yet (source: repo tree 2026-12-30)

## Skill applicability
- Main path, where these user-level skills are installed: clarify-intent → product-design (product doc) → finished mocks of every screen and state, approved by the owner (product-design, last step; skipped when there is no interface) → system-architecture → code (prototype for what only an experiment can settle). Small changes skip them.

## Unknowns
- The sects and characters, places, realms and most screens: not decided yet (source: docs/product/, CDZ-03)
