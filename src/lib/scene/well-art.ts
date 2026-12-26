/**
 * ANIMAL WELL の彩蛋の、ドット絵。1 文字が 1 ドットで、色は INKS から取る（ない文字は透明）。
 * うさぎは、耳・頭・体・腕を別々に描いて、1 ドットずつずらして動かす
 */
export type Ink = readonly [number, number, number];

/** 青い明かりの下で光る色 */
export const INKS: Record<string, Ink> = {
  '#': [22, 12, 58],
  o: [206, 236, 255],
  s: [126, 138, 246],
  w: [255, 255, 255],
  i: [255, 124, 206],
  r: [255, 72, 108],
  y: [255, 236, 92],
  g: [116, 255, 142],
  c: [92, 240, 255],
  m: [255, 108, 214],
  a: [255, 172, 74],
  b: [188, 122, 70],
};

/* ---- うさぎ ---- */
export const EAR = ['.###.', '#ooo#', '#oio#', '#oio#', '#oio#', '#oio#', '#oio#', '#ooo#'] as const;
/** 途中で折れた耳 */
export const EAR_BENT = [
  '.###....',
  '#ooo##..',
  '#oioooo#',
  '#oio#oo#',
  '#oio#oo#',
  '#oio#.##',
  '#oio#...',
  '#ooo#...',
] as const;
export const HEAD = [
  '..############..',
  '.#oooooooooooo#.',
  '#oooooooooooooo#',
  '#oooooooooooooo#',
  '#oooooooooooooo#',
  '#oooooooooooooo#',
  '#soooooiiooooos#',
  '.#ssooooooooss#.',
  '..############..',
] as const;
/** ボタンの目。いつもはばつ印、まばたき、びっくりしたとき、うれしいとき（標志のうさぎと同じ、黒いボタンに黄色い糸） */
export const EYES = {
  cross: ['.###.', '#y#y#', '##y##', '#y#y#', '.###.'],
  shut: ['.....', '.....', '#####', '.....', '.....'],
  wide: ['.###.', '#yyy#', '#y#y#', '#yyy#', '.###.'],
  glad: ['.....', '.###.', '#...#', '.....', '.....'],
} as const;
export type Look = keyof typeof EYES;
export const BOW = ['#r#..#r#', '#rrwwrr#', '#r#..#r#'] as const;
export const BODY = [
  '..########..',
  '.#oooooooo#.',
  '#ooosssssoo#',
  '#oosooooooo#',
  '#oosooooooo#',
  '#ooosooooos#',
  '.#ooo##ooo#.',
  '.####..####.',
] as const;
/** 跳んでいるときの、のびた体 */
export const BODY_LEAP = [
  '##..########..##',
  '#o##oooooooo##o#',
  '.#oooossssoooo#.',
  '..##oooooooo##..',
  '..#ooo####ooo#..',
  '.#oo#......#oo#.',
  '.###........###.',
] as const;
export const ARM = ['...##.', '..#oo#', '.#oo#.', '#oo#..', '.##...'] as const;
/** 筆。p の所は、いま塗っている色になる */
export const BRUSH = ['.....pp', '....ppp', '...#pp.', '..#b#..', '.#b#...', '#b#....', '##.....'] as const;
export const BRUSH_DOWN = ['##.....', '#b#....', '.#b#...', '..#b#..', '...#pp.', '....ppp', '.....pp'] as const;

/* ---- うさぎが、押されるたびに描くもの ---- */
export const MOTIFS: readonly (readonly string[])[] = [
  // 訪問者のマウス。耳が付いている
  [
    '.cc...cc......',
    'c.mc.cm.c.....',
    'c.mc.cm.c.....',
    '.c.c.c.c......',
    '..c.y.c.......',
    '....yy........',
    '....y.y.......',
    '....y..y......',
    '....y...y.....',
    '....y....y....',
    '....y.....y...',
    '....y......y..',
    '....y...yyyyy.',
    '....y.y..y....',
    '....yy.y..y...',
    '....y..y..y...',
    '........yy....',
  ],
  // にんじん
  [
    '..........g..g',
    '.......g..g.g.',
    '........g.gg..',
    '.....aaa.ggggg',
    '....a...a.gg..',
    '...a.aa..a..g.',
    '...a.....a....',
    '..a...aa.a....',
    '..a.....a.....',
    '.a..aa..a.....',
    '.a.....a......',
    '.a....a.......',
    'a...aa........',
    'a.aa..........',
    'aa............',
  ],
  // 卵。ひびから、目がのぞいている
  [
    '....mmmmm....',
    '...m.....m...',
    '..m..c.c..m..',
    '.m....c....m.',
    '.m..c...c..m.',
    'm..c.c.c.c..m',
    'm...........m',
    'yy..yy..yy..y',
    'm.yy..yy..yym',
    'm...........m',
    'm..y.y.y.y..m',
    'm...y...y...m',
    '.m.y.y.y.y.m.',
    '..m.......m..',
    '...mmmmmmm...',
  ],
  // 耳の付いた、手紙
  [
    '...cc....cc...',
    '..c..c..c..c..',
    '..c.mc..cm.c..',
    '..c.mc..cm.c..',
    '.gggggggggggg.',
    '.gg........gg.',
    '.g.g......g.g.',
    '.g..g....g..g.',
    '.g...g..g...g.',
    '.g....gg....g.',
    '.g..........g.',
    '.g...m..m...g.',
    '.gggggggggggg.',
  ],
  // うさぎの顔
  [
    '...oo....oo...',
    '..o..o..o..o..',
    '..o.mo..om.o..',
    '..o.mo..om.o..',
    '..o..o..o..o..',
    '.oo..oooo..oo.',
    'o............o',
    'o..y.y..y.y..o',
    'o...y....y...o',
    'o..y.y..y.y..o',
    'o.....mm.....o',
    '.o..........o.',
    '..oooooooooo..',
    '...rr.rr.rr...',
    '...rrrrrrrr...',
    '...rr.rr.rr...',
  ],
];

/* ---- はじめから壁に描いてあるものの、部品 ---- */
/** 横向きに跳ねるうさぎ */
export const HOPPER = [
  '.......oo.......',
  '........ooo.....',
  '.........oooo...',
  '..oooo..ooooooo.',
  '.oooooooooooo.oo',
  'oooooooooooooooo',
  'o.ooooooooooooo.',
  '..oooooooooo....',
  '.oooo....oooo...',
  'ooo........oooo.',
] as const;
/** 正面を向いて立つ、線だけのうさぎ。小さい・中くらい・大きい */
export const GROWN = [
  ['.o..o.', '.o..o.', '.oooo.', 'o.yy.o', 'o....o', '.oooo.', '.o..o.', '.oooo.'],
  ['..oo..oo..', '..oo..oo..', '..oo..oo..', '..oo..oo..', '.oooooooo.', 'o........o', 'o..y..y..o', 'o...mm...o', '.o......o.', '..oooooo..', '.o......o.', '.o......o.', '.o..oo..o.', '..oo..oo..'],
  [
    '..ooo....ooo..', '..o.o....o.o..', '..omo....omo..', '..omo....omo..', '..omo....omo..', '..omo....omo..', '..o.oooooo.o..',
    '.o..........o.', 'o............o', 'o..y.y..y.y..o', 'o...y....y...o', 'o..y.y..y.y..o', 'o.....mm.....o', '.o..........o.',
    '..oooooooooo..', '...rr.rr.rr...', '..orrrrrrrro..', '.o.rr.rr.rr.o.', '.o..........o.', '.o..........o.', '.o...oooo...o.', '..ooo....ooo..',
  ],
] as const;
export const FLAG = ['gggg..', 'ggggg.', 'gggg..', 'g.....', 'g.....', 'g.....', 'g.....', 'g.....', 'g.....'] as const;
export const HEART = ['.mm.mm.', 'mmmmmmm', 'mmmmmmm', '.mmmmm.', '..mmm..', '...m...'] as const;
export const SWORD = ['......c', '.....cc', '....cc.', 'c..cc..', '.ccc...', '.cc....', 'c.c....'] as const;
export const STAR = ['...y...', '...y...', 'yyyyyyy', '.yyyyy.', '..yyy..', '.yy.yy.', '.y...y.'] as const;
export const CHEST = ['.aaaaa.', 'a.....a', 'aaaaaaa', 'a..y..a', 'a.....a', 'aaaaaaa'] as const;
export const RECEIVER = ['..rrrrrrrr..', '.rr......rr.', '.rr......rr.', 'rrrr....rrrr', 'rrrr....rrrr', 'rrrr....rrrr'] as const;
export const WINGED = ['c.....gggggggggg.....c', 'cc...cgg......ggc...cc', '.ccc.cg.gg..gg.gc.ccc.', '..cccccg..gg..gccccc..', '....cccg......gccc....', '......cggggggggc......'] as const;
export const PAW = ['.o.o.', '.o.o.', '.o.o.'] as const;
export const ARROW = ['....y....', '....y....', '....y....', '....y....', 'y...y...y', '.y..y..y.', '..y.y.y..', '...yyy...', '....y....'] as const;

/** 花火になって開く形。1 文字が、火の粉 1 つ */
export const BURSTS: readonly (readonly string[])[] = [
  [
    '...ooo......ooo...',
    '..o...o....o...o..',
    '..o.i.o....o.i.o..',
    '..o.i.o....o.i.o..',
    '..o.i.o....o.i.o..',
    '..o.i.o....o.i.o..',
    '..o...oooooo...o..',
    '.o..............o.',
    'o................o',
    'o..y.y......y.y..o',
    'o...y........y...o',
    'o..y.y......y.y..o',
    'o.......ii.......o',
    'o................o',
    '.o..............o.',
    '..oooooooooooooo..',
    '....rr..rr..rr....',
    '....rrrrrrrrrr....',
    '....rr..rr..rr....',
  ],
  [
    '...mm....mm...',
    '..mmmm..mmmm..',
    '..mmmm..mmmm..',
    '...mm....mm...',
    'mm..........mm',
    'mmm..cccc..mmm',
    'mmm.cccccc.mmm',
    '.m.cccccccc.m.',
    '...cccccccc...',
    '..cccccccccc..',
    '..cccccccccc..',
    '...ccc..ccc...',
  ],
  [
    '.....yyy.....',
    '...yy...yy...',
    '..y.......y..',
    '.y..g...g..y.',
    '.y.g.g.g.g.y.',
    'y.g...g...g.y',
    'y...........y',
    'y.m..m..m...y',
    'y..mm.mm.mm.y',
    'y...........y',
    '.y..g...g..y.',
    '.y.g.g.g.g.y.',
    '..y.......y..',
    '...yyyyyyy...',
  ],
];
