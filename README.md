# Emberdeep (余烬地牢)

A survivors-style dungeon game. Open `emberdeep.html` in any modern browser: one file, no install, no network.

## Play
- Move: WASD / arrows, left stick, or drag anywhere on a touch screen. Attacks are automatic.
- Dash: Space, Shift or left click (passes through enemies and bullets).
- Ultimate: E, Q or right click once kills have charged it.
- Pause: Esc or P. In level-ups: 1-4 picks, R rerolls, B banishes.
- A weapon at level 6 plus its matching charm evolves from the next chest.
- The bosses at 3:00 and 6:00 drop a relic: pick one of three, it lasts the whole run.
- Bosses arrive at 3:00, 6:00 and 10:00. Beating the 6:00 boss opens the next place; clearing a place opens Abyss levels.
- Progress is stored in the browser (localStorage), separately per browser and file location.

## Develop
- `src/` holds plain scripts joined in name order; files 00-25 never touch the page and also run in Node.
- `node tools/build.mjs` writes `emberdeep.html`.
- `node --test tools/test.mjs` checks the rules.
- `node tools/matrix.mjs 12` prints bot win rates per scenario.
- `node tools/fuzz.mjs 0 1 40` plays randomly for 40 seconds, looking for crashes and stuck states.
- `node tools/serve.mjs`, then `/tools/scene.html?stage=3&t=300&char=mage&all=1` shows a debug scene.
