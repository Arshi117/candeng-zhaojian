---
type: progress
status: done
date: 2026-12-30
task: CDZ-04
scope: A throwaway experiment on whether the lamp as the hero's life is tense, fair and more than a health bar
topics: [lamp, experiment]
---

# CDZ-04 · Lamp as life experiment

## What was done

- Wrote the evidence contract below before any experiment code.
- Built both variants as one page, `lamp.html`, in the git-ignored prototype folder at the root of this task's worktree. Variant and hero are picked before a run; the result screen can swap to the other variant.
- Bot runs, two rounds. Round 1 used the product doc's numbers: A was close to today's game, B far too hard. Round 2 changed one number, B's burn: 150 seconds instead of 90 from full to 20%. That is the version the owner played first.
- The owner played and answered (below). At their word, lighting a tower now takes half as long: 1.5 seconds instead of 3, in both variants (round 3).
- Choices the product doc leaves open, made for the experiment only: the full lit circle is 200 game pixels wide in radius; the first tower comes at 30 seconds; a tower left far behind moves near again; the healing altar is dropped and the other two stay.

- Written after the owner's approval on 2026-12-30 ("批准，全部写入", said of the conclusion, P-10 and H-10 with its change to H-04):
  - the experiment's [conclusion](../architecture/prototype/2026-12-30-lamp-as-life.md), verdict supports;
  - [P-10](../product/2026-12-30-product-v1.md): lighting a tower takes about 1.5 seconds, replacing the 3 seconds;
  - hard gate H-10: the game can always be listed on TapTap, as an open trial. Asked for by the owner: "再加一条硬门，游戏一定能在taptap上架". TapTap requires its login and real-name checks, so H-04 now allows those in the TapTap package only.
- Owner sign-off: "CDZ-04 完成" (2026-12-30).

### The owner's answers

In the owner's words (2026-12-30): "我玩了，游戏节奏笔记紧张，还有就是我选择A，B太难了，还有点灯太久了，时间应该要快一半" (读作：节奏比较紧张); then "公平，不只是血条".

| The contract asks | Answer |
|---|---|
| Was it tense? | yes, fairly tense |
| A or B? | A; B is too hard |
| Did any loss feel unfair? | no, it is fair |
| More than a health bar? | yes |
| Enemies, attacks and pickups told apart in the dark? | not answered |
| At least one run of each finished? | not said |

By the contract this is "supports": P-01 stays and N-05 stays out. The conclusion is in [Lamp as life](../architecture/prototype/2026-12-30-lamp-as-life.md).

### Evidence contract

- **Question**: is the lamp as the hero's life ([P-01](../product/2026-12-30-product-v1.md)) tense, fair and more than a health bar, or should a lamp that also burns down slowly (N-05) be reopened?
- **What each result decides**:
  - The owner finds A tense, fair and more than a health bar → **supports**: keep P-01, N-05 stays out.
  - The owner finds A only a health bar, or forgets the lamp while unhurt, and finds B better without it feeling like a chore → **refutes**: propose reopening N-05 with B's numbers.
  - The owner finds A unfair because sight and life go together, or finds neither A nor B more than a health bar → **refutes** P-01 as written, but not in favour of N-05: propose changing P-02 or reopening N-01 instead.
  - The answers for A point both ways, or the owner cannot tell A from B → **inconclusive**.
  - The owner did not finish at least one run of each (won or lost), or a fault in the experiment spoiled the runs → **not tested**.
- **Hypothesis**: A is tense when hurt but quiet while unhurt, so B may win on "more than a health bar" and lose on "chore".
- **Control**: B against A for the owner; today's game, unchanged rules and the same bot, for the win rates.
- **Variant A**: P-01 to P-04 and P-07 to P-09 with the product doc's starting numbers. **Variant B**: A, plus the lamp burns from full to 20% in 90 seconds and never lower by time (H-02).
- **Measured by the bot** (an estimate of difficulty, never of fun): win rate, time of death, towers lit, oil taken, share of the run spent with a dim lamp, for today's game, A and B, over the same seeds.
- **Ready for the owner when**: in place 1, for a weak bot and a good bot, the win rates of A and B are within 20 percentage points of today's game. If not, change only the starting numbers, for A and B alike or for the burn in B, at most three rounds; then hand it over with the gap stated. The first round uses the product doc's numbers.
- **Measured by the owner**, in their own words after playing both: Was it tense? Did any loss feel unfair? Did it feel like more than a health bar? Could enemies, attacks and pickups be told apart in the dark?
- **Stop when**: both variants are playable and the bot runs are done, then wait; after the owner's answers, write the verdict and stop. At most 200 bot runs per variant and scenario.
- **Real**: hits, lamp, sight, towers, oil, touch and keyboard, a full ten-minute run — the question is how a whole run feels.
- **Fake**: the art and the dungeon theme — whether light as life is tense does not need xianxia pictures.
- **Skipped**: the shop, saved growth and new content — a fixed strength per place keeps A and B comparable; sounds and mocks — not part of the question.
- **Known blind spots**: the bot does not see the dark as a person does; the owner knows which variant is which and plays one of them first.

## Problems met

- Problem: with the starting numbers, B won far less often than today's game (weak bot 19% against 54%, good bot 56% against 96%).
  - Status: solved.
  - How it was solved: slowed B's burn to 150 seconds; both bots are now within 20 points of today's game, as the contract asks.
- Problem: the app's preview server served the worktree the app made, not this task's, so the page was not found.
  - Status: solved.
  - How it was solved: served the prototype folder by itself with the copied `tools/serve.mjs` on another port.

## Evidence / checks

Bot win rates in place 1, 48 runs each over the same seeds, all eight heroes in turn. Estimates of difficulty only; the margin is about 14 points, less near 100%.

| Bot | Today's game | A | B, round 1 (90 s) | B, round 2 (150 s) |
|---|---|---|---|---|
| weak (skill 0.18) | 54% | 58% | 19% | 40% |
| good (skill 1) | 96% | 90% | 56% | 83% |
| middling (skill 0.35), measured afterwards | 88% | 83% | not run | 63% |

A is as hard as today's game. B stays harder; the contract asked for the weak and the good bot only, and for the middling one B is 25 points lower. In rounds 1 and 2, in A the lamp was under 40% for 1% to 6% of a run, in B for 4% to 16%.

Round 3, A only, lighting a tower in 1.5 seconds, same 48 seeds: weak bot 52%, middling 88%, good 94%. All within the margin of A before the change, so it did not measurably change the difficulty for a bot. Enemies are called in every 1.5 seconds while a tower is being lit, so a shorter wait also means about one group instead of two. B was not run again.

- The copy with the lamp switched off plays exactly like today's game: 16 of 16 runs identical.
- Rule tests for both variants (time never puts the lamp out, sight, towers, oil, no hearts): 11 of 11 passed. Today's own rule tests on the copy: 56 of 56 passed. Random play, 15 runs: no crash or stuck state.
- In the browser: menus and start by real key presses; drag, dash button and ultimate button by simulated touch at phone size; a won run (B) and a lost run (A) played through to the result screen by the bot at high speed; crowded scenes with a dim lamp looked at in places 1 and 4.
- Not checked: a real phone, a full run by a person, places 2 to 4 by bot, and whether the bot's numbers match a person, since the dark hardly hinders a bot.

## Still open

- Found while checking TapTap's content rules: they ban a screen that flashes red all over, and today's game flashes the whole screen red on every hit (`src/40_render.js`, case `hurt`). To be changed when the screens are designed.
- Whether things can be told apart in the dark was not answered; P-07 and P-08 stay unproven until the mocks.
- Not said: whether a run of each variant was finished, and whether the shorter lighting time was played.

## Next step

The rest of the product doc: sects and characters, places, realms and the other screens (product-design).
