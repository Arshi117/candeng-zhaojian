// Loads the DOM-free part of the game for headless use.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
const src = fs.readdirSync(dir).filter(f => /^[012]\d_.*\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
export default new Function(src + '\nreturn {Game,Bot,WEAPONS,PASSIVES,CHARACTERS,ENEMIES,BOSSES,STAGES,SHOP,ACHIEVEMENTS,ULTS,RELICS,MUTATORS,dailyChallenge,MAX_WLV,shopCost,xpNeed,makeRng};')();
