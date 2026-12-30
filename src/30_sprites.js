// Pixel art as text. Outline and edge shading are added when a sprite is baked.
// '|' suffix sprites (half: true) hold the left half only and are mirrored.
const PAL = {
  k: '#1c1524', w: '#f6f1e4', l: '#c8c4d2', g: '#8d88a0', d: '#4f4a62', D: '#332e42',
  r: '#de4a3c', R: '#8e2638', o: '#f2922e', O: '#b8551f', y: '#ffd85e', Y: '#c99a35',
  b: '#4f8fe0', B: '#2c4d96', c: '#8ae6f2', C: '#4aa7c4', p: '#a764d8', P: '#5e3488',
  e: '#74cf4f', E: '#3a7a37', s: '#f3c69c', S: '#c48a66', n: '#93603a', N: '#573722',
  m: '#f590b0', t: '#ebe2c6', T: '#b3a688', v: '#d9b8ff',
};
const ART = {
  // --- heroes (face right) ---
  knight: { rows: [
    '....rrR......', '...rrRllll...', '....llllllw..', '...llllllllw.', '...lkkkkkkkk.', '...lkkyykyyk.', '...gkkkkkkkk.', '....gggllgg..',
    '..bbBllllBb..', '.llbbBllBbbl.', '.lgbbbyybbgl.', '..gBbbbbbBg..', '...ggggggg...', '...dd..dd....', '...dd..ddd...'] },
  mage: { rows: [
    '.....PP......', '....PppP.....', '....pppP.....', '...ppppp.....', '..PyyyyyP....', '.PppppppppP..', '...nsssss....', '...nsksks....',
    '...wsssss..c.', '...wwwwww.cwc', '..pPwwwPp..c.', '.ppPPwPPpp.n.', '.s.pppppp.sn.', '...PpppPp..n.', '...Pp..pP..n.'] },
  ranger: { rows: [
    '....EEEE.....', '...EeeeeE....', '..EeeeeeeE...', '..EeessssE...', '..Eesskskn...', '..Eesssss.n..', '...EeSSS..n..', '..eEnnnne..n.',
    '.eeEnynnee.n.', '.eeEnnnnss.n.', '..sEnnnnE.n..', '...EeeeeE.n..', '...nn..nn....', '...NN..NN....', '...NN..NNN...'] },
  priest: { rows: [
    '...yyyyyy....', '..y......y...', '...wwwwww....', '..wwooooow...', '..wossssso...', '..wosksks....', '..wosssss....', '..wwoSSo.y...',
    '..wwwyyww.y..', '.wlwwyyww.yy.', '.wlwyyyyws...', '..swwyyww....', '...wwyyww....', '..lwwwwwwl...', '..lwwwwwwl...'] },
  barbarian: { rows: [
    '.w........w..', '.tnnnnnnnnt..', '..nnlllnnn...', '..ssssssss...', '..sskssks....', '..osssssso...', '..oooooooo...', '.sSooooooSs..',
    'sssSooooSsss.', 'ssSssssssSss.', 'ss.sSssSs.ss.', '...nnyynn....', '...NnnnnN....', '...ss..ss....', '...NN..NNN...'] },
  necro: { rows: [
    '....DDDD.....', '...DddddD....', '..DdddddDD...', '..Ddkkkkkd...', '..Ddkekek....', '..Ddkkkkk..t.', '..DddkkkD.ttt', '..dDdddDd.tkt',
    '.ddDdeeDdd.t.', '.ddDddddDd.n.', '.t.Dddddd.tn.', '...DddddD..n.', '..DdddddD..n.', '..DdDdDdDd.n.', '..D.D.D.D....'] },
  star: { rows: [
    '.....bb......', '....bBBb.y...', '...bBBBBb....', '..bBBwBBBb...', '..BBBBBByB...', '...llssss....', '...lsksks..c.', '..llsssss.cwc',
    '..ll.SS....c.', '.bBBByBBb.s..', '.bBBBBBBbs...', '.s.BBwBB.....', '...BBBBBB....', '..BBwBBBBB...', '..BBBBByBB...'] },
  witch: { rows: [
    '......DD.....', '.....Ddd.....', '....Dddd.....', '...Dddddd....', '...pppppp....', '.DddddddddD..', '...oossss....', '..ooskskso...',
    '..oosssss....', '..oCCSSCC..n.', '.oCCCCCCCCsn.', '.sCCnyynC..n.', '...CCCCCC..n.', '..CCCCCCCC.nn', '..CcCCcCCC.tt'] },
  frog: { half: 1, rows: ['.eee..', '.ewke.', '.eeeee', 'eeeeee', 'eeekkk', 'Eeeeee', 'eEewww', 'ee.EEE'] },
  // --- enemies (left half, mirrored) ---
  bat: { half: 1, rows: ['......P.', 'P.....pp', 'PP...ppp', 'PpP.pppp', 'PpppPryp', 'PpppPpyp', '.P.PPppp', '.....Pww', '......Pp'] },
  slime: { half: 1, rows: ['....eee', '..eeeee', '.eewwee', '.ewweee', '.eeekee', 'eeeekee', 'eeeeeee', 'eeeeekk', 'EeeeeeE', '.EEEEEE'] },
  slimelet: { half: 1, rows: ['..eee', '.ewee', '.eeke', 'eeeke', 'eeeee', 'EeeeE', '.EEEE'] },
  skeleton: { half: 1, rows: ['...tttt', '..ttttt', '..tkktt', '..tkrtk', '..ttttt', '...tktk', '...TTTT', '......T', '..ttTtt', '.tT.TTT', '.t..ttt', '.T..TTT', '....ttt', '...tT..', '...t...', '..tT...'] },
  archer: { rows: [
    '...EEEEEE....', '..EeeeeeeE...', '..Etttttt....', '..ttkktkk....', '..ttkrtkr.n..', '..ttttttt..n.', '...tktktk..nl', '..EETTTTEE.n.',
    '.tEettteEttnl', '.t.EtTtE...n.', '.T.TTTTT...nl', '...EttEE..n..', '...tT.tT.....', '...t...t.....', '...tT..tT....'] },
  zombie: { half: 1, rows: ['...EEEE', '..EeeeE', '..eeeee', '..ekkee', '..ekyee', '..eeeek', '...eeRk', '..nneee', '.nnnnee', 'eennNnn', 'ee.nnnn', 'eE.nNnn', '...nnnn', '...BBBB', '...BB.B', '...BB..', '..eEE..'] },
  ghost: { half: 1, rows: ['....www', '..wwwww', '..wwwww', '.wwkkww', '.wwkcww', '.wwkkww', '.wwwwww', '.wwwwkk', 'wwwwwkk', 'wlwwwww', '.lwwwww', '.lwlwwl', '.l.lwl.', '....l..'] },
  spider: { half: 1, rows: ['.n...n..', 'n..nn...', 'n.n..NNN', '.nn.NNnn', '..nnNnnn', 'nn..Nrkr', 'n.nnnrrn', '.n..nnnn', '.n.nn.tt', 'n..n....', 'n..n....'] },
  wolf: { rows: ['..........C..C.', '..........lCCl.', 'l........llllll', 'll......lllkllk', '.ll..llllllllld', '..lwwlllllllwkw', '...lwwwwlllwww.', '...llwwwlllww..', '...lllllllll...', '...gg.gl.gg....', '..gg..gl..gg...', '..d...d....d...'] },
  wisp: { half: 1, rows: ['......c', '..c...c', '..cC.cc', '...cccc', '..ccwww', '.ccwwww', '.ccwkww', 'cccwkww', '.ccwwww', '.Ccwwwk', '..Ccccc', '...CCcc', '......C'] },
  yeti: { half: 1, rows: ['...C..www.', '...CCwwwww', '....wwwwww', '...wwBBBBB', '...wBkyBBB', '...wBBBBBB', '..wwwBwkkk', '.wwwwwBBBB', 'wwwwwwwwww', 'wwwwwlwwww', 'www.wwwwww', 'wlw.wwllll', 'BBw.wwwwww', 'BB..wwwwww', '....www.ww', '....www...', '...BBBB...'] },
  imp: { half: 1, rows: ['.o....', '.oo...', '..oRrr', '..rrrr', 'r.rkkr', 'rrrkyr', '..rrrr', '...rkk', '..RrrR', 'RrRrrr', 'r..rrr', '...RRR', '...r..', '..RR..'] },
  bomber: { half: 1, rows: ['......y', '.....yo', '......n', '...DDDn', '..DdddD', '.DddddD', '.DkoddD', '.DkyodD', '.DddddD', '.DddyoO', '.DDdyyy', '..DDddd', '...DDDD', '...OO..', '..OOO..'] },
  cultist: { half: 1, rows: ['.....RR', '....Rrr', '...Rrrr', '...RrRR', '..RrRkk', '..RrRky', '..RrRkk', '...RrRR', '..Rrrry', '.RrRrrr', '.rrRrry', '.s.Rrrr', '...Rrry', '..Rrrrr', '..RrRrr', '..R.R.R'] },
  armor: { half: 1, rows: ['..g...pp', '..gg.dpp', '...ggddd', '...ddddd', '...dkkkk', '...dkkpk', '...dkkkk', '.gg.dddd', 'gggdgddd', 'gdgddgdg', 'dd.dddpp', 'gg.gddpp', 'dd.dgddd', '...dddDD', '...gd...', '...dd...', '..ggd...'] },
  thief: { rows: ['.............', '..E.....E.TT.', '..eEeeeEeTtTT', '...eeeeeeTttT', '...ekeekeTytT', '...eeeeeeTttT', '...eekkeETtTT', '....eeee.TTT.', '...nnnnnnTT..', '..ennYnnne...', '..e.nnnn.....', '....nNNn.....', '....e..e.....', '...EE..EE....'] },
  // --- bosses (left half) ---
  slimeking: { half: 1, rows: [
    '.........y....y', '.........yy..yy', '.........yryyyy', '.........yyyyyr', '.........YYYYYY', '.......eeeeeeee', '.....eeeeeeeeee', '....eewwweeeeee', '...eewwwweeeeee', '...eewweeeeeeee',
    '..eeeeekkkeeeee', '..eeeekkwkkeeee', '.eeeeekkkkkeeee', '.eeeeekkkkkeeee', '.eeeeeekkkeeeee', 'eeeeeeeeeeeeeee', 'eeeeeeeeekkkkkk', 'eeeeeeeeeekrwkr', 'eeeeeeeeeeekrrr', 'eeeeeeeeeeeekkk',
    'EeeeeeeeeeeeeeE', 'EEeeeeeeeeeeEEE', '.EEEEEEEEEEEEEE'] },
  deathknight: { half: 1, rows: [
    '..l.........', '..ll......pp', '...ll....ppp', '...lldddddpp', '....dddddddd', '....ddgggggg', '....dgkkkkkk', '....dgkkcckk', '....dgkkcwkk', '....dggkkkkk', '.....dggkgkg', '..ppp.dggggg', '.pPPpp.ddddd', '.pPPPpgggggg',
    'lgpPpgggdddd', 'lgg.ggggdccd', 'ddg.gggggdcc', 'dd..dggggggd', 'ggg.ddgggggg', 'kgk..pppyyyy', '.g..PppgPPPP', '.g..PpggdPPP', '.l.PPpgg.PPP', '.l.PPpdd..PP', '...PPgggd..P', '...P.dddd...'] },
  lich: { half: 1, rows: [
    '......Y..Y..Y', '......YY.YYYY', '......YYYYYcc', '......YYYYYYY', '.....tttttttt', '.....tttttttt', '....tttkkkttt', '....ttkkckktt', '....ttkcwcktk', '....tttkkkttk', '.....tttttttt', '......tkttktt', '......TkTTkTT', '..PPP..TTTTTT', '.PppppPPPYYYY', 'PppPPppppPYcc',
    'PpPPPpppppPYY', 'PpP.Pppppppyy', 'tt..Pppppppyy', 'ttt.PpPppppPy', 't.t.PpPpppppp', '....PpPPppppp', '...PppP.PpppP', '...PpP..PppPP', '...PP..PPpP.P', '..PP...PP.P..', '..P....P.....'] },
  spiderqueen: { half: 1, rows: [
    '.....n........', '....n.n....PPP', '...n...n.PPppp', '..n....nPppppm', '..n...PPppppmm', '.n.n..Ppppmppm', '.nn.n.Pppmmppp', 'n....nPppppppm', 'n..nn.PPpppppp', 'n.n..nnPPppppp', '..n....nnPPPPP', '.n..nnnnnnNNNN',
    '.n.n....nNnnnn', 'n..n...nNrrnnr', 'n.n..nnnNrwnnr', '..n.n..nNnnrrn', '..n.n...nnnnnn', '.n..n....nntnn', '.n..n......tt.', 'n...n......t..'] },
  frostgiant: { half: 1, rows: [
    '....c.........', '....cc....CCCC', '....ccC..CCccc', '.....CCCCccccc', '......CCbbbbbb', '......CbbBBBBB', '......bbBwwBbb', '......bbBwcBbb', '......bbbBBbbb', '.....wwbbbbbbb', '.....wwwwbkkkk', '......wwwwwwww', '..cC..wwwwwwww', '.cccCbbwwwwwww',
    'cccCbbbbbwwwww', 'CCCbbbbbbbwwww', 'bbbBbbbbbbbbww', 'bbB.BbbbbbbBbb', 'bbB.BbbbbbbBBB', 'bbb.Bbbbbbbbbb', 'bbbb.nnnnnnnyy', 'cbbc.nNnNnNnyy', 'ccc..NnnnnnnnN', '.....bbbbb.nNn', '.....bbbb...N.', '.....Bbbb.....', '....CCbbb.....', '....cCCcC.....'] },
  demonlord: { half: 1, rows: [
    '.tt.............', 'tt..............', 'tt.......o......', 'tTt.....oo.....o', '.tTtrr..ooo...oo', '..TTrrrrryo..ooy', '...Trrrrrrrrrrrr', '....rRRRrrrrrrrr', '....RkkkRRrrrrrr', '....rkyykRrrrrrr', '....rrkyyRrrrrrr', '....rrrrrrrrrrRR', '.....rrkwkwkkwkk', '.R...rRkkwkkkkwk', '.RR...rRRrrrrrrr', 'RRrR.RRrrrrrrrrr',
    'RrrRRrrrrrrryyrr', 'RrRrrrrrRrryooyy', 'RR.rrrrrRrryoyyo', 'R..rrr.RRrrryooy', '..rrrR.RrrrrryyR', '..rrR..RRrrrrrRR', '..rrrR..RrrrrRRR', '..kRrk..DDDDDDDY', '..k.k...DdDDdDDY', '.......rrrDDDDDD', '.......rrrR...DD', '........rrR.....', '.......kkkkk....'] },
  voidking: { half: 1, rows: [
    '......y......', '..y...yy....y', '..yy..yy...yy', '..yyyyyyyyyyy', '..YyycyyyyccY', '..PYYYYYYYYYY', '..PPppppppppp', '..PpPkkkkkkkk', '..PpkkkkkkkkP', '..PpkkccckkkP', '..PpkkcwcckkP', '..PpkkkccckkP', '..PPpkkkkkkkP', '.ppPPpPkkkkcP',
    'ppvpPPppPkkkk', 'pvvpPpppppPPP', 'pvpPPpppppvvv', 'ppPPpppppvwww', '.PPPppppvwwcc', '.PPpppppvwckk', '.PPppPppvwckk', 'PPpppPppvwwcc', 'PPppPPpppvwww', 'PpppP.ppppvvv', '.PppP.PpppPpp', '.PpP..PppPPpp', '..PP..PpP.Ppp', '..P....PP.PpP', '.......P...P.'] },
  shade: { half: 1, rows: ['....PPP', '...PPpp', '..PPppp', '..Ppkkk', '..Ppkck', '..Ppkkk', '..PPppp', '.PPpppp', 'PPppppp', 'PpPpppp', 'P.Ppppp', '..PppPp', '..Pp.Pp', '..P..P.', '...P...'] },
  eye: { half: 1, rows: ['.p...pp', '..p.ppp', '...pPPp', '..pPmww', '.pPmwww', '.pPwwCC', '.pPwCcc', '.pPwCkk', '.pPwCcc', '.pPwwCC', '.pPmwww', '..pPmww', '...pPPp', '..p.ppp', '.p..p.p'] },
  golem: { half: 1, rows: ['.....ddd', '....dggg', '....dgcc', '....dggg', '..dddddd', '.dggldgg', '.dglddcc', 'dgl.ddcw', 'dgg.ddcc', 'dgd.dgdc', 'dgd.dggd', 'ggd.dggd', 'cgg.dgd.', '.c..dgd.', '...ddgd.', '...dggg.'] },
  // --- scenery and pickups ---
  pot0: { half: 1, rows: ['..OOO', '...oo', '..ooo', '.oOoo', '.oooo', '.oyyy', '.oooo', '.Oooo', '..OOO'] },
  pot1: { half: 1, rows: ['nnnnnn', 'nNNNNN', 'nNnnnn', 'nNnnNn', 'nNnNnn', 'nNNnnn', 'nNnnnn', 'nNNNNN', 'nnnnnn'] },
  coin: { half: 1, rows: ['..yy', '.yyY', 'yywY', 'yywY', 'yyyY', '.YyY', '..YY'] },
  heartp: { half: 1, rows: ['.rr..', 'rwrr.', 'rrrrr', 'rrrrr', '.rrrr', '..rrr', '...rr', '....r'] },
  magnet: { rows: ['rrr...rrr', 'rrr...rrr', 'rr.....rr', 'll.....ll', 'rr.....rr', 'rrr...rrr', '.rrrrrrr.', '..rrrrr..'].reverse() },
  bomb: { rows: ['......y..', '.....n.o.', '...ddn...', '..ddddd..', '.dwwdddd.', '.dwddddd.', '.ddddddd.', '..ddddd..', '...ddd...'] },
  chest: { half: 1, rows: ['.nnnnnn', 'nnnnnnn', 'nNnnnnn', 'YYYYYYY', 'NNNNNyy', 'nnnnnyk', 'nNnnnyy', 'nnnnnnn', 'nNnnnnn', 'YYYYYYY'] },
  spirit: { half: 1, rows: ['..ccc', '.cwww', '.wwkw', 'cwwkw', 'cwwww', '.cwwk', '..cww', '...cc', '....c'] },
  tomb: { half: 1, rows: ['...ggggg', '.ggllllg', '.glllllg', 'gllggggg', 'gllgdddd', 'gllgdddl', 'gllgdlll', 'gllgdddl', 'gllgdddl', 'gllgdddd', 'gllggggg', 'gllggdgg', 'glllllll', 'gggggggg', 'ddgdddgd', 'dddddddd', 'DdDDdDDD'] },
  brazier: { half: 1, rows: ['.g.....', 'gg.....', 'ggooooo', '.gOOooo', '.gggggg', '..ddggg', '...dddg', '.....dg', '.....dg', '.....dg', '....ddg', '...dddg', '..ddddg'] },
  crystal: { rows: ['......cc........', '.....cwcC.......', '.....cwcC.......', '....cwccCC......', '....cwccCC..cc..', '....cwccCC.cwC..', '.c..cwccCC.cwC..', 'cwC.cwccCCcwcCC.', 'cwC.cwccCCcwcCC.', 'cwcCcwccCCcwcCC.', 'cwcCcwccCCcwcCC.', '.wcCcwcccCcwcCB.', '.CcCCccccCCccCB.', '..CCCcCcCCCcCB..', '...BCCCBCBCCB...'] },
  spike: { rows: ['.......D........', '......dD........', '......dDD.......', '.....gdDD.......', '.....gdDD...D...', '....gddoDD.dD...', '.D..gddoDD.dDD..', '.dD.gdoODDgdDD..', 'gdD.gdoODDgdoD..', 'gdDDgddoDDgdoDD.', 'gdoDgddoODgoODD.', 'gdoDgdddODgdODD.', '.doDDdddDDDdDDD.', '..DDDdDDDDDdDD..'] },
  skull: { rows: ['.ttt..', 'ttttt.', 'tkTkt.', 'ttttT.', '.tkt..'] },
  bones: { rows: ['t......t', 'tt....tt', '..t..t..', '...tt...', '..t..t..', 'tT....Tt', 'T......T'] },
  // --- weapon and passive icons (12x12) ---
  i_sword: { rows: ['.........www', '........wwlw', '.......wwlw.', '......wwlw..', '.....wwlw...', '....wwlw....', '.Y.wwlw.....', '.YYwlw......', '..YYw.......', '..nYYY......', '.nn.........', 'yn..........'] },
  i_bolt: { rows: ['............', '.......vvv..', '.....pvwwwv.', '....ppvwwwv.', '...pppvwwwv.', '..pPp.pvvv..', '.pP.pppp....', 'P..pPp......', '..pP........', '.P..........', '............', '............'] },
  i_dagger: { rows: ['.w......w...', '.lw.....lw..', '.lw.....lw..', '.lw..w..lw..', '.lw..lw.lw..', '.lw..lw.lw..', 'YYYY.lw.YYYY', '.nn..lw..nn.', '.nn.YYYY.nn.', '.....nn.....', '.....nn.....', '............'] },
  i_aura: { rows: ['....yyyy....', '..yy....yy..', '.y...ww...y.', '.y...ww...y.', 'y..wwwwww..y', 'y..wwwwww..y', 'y....ww....y', '.y...ww...y.', '.y...ww...y.', '..yy.ww.yy..', '....yyyy....', '............'] },
  i_orbit: { rows: ['..tt........', '.tttt..ggg..', '..tttt....g.', '....tttt..g.', '.....tttt..g', 'g......tt..g', 'g..tt......g', 'g..tttt.....', '.g..tttt....', '.g....tttt..', '..ggg..tttt.', '........tt..'] },
  i_lightning: { rows: ['......yyyy..', '.....yyyy...', '....yyyy....', '...yyyy.....', '..yywyyyy...', '.yywwwyy....', '....yyy.....', '...yyy......', '...yy.......', '..yy........', '..y.........', '............'] },
  i_fire: { rows: ['.....nn.....', '....nnnn....', '.....ll.....', '.....ll.....', '....l..l....', '...l.oo.l...', '..l.oyoo.l..', '..loyyyool..', '..loywyyol..', '..loyyyyol..', '...loooool..', '....lllll...'] },
  i_frost: { rows: ['.....cc.....', '.c...cc...c.', '..c.cwwc.c..', '...ccwwcc...', '.c.cwwwwc.c.', 'ccwwwbbwwwcc', 'ccwwwbbwwwcc', '.c.cwwwwc.c.', '...ccwwcc...', '..c.cwwc.c..', '.c...cc...c.', '.....cc.....'] },
  i_axe: { rows: ['...lll.n....', '..lwwwlnl...', '.lwwwwwnll..', '.lwwwwwnlll.', '.lwwwwlnlll.', '..lll..nll..', '.......n....', '......nn....', '......n.....', '......n.....', '.....nn.....', '.....yy.....'] },
  i_spirit: { rows: ['....cccc....', '...cwwwwc...', '..cwwwwwwc..', '..cwkwwkwc..', '..cwkwwkwc..', '..cwwwwwwc..', '..cwwkkwwc..', '..ccwwwwc...', '...cwwwwc...', '....cwwwc.c.', '.....ccwwc..', '.......cc...'] },
  i_fist: { rows: ['..g......g..', '...g....g...', '....g..g....', '.....gg.....', '....yyyy....', '..yyyrryyy..', '.yyrrrrrryy.', '.yrrwrrrrRy.', '.yrwrrrrrRy.', '.yyrrrrRRyy.', '..yyyRRyyy..', '....yyyy....'] },
  i_hourglass: { rows: ['.YYYYYYYYYY.', '..lyyyyyyl..', '..lyyyyyyl..', '...lyyyyl...', '....lyyl....', '.....ly.....', '....l.yl....', '...l..y.l...', '..l..yy..l..', '..lyyyyyyl..', '.YYYYYYYYYY.', '............'] },
  i_prism: { rows: ['.....vv.....', '....vwvp....', '...vwvvpp...', '..vwvvvppp..', '.vwvvvvpppP.', '.vvvvvvpppP.', '..vvvvvppP..', '...vvvvpP...', '....vvpP....', '.....vP.....', '............', '............'] },
  i_feather: { rows: ['.........ee.', '.......eeee.', '.....eewee..', '....eewwee..', '...eewwee...', '..eewwee....', '..ewweee....', '.eewee......', '.ewee.......', '.we.........', 'w...........', '............'] },
  i_candle: { rows: ['......o.....', '.....oy.....', '.....oyo....', '.....yyo....', '......k.....', '....wwww....', '....wllw....', '....wwww....', '....wwlw....', '....wwww....', '..YYYYYYYY..', '...YYYYYY...'] },
  i_mirror: { rows: ['....YYYY....', '..YYccccYY..', '..YcwwcccY..', '.YcwwcccCcY.', '.YcwcccCccY.', '.YcccccccCY.', '..YcccCccY..', '..YYccccYY..', '....YYYY....', '.....YY.....', '.....YY.....', '.....YY.....'] },
  i_heart: { rows: ['..rr...rr...', '.rwwr.rrrr..', 'rwwrrrrrrrr.', 'rwrrrrrrrrr.', 'rrrrrrrrrrR.', 'rrrrrrrrrrR.', '.rrrrrrrrR..', '..rrrrrrR...', '...rrrrR....', '....rrR.....', '.....R......', '............'] },
  i_chalice: { rows: ['..YYYYYYYY..', '..yrrrrrrY..', '..yyrrrryY..', '..ywyyyyyY..', '...ywyyyY...', '....yyyY....', '.....yY.....', '.....yY.....', '.....yY.....', '....yyyY....', '...yyyyyY...', '............'] },
  i_plate: { rows: ['.gg......gg.', 'glllg..glllg', 'gllllggllllg', '.gllllllllg.', '..lwlllllg..', '..lwllyllg..', '..llyyyylg..', '..lllyyllg..', '...lllllg...', '...gllllg...', '....gggg....', '............'] },
  i_lantern: { rows: ['.....gg.....', '....g..g....', '....gggg....', '...gggggg...', '...gcwwcg...', '...cwwwwc...', '...cwwwwc...', '...gcwwcg...', '...gccccg...', '...gggggg...', '....gggg....', '............'] },
  i_ray: { rows: ['..........yy', '.........ywy', '........ywy.', '.......ywy..', '......ywy...', '.y...ywy....', '..y.ywy.....', '...ywwy.....', '.yywwwwyy...', '...ywwy.....', '..y.yy.y....', '.y..yy..y...'] },
  i_trail: { rows: ['............', '...eee......', '..eeeee.ee..', '.eeEeeeeeee.', '.eeeeeEeeee.', '..eekkekkee.', '..eekkekkee.', '...eeeeeee..', '....ekeke...', '..e.eeeee...', '.eEe..e..ee.', '..e.....eEe.'] },
  i_eye: { rows: ['............', '............', '...YYYYYY...', '..YwwwwwwY..', '.YwwyooywwY.', 'YwwyokkoywwY', 'YwwyokkoywwY', '.YwwyooywwY.', '..YwwwwwwY..', '...YYYYYY...', '............', '............'] },
  i_purse: { rows: ['....n..n....', '...nn.nnn...', '....nnnn....', '....yyyy....', '...nnnnnn...', '..nnnnnnnn..', '.nnnnyynnnn.', '.nnnywYynnn.', '.nnnyyYynnN.', '.nnnnyynnnN.', '..nnnnnnNN..', '...NNNNNN...'] },
  relic: { half: 1, rows: ['....yy', '...yYY', '..yYpp', '.yYpvv', 'yYpvww', 'yYpvww', '.yYpvv', '..yYpp', '...yYY', '....yy'] },
  r_thorns: { half: 1, rows: ['.....e', '...eee', '.e.eEE', '..eE..', 'eeE...', '.eE...', '.eE...', 'eeE...', '..eE..', '.e.eEE', '...eee', '.....e'] },
  r_vamp: { half: 1, rows: ['YYYYYY', 'YrrrrR', 'YrrrRr', '.Yrrrr', '.YYrrr', '..YYYY', '....YY', '.....Y', '.....r', '....YY', '..YYYY', '......'] },
  r_storm: { half: 1, rows: ['...ccc', '..cCCB', '.cCBBy', 'cCBByy', 'cBByyy', 'cBByyB', 'cBBByy', 'cBBBBy', '.cBBBy', '..cCBB', '...ccc', '......'] },
  r_shadow: { half: 1, rows: ['....DD', '...DPP', '..DPkk', '..DPkv', '..DPkk', '.DPPPP', '.DPpPP', 'DPPpPP', 'DPpPPP', 'DPpPPp', 'DP.PPp', 'P..P.P'] },
  r_swift: { rows: ['............', '...nnnn.....', '...nNNn.....', 'w..nnnn.....', 'ww.nnnn.....', 'www.nnn.....', '.wwwnnnn....', '..wwnnnnnnn.', '....nnnnnnnn', '....YYYYYYYY', '....YY...YYY', '............'] },
  r_shell: { half: 1, rows: ['.bbbbb', '.bcccc', '.bcwcc', '.bcwcy', '.bcccy', '.bcccy', '.bccyy', '..bccy', '..bccc', '...bcc', '....bb', '......'] },
  r_powder: { half: 1, rows: ['.....o', '....oy', '.nnnnn', 'nNnnnn', 'dddddd', 'nNnnrr', 'nNnrrr', 'nNnnrr', 'dddddd', 'nNnnnn', '.nnnnn', '......'] },
  r_core: { half: 1, rows: ['.....w', '....wc', '...wcc', '..wccC', '.wccCC', '.cccCC', '.ccCCB', '..cCCB', '...CCB', '....CB', '.....B', '......'] },
  r_glass: { half: 1, rows: ['......', '..cc..', '.cwwc.', 'cwccwc', 'cwcccc', 'cccccC', 'ccccCC', '.ccccC', '..cccC', '...ccC', '....cC', '.....C'] },
  r_lode: { half: 1, rows: ['....vv', '..vvpp', '.vppPP', '.vpP..', 'vpP...', 'vpP...', 'vpP...', 'vpP...', 'rrr...', 'rrr...', 'lll...', 'lll...'] },
  r_sand: { half: 1, rows: ['YYYYYY', '.YYYYY', '.wyyyy', '.wwyyy', '..wwyy', '....wy', '....wy', '..ww.y', '.ww..y', '.w.yyy', '.YYYYY', 'YYYYYY'] },
  r_dice: { rows: ['............', '..wwwwwwwww.', '.wwwwwwwwwwl', '.wkkwwwwkkwl', '.wkkwwwwkkwl', '.wwwwwwwwwwl', '.wwwwrrwwwwl', '.wwwwrrwwwwl', '.wkkwwwwkkwl', '.wkkwwwwkkwl', '.wwwwwwwwwll', '..lllllllll.'] },
  i_gold: { rows: ['............', '....yyyy....', '...ywwyyY...', '..ywyyyyyY..', '..ywyYYyyY..', '..yyyYyyyY..', '..yyyYyyyY..', '..yyYYYyyY..', '...yyyyyY...', '....YYYY....', '............', '............'] },
};
ART.i_heal = ART.i_heart;

const hexRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const TINTS = {
  ice: [[116, 207, 79], [130, 214, 240], [58, 122, 55], [60, 120, 180], [167, 100, 216], [120, 200, 240], [94, 52, 136], [50, 90, 160]],
  fire: [[167, 100, 216], [242, 120, 40], [94, 52, 136], [150, 40, 30], [138, 230, 242], [255, 216, 94], [74, 167, 196], [220, 90, 30]],
  void: [[222, 74, 60], [70, 60, 150], [142, 38, 56], [40, 30, 96], [242, 146, 46], [80, 220, 210], [255, 216, 94], [190, 255, 240], [147, 96, 58], [84, 62, 150], [87, 55, 34], [44, 30, 90], [167, 100, 216], [70, 190, 190], [94, 52, 136], [36, 90, 120], [184, 85, 31], [40, 130, 140]],
  ally: [[235, 226, 198], [150, 232, 150], [179, 166, 136], [70, 150, 90], [222, 74, 60], [255, 255, 255]],
};

function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; }

// Returns { c, w, h } with a 1px outline, or a scaled / tinted variant.
function bake(name, o = {}) {
  const a = ART[name], rows = a.half ? a.rows.map(r => r + [...r].reverse().join('')) : a.rows;
  const W = Math.max(...rows.map(r => r.length)), H = rows.length, w = W + 2, h = H + 2;
  const c = mkCanvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), D = im.data;
  const at = (x, y) => (rows[y] && rows[y][x] && rows[y][x] !== '.' ? rows[y][x] : null);
  const tint = o.tint && TINTS[o.tint];
  for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++) {
    const i = ((y + 1) * w + x + 1) * 4, ch = at(x, y);
    if (ch) {
      let [r, gg, b] = hexRgb(PAL[ch] || '#ff00ff');
      if (tint) for (let k = 0; k < tint.length; k += 2) { const q = tint[k]; if (q[0] === r && q[1] === gg && q[2] === b) { [r, gg, b] = tint[k + 1]; break; } }
      let f = 1;
      if (!o.flat) { if (!at(x, y - 1)) f = 1.12; else if (!at(x, y + 1) || !at(x + 1, y)) f = 0.84; }
      if (o.white) { r = gg = b = 255; f = 1; }
      if (o.frozen) { r = r * 0.35 + 90; gg = gg * 0.4 + 140; b = b * 0.3 + 178; }
      D[i] = Math.min(255, r * f); D[i + 1] = Math.min(255, gg * f); D[i + 2] = Math.min(255, b * f); D[i + 3] = 255;
    } else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) {
      const q = hexRgb(o.outline || '#140e1a'); D[i] = q[0]; D[i + 1] = q[1]; D[i + 2] = q[2]; D[i + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  let out = c;
  if (o.epx) out = epx(c);
  if (o.scale && o.scale !== 1) {
    out = mkCanvas(w * o.scale, h * o.scale); const q = out.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, out.width, out.height);
  }
  if (o.flip) { const f = mkCanvas(out.width, out.height), q = f.getContext('2d'); q.translate(out.width, 0); q.scale(-1, 1); q.drawImage(out, 0, 0); out = f; }
  return out;
}
// Rows for a stone pillar are generated: capital, shaft, base.
ART.pillar = { half: 1, rows: ['.gggggggg', 'glllllllll'.slice(0, 9), 'gllllllll', 'ggggggggg', '.dddddddd', '..gllglll', ...Array.from({ length: 13 }, (_, i) => i % 5 === 4 ? '..dggdggg' : '..gllglll'), '..gllglll', '.dddddddd', 'ggggggggg', 'gllllllll', 'ddddddddd'] };
ART.pillar1 = { half: 0, rows: ['....g.............', '...glg......g.....', '..glllg..g.glg....', '..gllggglggllgg...', '..gllglllglllglg..', '..gllglllglllglg..', '..dggdgggdgggdgg..', '..gllglllglllglg..', '..gllglllglllglg..', '..gllglllglllglg..', '.dddddddddddddddd.', 'gggggggggggggggggg', 'gllllllllllllllllg', 'dddddddddddddddddd'] };

// Scale2x keeps the pixel look but rounds the edges, so big bosses stay crisp.
function epx(src) {
  const w = src.width, h = src.height, S = new Uint32Array(src.getContext('2d').getImageData(0, 0, w, h).data.buffer);
  const out = mkCanvas(w * 2, h * 2), g = out.getContext('2d'), im = g.createImageData(w * 2, h * 2), D = new Uint32Array(im.data.buffer);
  const px = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : S[y * w + x]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = px(x, y), a = px(x, y - 1), b = px(x + 1, y), c = px(x - 1, y), d = px(x, y + 1), i = y * 2 * w * 2 + x * 2;
    D[i] = c === a && c !== d && a !== b ? a : p; D[i + 1] = a === b && a !== c && b !== d ? b : p;
    D[i + w * 2] = d === c && d !== b && c !== a ? c : p; D[i + w * 2 + 1] = b === d && b !== a && d !== c ? d : p;
  }
  g.putImageData(im, 0, 0); return out;
}
const SPR = new Map();
function spr(name, o) {
  const k = o ? name + (o.flip ? 'F' : '') + (o.white ? 'W' : '') + (o.frozen ? 'Z' : '') + (o.scale || '') + (o.epx ? 'E' : '') + (o.tint || '') + (o.outline || '') : name;
  let s = SPR.get(k); if (!s) { s = bake(name, o || {}); SPR.set(k, s); } return s;
}
// Icons as data URLs for the DOM interface.
const ICONS = new Map();
function iconUrl(name, scale = 4, o = {}) {
  const k = name + scale + JSON.stringify(o); let u = ICONS.get(k);
  if (!u) { u = bake(name, Object.assign({ scale }, o)).toDataURL(); ICONS.set(k, u); } return u;
}
