---
type: progress
status: in progress
date: 2026-12-30
task: CDZ-04
scope: A throwaway experiment on whether the lamp as the hero's life is tense, fair and more than a health bar
topics: [lamp, experiment]
---

# CDZ-04 · Lamp as life experiment

## What was done

- Wrote the evidence contract below before any experiment code.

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

None so far.

## Evidence / checks

None yet.

## Still open

The experiment itself.

## Next step

Build both variants in the git-ignored prototype folder, then run the bots.
