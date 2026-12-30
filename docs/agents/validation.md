# Validation

Which checks exist, how to run them, what each one proves, and how evidence is chosen and reported. AGENTS.md links here for selecting, running, adding or repairing checks and for accepting a claim that something works.

## The one entry

`python3 scripts/check.py` runs every check below, in order, and stops at the first failure. "Checked" means this command passed.

- It holds only checks that pass today: a check that is red from day one teaches everyone to ignore red.
- A check that cannot pass yet goes under Not yet, with why and when it will be added.
- It runs on this computer. CI only when the owner asks for it, and CI then runs this same command.
- When the stack is chosen, its format, type and test commands join `scripts/check.py` and get an entry here.

## Checks

Each check is listed as: name, command, what it proves, when to run it.

### document-authority

- Command: `python3 scripts/verify_ai_document_authority.py` (exit 0 = pass)
- Proves:
  - every relative link and backticked repo path in AGENTS.md, `docs/agents/*.md`, and DESIGN.md and `docs/design/*.md` once they exist, points at a file that exists, or at a folder the document table registers but nothing has been written into yet;
  - every folder directly under `docs/` that holds files has a row in the document table ([document-governance.md](document-governance.md), Types and locations);
  - `CLAUDE.md` only imports AGENTS.md;
  - every `docs/agents/*.md` and `docs/design/*.md` file is reachable from AGENTS.md by following links through those files (it need not be linked from AGENTS.md directly);
  - AGENTS.md stays within its size cap (4500 bytes), so detailed rules move down instead of piling up in the root;
  - `docs/progress/current-status.md` stays a short snapshot (sections in order, line and item limits, links exist; rules in [planning.md](planning.md), Current status);
  - the project profile stays a fact sheet: at most 60 lines, with a `verified:` line;
  - every decision document and progress record starts with valid frontmatter ([document-governance.md](document-governance.md), Frontmatter): its keys, type, status, date, task and supersedes links.
- Does not see: a document in a registered folder of the wrong kind, unless its frontmatter type gives it away.
- Static discovery evidence only: it does not prove that a host loads these files.
- Run: after creating, moving, renaming or deleting a doc, after editing AGENTS.md or `docs/agents/`, after writing a decision document or progress record, and after updating `docs/progress/current-status.md`.

### finished-docs

- Command: `python3 scripts/check_finished_docs.py` (exit 0 = pass)
- Proves: no finished document in `docs/intent/`, `docs/product/`, `docs/architecture/`, `docs/research/` or `docs/progress/` was edited, deleted, moved or set back since it was finished, compared with `main` and with this branch's own commits; marking it superseded is allowed, and in `docs/product/` and `docs/architecture/` adding lines that hold a new decision ID ([document-governance.md](document-governance.md), Finished documents).
- Does not prove: that the new decision names what it replaces, or that the replaced one is marked.
- Does not see: an edit already committed on `main`.
- Run: after changing anything in those folders.

### product-gates

- Command: `python3 scripts/check_product_gates.py` (exit 0 = pass)
- Proves: every P- decision in `docs/product/` has exactly one record, naming existing hard gates (or `none`) and a result that says `pass:` or `unproven:` with something after it ([document-governance.md](document-governance.md), Hard gates). Decisions in its baseline are named in the output as having no record yet.
- Does not prove: that a judgement is right, that no touched gate was left out, or that a changed decision was judged again; the owner sees those when approving.
- Run: after adding or changing a product decision.

## Not yet

- Build, format, type and test checks: there is no app code (source: repo tree, 2026-12-30). Added when the stack is accepted in `docs/architecture/`.

## Repairing checks

A check your change breaks is repaired in the same branch. Separate repair work is only for failures that already occur on `main`.

## Evidence

- Select evidence for the actual claim. Report checks that were not run and physical limits.
- Do not turn simulated input, mocks or sample data into evidence of real-world behavior.

## Working on failures

- Persist toward the outcome, not a failing method. Retry only with changed evidence, state or hypothesis.
- Never reset data or devices, clear caches or reinstall as a generic recovery.
- Monitoring uses explicit waits; stop at the condition, the deadline or the blocker.
- Use native paths and tools; prefer `rg` for search.
