/**
 * かけらの中に見える世界。好きなゲーム BEST 10（content/profile/interests.ts）と、PlayStation・Steam それぞれで
 * 遊んだ時間の長い 30 本（generated/play-history.json）を合わせ、重なりを除いた物。場面の絵がない Just Dance 2021 は入れない。
 * 絵は、各ゲームの公式ページにある場面の画像で、scripts/make-cover-worlds.py が切り取りと色をそろえて、
 * assets/worlds/ に作る（元の場所は scripts/cover-worlds.json）。そこにない世界は、このサイトのために作ったページの景色を写した絵で、
 * scripts/shoot-scenes.mjs が作る。
 *
 * MARKED は、動く標志のあるゲーム。名前は標志の版（lib/ident/catalog.js の key）と同じにする
 */
const MARKED = [
  'strand', 'cyber', 'portal', 'ring', 'sky', 'outer', 'well', 'kratos',
  'pair', 'rescue', 'last', 'rift', 'rebirth',
  'ghost', 'astro', 'persona', 'nier', 'zelda', 'xvi', 'dive', 'arc', 'scarlet', 'ryza',
  'walk', 'gta6', 'rdr2', 'wilds', 'siege', 'sifu', 'ori', 'doctor', 'dmc', 'arcane',
  'control', 'fallout', 'miside', 'mgs', 'splat', 'hifi', 'mario', 'kirby', 'forest', 'pt',
];
/**
 * 標志のないゲーム。FINAL FANTASY XV のあと、上の段が PlayStation、下の段が Steam で、それぞれ遊んだ時間の長い順。
 * 標志ができて流れるようになったら（lib/ident/editions.js）、MARKED へ移す。流れない標志を MARKED に置くと、その世界は一度も出ない
 */
const PLAYED = [
  'xv',

  'crimson', 'hfw', 'tsushima', 'ff7r', 'ragnarok', 'onimusha', 'last2',
  'sop', 'strand2', 'wolong', 'wukong', 'pbz',
  'hogwarts', 'hzd', 'ratchet', 'sakuna',

  'hbr', 'nightreign', 'wildlands', 'hunt', 'satisfactory', 'obelisk',
  'gta5', 'astroneer', 'ror2', 'forza4', 'knights', 'arise',
  'finals', 'mhw', 'greenhell', 'anno', 'nms', 'farmer', 'origins',
  'ds3', 'pubg', 'split',
];
export const WORLDS = [...MARKED, ...PLAYED];
/** ここまでの番号の世界は、標志が変わったときに、標志と一緒に出す */
export const MARKS = MARKED.length;

const FILES = import.meta.glob<string>('../../../assets/worlds/*.webp', { eager: true, query: '?url', import: 'default' });
export const artOf = (name: string) => FILES[`../../../assets/worlds/${name}.webp`];
/** WebGL2 が使えない端末でだけ見せる、宇宙の絵。ふだんは space.ts がその場で描く */
export const SPACE = artOf('space');
