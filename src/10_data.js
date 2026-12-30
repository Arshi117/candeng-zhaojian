// Game content. Every player-facing string is a [zh, en] pair.

const BASE_STATS = {
  maxHp: 100, regen: 0, armor: 0, move: 80, might: 1, cd: 1, area: 1, pspd: 1, dur: 1,
  amount: 0, magnet: 34, luck: 1, xp: 1, gold: 1, crit: 0.05, revive: 0, reroll: 2, banish: 1,
};

const STAT_NAMES = {
  dmg: ['伤害', 'Damage'], cd: ['冷却', 'Cooldown'], area: ['范围', 'Area'], amount: ['数量', 'Amount'],
  speed: ['弹速', 'Speed'], dur: ['持续', 'Duration'], pierce: ['穿透', 'Pierce'], slow: ['减速', 'Slow'],
};

// lv: additive changes for level 2..6. evo: additive changes when evolved.
const WEAPONS = {
  sword: {
    name: ['裂空斩', 'Cleave'], desc: ['挥剑斩击面前的敌人', 'Slash enemies in front of you'],
    base: { dmg: 15, cd: 1.15, area: 48, amount: 1, kb: 130 },
    lv: [{ dmg: 6 }, { amount: 1 }, { dmg: 6, area: 8 }, { cd: -0.15, dmg: 6 }, { dmg: 10, area: 8 }],
    need: 'heart', evoName: ['血月轮舞', 'Blood Moon'], evoDesc: ['环身斩击，命中回复生命', 'Full-circle slashes that heal on hit'],
    evo: { dmg: 16, area: 14, cd: -0.15 },
  },
  bolt: {
    name: ['奥术飞弹', 'Arcane Bolt'], desc: ['自动追踪附近的敌人', 'Homes in on nearby enemies'],
    base: { dmg: 14, cd: 0.95, amount: 1, speed: 200, pierce: 0, kb: 40 },
    lv: [{ amount: 1 }, { dmg: 6 }, { amount: 1 }, { cd: -0.15, pierce: 1 }, { amount: 1, dmg: 7 }],
    need: 'hourglass', evoName: ['星辰洪流', 'Star Torrent'], evoDesc: ['飞弹命中后爆裂', 'Bolts burst on impact'],
    evo: { dmg: 8, amount: 2, cd: -0.25 },
  },
  dagger: {
    name: ['飞刃', 'Flying Daggers'], desc: ['向最近的敌人掷出穿透飞刀', 'Throw piercing blades at the nearest enemy'],
    base: { dmg: 12, cd: 0.82, amount: 2, speed: 290, pierce: 1, kb: 60 },
    lv: [{ dmg: 4 }, { amount: 1 }, { pierce: 1, dmg: 3 }, { amount: 1, cd: -0.1 }, { dmg: 9, pierce: 1 }],
    need: 'feather', evoName: ['千刃风暴', 'Thousand Blades'], evoDesc: ['飞刀连绵不绝', 'An endless stream of blades'],
    evo: { dmg: 6, cd: -0.5, pierce: 1 },
  },
  aura: {
    name: ['圣光环', 'Holy Aura'], desc: ['持续灼烧身边的敌人', 'Burns everything close to you'],
    base: { dmg: 8, cd: 0.5, area: 42, kb: 18 },
    lv: [{ dmg: 4 }, { area: 8 }, { dmg: 6 }, { area: 9 }, { dmg: 9, cd: -0.06 }],
    need: 'chalice', evoName: ['神圣领域', 'Sanctuary'], evoDesc: ['减速敌人，并持续为你疗伤', 'Slows enemies and heals you'],
    evo: { dmg: 26, area: 18 },
  },
  orbit: {
    name: ['环绕骨刃', 'Bone Orbit'], desc: ['骨刃绕身旋转，击退敌人', 'Bones circle you and knock enemies back'],
    base: { dmg: 17, cd: 2.1, area: 46, amount: 2, dur: 3.4, speed: 3.6, kb: 110 },
    lv: [{ amount: 1 }, { dmg: 9 }, { dur: 0.8, area: 6 }, { amount: 1 }, { dmg: 18, dur: 0.8 }],
    need: 'candle', evoName: ['永恒骨环', 'Eternal Ring'], evoDesc: ['骨刃永不消散', 'The bones never fade'],
    evo: { dmg: 56, amount: 2, area: 14 },
  },
  lightning: {
    name: ['落雷', 'Thunderbolt'], desc: ['随机劈中视野内的敌人', 'Strikes random enemies in sight'],
    base: { dmg: 24, cd: 2.0, area: 20, amount: 1, kb: 20 },
    lv: [{ amount: 1 }, { dmg: 10 }, { amount: 1, area: 4 }, { cd: -0.3, dmg: 8 }, { amount: 1, dmg: 12 }],
    need: 'mirror', evoName: ['雷神之怒', "Storm's Wrath"], evoDesc: ['闪电在敌人之间跳跃', 'Lightning leaps between enemies'],
    evo: { dmg: 14, amount: 1 },
  },
  fire: {
    name: ['烈焰瓶', 'Fire Flask'], desc: ['投出火瓶，点燃地面', 'Lob flasks that set the floor ablaze'],
    base: { dmg: 7, cd: 2.7, area: 26, amount: 1, dur: 2.6, kb: 0 },
    lv: [{ dmg: 3 }, { amount: 1 }, { area: 6, dur: 0.6 }, { dmg: 3, cd: -0.3 }, { amount: 1, dmg: 3 }],
    need: 'prism', evoName: ['陨星坠落', 'Meteorfall'], evoDesc: ['召唤陨石轰击地面', 'Call down burning meteors'],
    evo: { dmg: 1, area: 8, dur: 0.6 },
  },
  frost: {
    name: ['冰霜新星', 'Frost Nova'], desc: ['释放寒冰冲击，减速敌人', 'A chilling ring that slows enemies'],
    base: { dmg: 14, cd: 3.4, area: 72, dur: 1.8, kb: 60 },
    lv: [{ dmg: 7 }, { area: 12 }, { cd: -0.5 }, { dmg: 10, dur: 0.5 }, { area: 14, cd: -0.4 }],
    need: 'plate', evoName: ['绝对零度', 'Absolute Zero'], evoDesc: ['冻结敌人，冻结时受伤更高', 'Freezes enemies; frozen foes take more damage'],
    evo: { dmg: 22, area: 16, cd: -0.4 },
  },
  axe: {
    name: ['回旋战斧', 'Whirling Axe'], desc: ['掷出会飞回来的战斧', 'Throw an axe that comes back'],
    base: { dmg: 16, cd: 2.1, area: 9, amount: 1, speed: 215, kb: 90 },
    lv: [{ dmg: 6 }, { amount: 1 }, { dmg: 6, area: 2 }, { cd: -0.3 }, { amount: 1, dmg: 7 }],
    need: 'fist', evoName: ['泰坦之斧', 'Titan Axes'], evoDesc: ['巨斧螺旋扩散，横扫一切', 'Giant axes spiral outward'],
    evo: { dmg: 2, area: 5, amount: 1 },
  },
  spirit: {
    name: ['守护幽魂', 'Guardian Spirits'], desc: ['召唤幽魂追击敌人', 'Spirits hunt your enemies'],
    base: { dmg: 13, cd: 0.42, area: 7, amount: 1, speed: 135, kb: 30 },
    lv: [{ dmg: 5 }, { amount: 1 }, { dmg: 6, speed: 20 }, { amount: 1 }, { dmg: 10, speed: 20 }],
    need: 'lantern', evoName: ['亡魂军团', 'Soul Legion'], evoDesc: ['幽魂攻击时引发灵魂爆裂', 'Every spirit attack erupts'],
    evo: { dmg: 8, amount: 2, speed: 25 },
  },
  ray: {
    name: ['晨曦射线', 'Dawn Ray'], desc: ['向最近的敌人射出贯穿光束', 'A beam that pierces everything in its path'],
    base: { dmg: 8, cd: 2.5, area: 7, amount: 1, dur: 0.9, kb: 12 },
    lv: [{ dmg: 4 }, { dur: 0.3, area: 2 }, { amount: 1 }, { dmg: 5, cd: -0.4 }, { dmg: 7, area: 2 }],
    need: 'eye', evoName: ['日冕', 'Corona'], evoDesc: ['光束永不熄灭，绕身旋转', 'The beams never stop and sweep around you'],
    evo: { dmg: 4, amount: 1, area: 2 },
  },
  trail: {
    name: ['毒雾足迹', 'Venom Trail'], desc: ['走过的地方留下毒雾', 'Leaves poison clouds where you walk'],
    base: { dmg: 7, cd: 0.55, area: 17, dur: 2.4, kb: 0 },
    lv: [{ dmg: 3 }, { area: 4 }, { dur: 0.9, dmg: 3 }, { cd: -0.12, area: 3 }, { dmg: 7, dur: 0.6 }],
    need: 'purse', evoName: ['瘟疫行者', 'Plague Walker'], evoDesc: ['毒雾更大，减速敌人，死者再散毒雾', 'Larger, slowing clouds; victims burst into more'],
    evo: { dmg: 8, area: 8, dur: 0.8 },
  },
};
const MAX_WLV = 6, MAX_WEAPONS = 5, MAX_PASSIVES = 5;

const PASSIVES = {
  fist: { name: ['力量护符', 'Power Charm'], desc: ['伤害 +10%', 'Damage +10%'], max: 5, add: { might: 0.1 } },
  hourglass: { name: ['急速沙漏', 'Swift Hourglass'], desc: ['冷却 -7%', 'Cooldown -7%'], max: 5, add: { cd: -0.07 } },
  prism: { name: ['扩散棱镜', 'Wide Prism'], desc: ['范围 +10%', 'Area +10%'], max: 5, add: { area: 0.1 } },
  feather: { name: ['疾风之羽', 'Gale Feather'], desc: ['移速 +6%，弹速 +10%', 'Move +6%, projectile speed +10%'], max: 5, add: { move: 4.8, pspd: 0.1 } },
  candle: { name: ['长明烛', 'Everlight Candle'], desc: ['持续时间 +12%', 'Duration +12%'], max: 5, add: { dur: 0.12 } },
  mirror: { name: ['复影之镜', 'Echo Mirror'], desc: ['攻击数量 +1', 'Amount +1'], max: 2, add: { amount: 1 } },
  heart: { name: ['巨人之心', "Giant's Heart"], desc: ['最大生命 +20', 'Max health +20'], max: 5, add: { maxHp: 20 } },
  chalice: { name: ['圣杯', 'Holy Chalice'], desc: ['每秒回复 +0.4', 'Regenerate +0.4 per second'], max: 5, add: { regen: 0.4 } },
  plate: { name: ['守护胸甲', 'Guard Plate'], desc: ['受到的伤害 -1.5', 'Damage taken -1.5'], max: 5, add: { armor: 1.5 } },
  eye: { name: ['鹰眼', 'Hawk Eye'], desc: ['暴击率 +7%', 'Crit chance +7%'], max: 5, add: { crit: 0.07 } },
  purse: { name: ['聚宝袋', 'Lucky Purse'], desc: ['金币 +20%，幸运 +10%', 'Gold +20%, luck +10%'], max: 5, add: { gold: 0.2, luck: 0.1 } },
  lantern: { name: ['引魂灯', 'Soul Lantern'], desc: ['拾取范围 +28%，经验 +6%', 'Pickup range +28%, experience +6%'], max: 5, add: { magnet: 9.5, xp: 0.06 } },
};

const CHARACTERS = {
  knight: { name: ['骑士', 'Knight'], weapon: 'sword', stats: { maxHp: 20, armor: 1 }, perk: ['生命 +20，减伤 +1', 'Health +20, armor +1'] },
  mage: { name: ['法师', 'Mage'], weapon: 'bolt', stats: { cd: -0.12, maxHp: -5 }, perk: ['冷却 -12%，生命 -5', 'Cooldown -12%, health -5'] },
  ranger: { name: ['游侠', 'Ranger'], weapon: 'dagger', stats: { move: 8, crit: 0.1 }, perk: ['移速 +10%，暴击 +10%', 'Move +10%, crit +10%'], unlock: 'level20' },
  priest: { name: ['圣女', 'Priestess'], weapon: 'aura', stats: { regen: 0.5, magnet: 10 }, perk: ['每秒回血 +0.5，拾取范围 +30%', 'Regen +0.5, pickup range +30%'], unlock: 'boss1' },
  barbarian: { name: ['狂战士', 'Barbarian'], weapon: 'axe', stats: { might: 0.2, maxHp: 30, move: -5 }, perk: ['伤害 +20%，生命 +30，移速 -6%', 'Damage +20%, health +30, move -6%'], unlock: 'kill1500' },
  necro: { name: ['死灵师', 'Necromancer'], weapon: 'spirit', stats: { amount: 1, might: -0.2, maxHp: -10 }, perk: ['攻击数量 +1，伤害 -20%，生命 -10', 'Amount +1, damage -20%, health -10'], unlock: 'win1' },
  star: { name: ['观星者', 'Stargazer'], weapon: 'ray', stats: { area: 0.15, xp: 0.1, maxHp: -10 }, perk: ['范围 +15%，经验 +10%，生命 -10', 'Area +15%, experience +10%, health -10'], unlock: 'win2' },
  witch: { name: ['沼泽女巫', 'Bog Witch'], weapon: 'trail', stats: { dur: 0.2, luck: 0.15, move: 4 }, perk: ['持续时间 +20%，幸运 +15%，移速 +5%', 'Duration +20%, luck +15%, move +5%'], unlock: 'evolve3' },
};

// ai names map to functions in 22_enemies.js
const ENEMIES = {
  bat: { name: ['蝙蝠', 'Bat'], hp: 7, dmg: 6, spd: 58, r: 5, xp: 1, ai: 'fly', fly: 1 },
  slime: { name: ['史莱姆', 'Slime'], hp: 16, dmg: 8, spd: 30, r: 6, xp: 1, ai: 'hop', split: 'slimelet' },
  slimelet: { name: ['小史莱姆', 'Slimelet'], hp: 6, dmg: 5, spd: 44, r: 4, xp: 1, ai: 'hop' },
  skeleton: { name: ['骷髅兵', 'Skeleton'], hp: 15, dmg: 9, spd: 40, r: 6, xp: 1, ai: 'chase' },
  archer: { name: ['骷髅弓手', 'Bone Archer'], hp: 13, dmg: 9, spd: 36, r: 6, xp: 2, ai: 'shooter', shot: { k: 'arrow', spd: 120, n: 1, cd: 3.2, range: 150 } },
  zombie: { name: ['腐尸', 'Rotting Corpse'], hp: 38, dmg: 13, spd: 25, r: 7, xp: 2, ai: 'chase', kbRes: 0.4 },
  ghost: { name: ['怨灵', 'Wraith'], hp: 19, dmg: 10, spd: 47, r: 6, xp: 2, ai: 'chase', fly: 1, ghost: 1 },
  spider: { name: ['洞穴蛛', 'Cave Spider'], hp: 15, dmg: 9, spd: 38, r: 6, xp: 1, ai: 'burst' },
  wolf: { name: ['霜狼', 'Frost Wolf'], hp: 21, dmg: 12, spd: 56, r: 6, xp: 2, ai: 'lunge' },
  wisp: { name: ['冰灵', 'Ice Wisp'], hp: 17, dmg: 9, spd: 38, r: 5, xp: 2, ai: 'shooter', fly: 1, shot: { k: 'ice', spd: 95, n: 1, cd: 3.0, range: 140, slow: 1 } },
  yeti: { name: ['雪怪', 'Yeti'], hp: 72, dmg: 17, spd: 29, r: 9, xp: 4, ai: 'chase', kbRes: 0.7 },
  imp: { name: ['小恶魔', 'Imp'], hp: 16, dmg: 9, spd: 49, r: 5, xp: 1, ai: 'zigzag' },
  bomber: { name: ['爆裂魔', 'Bomber'], hp: 20, dmg: 24, spd: 50, r: 6, xp: 2, ai: 'bomber' },
  cultist: { name: ['邪教徒', 'Cultist'], hp: 27, dmg: 11, spd: 34, r: 6, xp: 3, ai: 'shooter', shot: { k: 'fireball', spd: 88, n: 3, cd: 3.6, range: 150 } },
  shade: { name: ['影鬼', 'Shade'], hp: 24, dmg: 14, spd: 50, r: 6, xp: 2, ai: 'blinker', fly: 1, ghost: 1 },
  eye: { name: ['凝视之眼', 'Gazing Eye'], hp: 34, dmg: 17, spd: 34, r: 7, xp: 3, ai: 'gazer', fly: 1 },
  golem: { name: ['碎星魔像', 'Starshard Golem'], hp: 80, dmg: 19, spd: 28, r: 9, xp: 4, ai: 'chase', kbRes: 0.8, shatter: 5 },
  thief: { name: ['窃金地精', 'Coin Thief'], hp: 70, dmg: 0, spd: 74, r: 6, xp: 0, ai: 'flee', harmless: 1, kbRes: 0.5 },
  armor: { name: ['诅咒铠甲', 'Cursed Armor'], hp: 62, dmg: 18, spd: 33, r: 8, xp: 4, ai: 'charger', kbRes: 0.8 },
};

const BOSSES = {
  slimeking: { name: ['史莱姆王', 'Slime King'], hp: 1500, dmg: 18, spd: 30, r: 25, moves: ['slam', 'slam', 'ring', 'summon'], adds: 'slimelet', gap: 1.5, bullet: 'goo' },
  deathknight: { name: ['死亡骑士', 'Death Knight'], hp: 9000, dmg: 22, spd: 40, r: 18, moves: ['charge', 'spread', 'charge', 'cross', 'summon'], adds: 'skeleton', gap: 1.3, bullet: 'soul' },
  lich: { name: ['骸骨巫妖', 'Bone Lich'], hp: 42000, dmg: 22, spd: 32, r: 18, moves: ['blink', 'spiral', 'meteors', 'summon', 'spread', 'ring'], adds: 'ghost', gap: 1.2, bullet: 'soul' },
  spiderqueen: { name: ['蛛后', 'Spider Queen'], hp: 1700, dmg: 19, spd: 38, r: 23, moves: ['webs', 'charge', 'summon', 'spread'], adds: 'spider', gap: 1.4, bullet: 'venom' },
  frostgiant: { name: ['霜巨人', 'Frost Giant'], hp: 46000, dmg: 26, spd: 31, r: 24, moves: ['slam', 'cross', 'ring', 'meteors', 'charge'], adds: 'wolf', gap: 1.1, bullet: 'ice' },
  demonlord: { name: ['烬狱魔君', 'Ember Lord'], hp: 52000, dmg: 28, spd: 36, r: 25, moves: ['breath', 'cross', 'meteors', 'slam', 'spiral', 'summon', 'charge'], adds: 'imp', gap: 0.95, bullet: 'fireball' },
  voidking: { name: ['虚空之主', 'The Hollow King'], hp: 54000, dmg: 29, spd: 34, r: 24, moves: ['wall', 'gaze', 'collapse', 'summon', 'spiral', 'blink', 'wall', 'meteors'], adds: 'shade', gap: 0.95, bullet: 'void' },
};

// waves: from time t, keep about n enemies alive drawn from mob weights.
// events: scripted moments. Bosses arrive at 3:00, 6:00 and 10:00.
const STAGES = [
  {
    id: 'crypt', name: ['沉寂墓穴', 'Silent Crypt'], desc: ['亡者在石棺间徘徊', 'The dead wander among the tombs'],
    hp: 1, dmg: 1, gold: 1,
    waves: [
      { t: 0, n: 14, mob: { slime: 3, bat: 2 } }, { t: 35, n: 24, mob: { skeleton: 3, bat: 2, slime: 1 } },
      { t: 80, n: 34, mob: { skeleton: 4, slime: 3 } }, { t: 125, n: 46, mob: { skeleton: 3, bat: 4, archer: 1 } },
      { t: 180, n: 48, mob: { skeleton: 3, slime: 2 } }, { t: 215, n: 66, mob: { zombie: 3, skeleton: 3, archer: 1 } },
      { t: 270, n: 84, mob: { ghost: 3, skeleton: 3, bat: 2 } }, { t: 320, n: 96, mob: { zombie: 4, ghost: 2, archer: 1.2 } },
      { t: 360, n: 90, mob: { skeleton: 4, slime: 3 } }, { t: 400, n: 125, mob: { ghost: 4, skeleton: 4, archer: 1 } },
      { t: 460, n: 150, mob: { zombie: 4, skeleton: 4, ghost: 2 } }, { t: 530, n: 185, mob: { ghost: 3, zombie: 4, archer: 1.2, bat: 4 } },
      { t: 600, n: 80, mob: { skeleton: 3, ghost: 1 } },
    ],
    events: [
      { t: 55, k: 'stream', mob: 'bat', n: 16 }, { t: 95, k: 'elite', mob: 'skeleton' }, { t: 140, k: 'ring', mob: 'slime', n: 22 },
      { t: 180, k: 'boss', mob: 'slimeking' }, { t: 160, k: 'thief' }, { t: 235, k: 'stream', mob: 'bat', n: 34 }, { t: 255, k: 'elite', mob: 'zombie' },
      { t: 300, k: 'ring', mob: 'skeleton', n: 34 }, { t: 330, k: 'elite', mob: 'ghost' }, { t: 360, k: 'boss', mob: 'deathknight' },
      { t: 395, k: 'thief' }, { t: 420, k: 'elite', mob: 'zombie' }, { t: 445, k: 'ring', mob: 'zombie', n: 36 }, { t: 480, k: 'elite', mob: 'skeleton' },
      { t: 510, k: 'stream', mob: 'ghost', n: 44 }, { t: 525, k: 'thief' }, { t: 540, k: 'elite', mob: 'ghost' }, { t: 570, k: 'ring', mob: 'skeleton', n: 50 },
      { t: 600, k: 'boss', mob: 'lich', final: 1 },
    ],
  },
  {
    id: 'frost', name: ['霜语洞窟', 'Whispering Frost'], desc: ['寒风里藏着狼群', 'Wolves hunt in the freezing wind'],
    hp: 1.3, dmg: 1.12, gold: 1.35,
    waves: [
      { t: 0, n: 16, mob: { spider: 3, bat: 2 } }, { t: 40, n: 26, mob: { spider: 4, slime: 2 } },
      { t: 85, n: 36, mob: { wolf: 2, spider: 3 } }, { t: 130, n: 48, mob: { spider: 4, wisp: 1, bat: 3 } },
      { t: 180, n: 48, mob: { spider: 4, bat: 2 } }, { t: 215, n: 66, mob: { wolf: 3, spider: 3, wisp: 1 } },
      { t: 270, n: 80, mob: { yeti: 1.3, wolf: 3, spider: 3 } }, { t: 320, n: 96, mob: { ghost: 3, wisp: 1.3, wolf: 3 } },
      { t: 360, n: 90, mob: { wolf: 3, spider: 4 } }, { t: 400, n: 120, mob: { yeti: 2, spider: 5, wisp: 1 } },
      { t: 460, n: 145, mob: { wolf: 5, ghost: 3, yeti: 1.5 } }, { t: 530, n: 180, mob: { yeti: 2.5, wolf: 4, wisp: 1.2, spider: 4 } },
      { t: 600, n: 80, mob: { wolf: 2, spider: 3 } },
    ],
    events: [
      { t: 55, k: 'stream', mob: 'bat', n: 20 }, { t: 95, k: 'elite', mob: 'spider' }, { t: 140, k: 'ring', mob: 'spider', n: 24 },
      { t: 180, k: 'boss', mob: 'spiderqueen' }, { t: 160, k: 'thief' }, { t: 235, k: 'stream', mob: 'wolf', n: 26 }, { t: 255, k: 'elite', mob: 'wolf' },
      { t: 300, k: 'ring', mob: 'spider', n: 38 }, { t: 330, k: 'elite', mob: 'yeti' }, { t: 360, k: 'boss', mob: 'slimeking', mul: 6.4, tint: 'ice', name: ['寒冰史莱姆王', 'Frozen Slime King'] },
      { t: 395, k: 'thief' }, { t: 420, k: 'elite', mob: 'yeti' }, { t: 445, k: 'ring', mob: 'wolf', n: 38 }, { t: 480, k: 'elite', mob: 'wolf' },
      { t: 510, k: 'stream', mob: 'ghost', n: 46 }, { t: 525, k: 'thief' }, { t: 540, k: 'elite', mob: 'yeti' }, { t: 570, k: 'ring', mob: 'yeti', n: 30 },
      { t: 600, k: 'boss', mob: 'frostgiant', final: 1 },
    ],
  },
  {
    id: 'forge', name: ['烬狱熔炉', 'Ember Forge'], desc: ['一切余烬的源头', 'Where every ember is born'],
    hp: 1.5, dmg: 1.2, gold: 1.8,
    waves: [
      { t: 0, n: 13, mob: { imp: 2, bat: 3 } }, { t: 40, n: 23, mob: { imp: 3, skeleton: 3 } },
      { t: 85, n: 32, mob: { imp: 4, skeleton: 1, bomber: 0.8 } }, { t: 130, n: 46, mob: { imp: 4, cultist: 1, bat: 3 } },
      { t: 180, n: 48, mob: { imp: 4, skeleton: 2 } }, { t: 215, n: 68, mob: { armor: 1, imp: 4, bomber: 1.2 } },
      { t: 270, n: 84, mob: { cultist: 1.3, imp: 5, zombie: 2 } }, { t: 320, n: 98, mob: { armor: 1.6, bomber: 2, imp: 5 } },
      { t: 360, n: 92, mob: { imp: 5, zombie: 2 } }, { t: 400, n: 125, mob: { armor: 2, imp: 6, cultist: 1.2 } },
      { t: 460, n: 150, mob: { bomber: 2, zombie: 4, imp: 5, cultist: 1 } }, { t: 530, n: 190, mob: { armor: 3, imp: 7, bomber: 1.5, cultist: 1.2 } },
      { t: 600, n: 80, mob: { imp: 4, bomber: 0.6 } },
    ],
    events: [
      { t: 55, k: 'stream', mob: 'bat', n: 24 }, { t: 95, k: 'elite', mob: 'imp' }, { t: 140, k: 'ring', mob: 'imp', n: 24 },
      { t: 180, k: 'boss', mob: 'deathknight', mul: 0.2, tint: 'fire', name: ['烈焰骑士', 'Flame Knight'] }, { t: 160, k: 'thief' }, { t: 235, k: 'stream', mob: 'imp', n: 34 }, { t: 255, k: 'elite', mob: 'armor' },
      { t: 300, k: 'ring', mob: 'zombie', n: 34 }, { t: 330, k: 'elite', mob: 'cultist' }, { t: 360, k: 'boss', mob: 'lich', mul: 0.24, tint: 'fire', name: ['余烬巫妖', 'Cinder Lich'] },
      { t: 395, k: 'thief' }, { t: 420, k: 'elite', mob: 'armor' }, { t: 445, k: 'ring', mob: 'imp', n: 50 }, { t: 480, k: 'elite', mob: 'zombie' },
      { t: 510, k: 'stream', mob: 'imp', n: 54 }, { t: 525, k: 'thief' }, { t: 540, k: 'elite', mob: 'armor' }, { t: 570, k: 'ring', mob: 'armor', n: 28 },
      { t: 600, k: 'boss', mob: 'demonlord', final: 1 },
    ],
  },
  {
    id: 'throne', name: ['虚空王座', 'Hollow Throne'], desc: ['星光从裂隙里漏进来', 'Starlight leaks through the rifts'],
    hp: 1.85, dmg: 1.34, gold: 2.3,
    waves: [
      { t: 0, n: 16, mob: { shade: 2, bat: 3 } }, { t: 40, n: 28, mob: { shade: 3, skeleton: 3 } },
      { t: 85, n: 38, mob: { shade: 3, wolf: 2, skeleton: 2 } }, { t: 130, n: 50, mob: { shade: 4, eye: 0.7, bat: 3 } },
      { t: 180, n: 48, mob: { shade: 3, imp: 3 } }, { t: 215, n: 68, mob: { golem: 1, shade: 4, imp: 2 } },
      { t: 270, n: 84, mob: { eye: 1, ghost: 3, shade: 4 } }, { t: 320, n: 98, mob: { golem: 1.4, shade: 4, wolf: 3, eye: 0.7 } },
      { t: 360, n: 92, mob: { shade: 4, imp: 4 } }, { t: 400, n: 125, mob: { golem: 1.6, ghost: 4, shade: 4, eye: 0.8 } },
      { t: 460, n: 150, mob: { yeti: 1.5, shade: 5, imp: 5, eye: 0.8 } }, { t: 530, n: 190, mob: { golem: 2.2, armor: 1.5, shade: 6, eye: 1 } },
      { t: 600, n: 75, mob: { shade: 4, ghost: 1 } },
    ],
    events: [
      { t: 55, k: 'stream', mob: 'bat', n: 26 }, { t: 95, k: 'elite', mob: 'shade' }, { t: 140, k: 'ring', mob: 'shade', n: 22 }, { t: 160, k: 'thief' },
      { t: 180, k: 'boss', mob: 'spiderqueen', mul: 1.1, tint: 'void', name: ['织网者', 'The Weaver'] }, { t: 235, k: 'stream', mob: 'shade', n: 28 }, { t: 255, k: 'elite', mob: 'golem' },
      { t: 300, k: 'ring', mob: 'ghost', n: 38 }, { t: 330, k: 'elite', mob: 'eye' }, { t: 360, k: 'boss', mob: 'demonlord', mul: 0.21, tint: 'void', name: ['虚空魔君', 'Void Lord'] },
      { t: 395, k: 'thief' }, { t: 420, k: 'elite', mob: 'golem' }, { t: 445, k: 'ring', mob: 'shade', n: 44 }, { t: 480, k: 'elite', mob: 'eye' },
      { t: 510, k: 'stream', mob: 'ghost', n: 52 }, { t: 525, k: 'thief' }, { t: 540, k: 'elite', mob: 'golem' }, { t: 570, k: 'ring', mob: 'golem', n: 24 },
      { t: 600, k: 'boss', mob: 'voidking', final: 1 },
    ],
  },
];
for (const s of STAGES) s.events.sort((a, b) => a.t - b.t);
const FINAL_TIME = 600;
const MAX_ABYSS = 5;

// Relics: one is chosen after each boss. `add` changes base stats; everything else is handled where it happens (search relic.<id>).
const RELICS = {
  thorns: { name: ['荆棘指环', 'Thorn Ring'], desc: ['受伤时震开周围的敌人并反击', 'Being hurt blasts back everything near you'] },
  vamp: { name: ['鲜血圣杯', 'Blood Grail'], desc: ['每击杀 25 只怪物回复 3 点生命', 'Every 25 kills restore 3 health'] },
  storm: { name: ['风暴之核', 'Storm Core'], desc: ['暴击会引来闪电，击中附近的敌人', 'Critical hits call lightning on a nearby enemy'] },
  shadow: { name: ['暗影斗篷', 'Shadow Cloak'], desc: ['冲刺留下影子，影子会爆炸', 'Dashing leaves a shadow that explodes'] },
  swift: { name: ['疾风靴', 'Gale Boots'], desc: ['冲刺冷却减少四成，移速 +8%', 'Dash recharges 40% faster, move +8%'], add: { move: 6 } },
  shell: { name: ['守护符文', 'Warding Rune'], desc: ['每 18 秒生成护盾，抵挡一次伤害', 'Every 18 seconds a shield forms and blocks one hit'] },
  powder: { name: ['火药桶', 'Powder Keg'], desc: ['怪物死亡时有一成几率爆炸', 'Slain monsters have a 10% chance to explode'] },
  core: { name: ['聚能水晶', 'Focus Crystal'], desc: ['大招充能快六成', 'Ultimate charges 60% faster'] },
  glass: { name: ['玻璃心', 'Glass Heart'], desc: ['伤害 +35%，最大生命减少两成', 'Damage +35%, a fifth less max health'] },
  lode: { name: ['天外磁石', 'Skyfall Lodestone'], desc: ['每 15 秒吸来全场经验', 'Every 15 seconds all experience flies to you'] },
  sand: { name: ['时之砂', 'Sands of Time'], desc: ['生命低于四成时，敌人变慢', 'Enemies slow down while you are below 40% health'] },
  dice: { name: ['赌徒之骰', "Gambler's Die"], desc: ['升级总有 4 个选项，重选次数 +3', 'Level-ups always offer 4 options, 3 more rerolls'] },
};

// Daily challenge rules. `apply(game)` runs once, before the first step.
const MUTATORS = {
  glass: { name: ['玻璃大炮', 'Glass Cannon'], desc: ['伤害 +60%，生命减半', 'Damage +60%, half health'], apply: G => { G.base.might += 0.6; G.base.maxHp = Math.round(G.base.maxHp / 2); } },
  swift: { name: ['疾行', 'Overdrive'], desc: ['你和怪物都快 20%', 'You and the monsters are 20% faster'], apply: G => { G.base.move *= 1.2; G.mul.spd *= 1.2; } },
  horde: { name: ['狂潮', 'Onslaught'], desc: ['怪物多一半，但更脆弱', 'Half again as many monsters, but frailer'], apply: G => { G.mul.count = 1.5; G.mul.hp *= 0.72; } },
  elites: { name: ['群英', 'Champions'], desc: ['精英成双出现', 'Elites come in pairs'], apply: G => { G.mul.elite = 2; } },
  drought: { name: ['枯竭', 'Drought'], desc: ['没有回血道具，但会自然回复', 'No hearts drop, but you regenerate'], apply: G => { G.noHearts = true; G.base.regen += 1; } },
  rich: { name: ['血金', 'Blood Money'], desc: ['金币翻倍，受伤多三成', 'Double gold, 30% more damage taken'], apply: G => { G.mul.gold *= 2; G.mul.dmg *= 1.3; } },
  dark: { name: ['长夜', 'Long Night'], desc: ['视野昏暗，经验 +25%', 'Deep darkness, experience +25%'], apply: G => { G.dark = true; G.base.xp += 0.25; } },
};
const DAILY_GOLD = 300;
function dailyChallenge(day, maxStage) { // day: 'YYYY-MM-DD'
  let h = 7; for (const c of day) h = hash2(h, c.charCodeAt(0), 31);
  const R = makeRng(h), keys = Object.keys(MUTATORS), a = R.pick(keys), b = R.pick(keys.filter(k => k !== a));
  return { day, seed: R.int(1, 1e9), char: R.pick(Object.keys(CHARACTERS)), stage: R.int(0, maxStage), mods: [a, b] };
}

// Permanent upgrades bought with gold.
const SHOP = {
  might: { name: ['力量', 'Might'], desc: ['伤害 +5%', 'Damage +5%'], max: 5, cost: 120, add: { might: 0.05 } },
  hp: { name: ['体魄', 'Vigor'], desc: ['最大生命 +10', 'Max health +10'], max: 5, cost: 80, add: { maxHp: 10 } },
  armor: { name: ['坚韧', 'Toughness'], desc: ['受到的伤害 -1', 'Damage taken -1'], max: 3, cost: 200, add: { armor: 1 } },
  regen: { name: ['复苏', 'Recovery'], desc: ['每秒回复 +0.2', 'Regenerate +0.2 per second'], max: 3, cost: 150, add: { regen: 0.2 } },
  move: { name: ['迅捷', 'Agility'], desc: ['移速 +4%', 'Move speed +4%'], max: 3, cost: 120, add: { move: 3.2 } },
  cd: { name: ['专注', 'Focus'], desc: ['冷却 -3%', 'Cooldown -3%'], max: 4, cost: 180, add: { cd: -0.03 } },
  area: { name: ['广域', 'Reach'], desc: ['范围 +4%', 'Area +4%'], max: 4, cost: 140, add: { area: 0.04 } },
  crit: { name: ['致命', 'Precision'], desc: ['暴击率 +4%', 'Crit chance +4%'], max: 4, cost: 130, add: { crit: 0.04 } },
  magnet: { name: ['磁力', 'Magnetism'], desc: ['拾取范围 +20%', 'Pickup range +20%'], max: 3, cost: 70, add: { magnet: 7 } },
  xp: { name: ['悟性', 'Insight'], desc: ['经验 +5%', 'Experience +5%'], max: 4, cost: 150, add: { xp: 0.05 } },
  gold: { name: ['贪婪', 'Greed'], desc: ['金币 +12%', 'Gold +12%'], max: 5, cost: 100, add: { gold: 0.12 } },
  luck: { name: ['幸运', 'Luck'], desc: ['好东西更常出现', 'Good things happen more often'], max: 3, cost: 130, add: { luck: 0.12 } },
  reroll: { name: ['重掷', 'Reroll'], desc: ['每局重选次数 +1', 'One more reroll per run'], max: 3, cost: 110, add: { reroll: 1 } },
  banish: { name: ['放逐', 'Banish'], desc: ['每局放逐次数 +1', 'One more banish per run'], max: 3, cost: 110, add: { banish: 1 } },
  revive: { name: ['不灭', 'Undying'], desc: ['每局复活一次', 'Revive once per run'], max: 1, cost: 900, add: { revive: 1 } },
};
const shopCost = (id, rank) => Math.round(SHOP[id].cost * (1 + rank * 0.9) / 10) * 10;

// check(run, meta): run is the finished or current run summary.
const ACHIEVEMENTS = {
  first: { name: ['初入地牢', 'First Steps'], desc: ['坚持 1 分钟', 'Survive 1 minute'], gold: 30, check: r => r.time >= 60 },
  level20: { name: ['崭露头角', 'Rising Star'], desc: ['一局内升到 20 级', 'Reach level 20 in one run'], gold: 80, check: r => r.level >= 20 },
  boss1: { name: ['弑王者', 'Kingslayer'], desc: ['击败任意首领', 'Defeat any boss'], gold: 80, check: r => r.bosses >= 1 },
  kill1500: { name: ['割草机', 'Mowing the Lawn'], desc: ['一局击杀 1500 只怪物', 'Slay 1500 monsters in one run'], gold: 120, check: r => r.kills >= 1500 },
  evolve: { name: ['脱胎换骨', 'Metamorphosis'], desc: ['进化一件武器', 'Evolve a weapon'], gold: 100, check: r => r.evolved >= 1 },
  evolve3: { name: ['登峰造极', 'At the Peak'], desc: ['一局内进化 3 件武器', 'Evolve 3 weapons in one run'], gold: 250, check: r => r.evolved >= 3 },
  altar2: { name: ['虔诚之人', 'The Devout'], desc: ['一局内完成 2 座祭坛', 'Complete 2 altars in one run'], gold: 100, check: r => r.altars >= 2 },
  untouched: { name: ['毫发无伤', 'Untouched'], desc: ['连续 90 秒不受伤', 'Take no damage for 90 seconds'], gold: 120, check: r => r.untouched >= 90 },
  win1: { name: ['墓穴的黎明', 'Dawn over the Crypt'], desc: ['通关沉寂墓穴', 'Clear the Silent Crypt'], gold: 200, check: r => r.won && r.stage === 0 },
  win2: { name: ['融雪', 'The Thaw'], desc: ['通关霜语洞窟', 'Clear the Whispering Frost'], gold: 300, check: r => r.won && r.stage === 1 },
  win3: { name: ['熄灭余烬', 'Embers Extinguished'], desc: ['通关烬狱熔炉', 'Clear the Ember Forge'], gold: 500, check: r => r.won && r.stage === 2 },
  win4: { name: ['合上的眼', 'The Closed Eye'], desc: ['通关虚空王座', 'Clear the Hollow Throne'], gold: 800, check: r => r.won && r.stage === 3 },
  abyss3: { name: ['凝视深渊', 'Staring Back'], desc: ['在深渊 3 或以上通关', 'Win at Abyss 3 or higher'], gold: 500, check: r => r.won && r.abyss >= 3 },
  endless15: { name: ['永夜', 'Endless Night'], desc: ['单局坚持 15 分钟', 'Survive 15 minutes in one run'], gold: 300, check: r => r.time >= 900 },
  daily: { name: ['今日事', 'Seize the Day'], desc: ['通关一次每日挑战', 'Win a daily challenge'], gold: 200, check: r => r.won && r.daily },
  slay10k: { name: ['万魔之敌', 'Bane of Monsters'], desc: ['累计击杀 10000 只怪物', 'Slay 10000 monsters in total'], gold: 300, check: (r, m) => m.kills + (r.counted ? 0 : r.kills) >= 10000 },
};
