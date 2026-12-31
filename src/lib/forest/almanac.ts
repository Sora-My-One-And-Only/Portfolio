import { clamp, mix } from '../stage/maths';

/**
 * 島の暦：時刻ごとの空と光、季節ごとの色。3D の場面（lib/stage/forest/days）と、海を渡って来る絵（lib/passage/forest）と、
 * 景色が届くまでの仮の色（ForestSite）が、同じ表を見る。入口でも読みこむので、three.js を使わない
 */
type Way = [number, number, number];
export type RGB = [number, number, number];
/** 1 日の光。sky は上・まんなか・地平線の色（画面に見える色）、sun は日の色・強さ・来る向き、dome は空と地面の照り返し・強さ、haze は地平線のかすみ、lamp は灯りのともり具合 */
export interface Hour { at: number; sky: [string, string, string]; sun: [string, number, Way]; dome: [string, string, number]; haze: string; stars: number; lamp: number; sea: [string, string] }
const DAY: Way = [0.46, 1.0, 0.62], DAWN: Way = [1.0, 0.62, 0.34], EVE: Way = [-1.0, 0.58, 0.30], MOON: Way = [-0.55, 1.0, 0.42];
export const HOURS: Hour[] = [
  { at: 0, sky: ['#0d1748', '#1b2a72', '#3a5096'], sun: ['#a9bcff', 1.03, MOON], dome: ['#5f74cc', '#2c3a6c', 0.92], haze: '#31458c', stars: 1, lamp: 1, sea: ['#2c5a9c', '#152a6c'] },
  { at: 4.4, sky: ['#1a2561', '#38498f', '#8587b8'], sun: ['#a9bcff', 0.68, MOON], dome: ['#7180c8', '#3a4270', 0.92], haze: '#7078ae', stars: 0.6, lamp: 1, sea: ['#4a6cab', '#22347a'] },
  { at: 5.0, sky: ['#3b559f', '#a08fbc', '#f5bd9c'], sun: ['#ffb48c', 0.00, MOON], dome: ['#a9a2cc', '#5d5a70', 1.00], haze: '#e6b4a2', stars: 0.12, lamp: 0.8, sea: ['#8d9cc4', '#435a9c'] },
  { at: 5.02, sky: ['#3b559f', '#a08fbc', '#f5bd9c'], sun: ['#ffb48c', 0.00, DAWN], dome: ['#a9a2cc', '#5d5a70', 1.00], haze: '#e6b4a2', stars: 0.12, lamp: 0.8, sea: ['#8d9cc4', '#435a9c'] },
  { at: 6.2, sky: ['#6aa3df', '#f7cdb2', '#ffe3a8'], sun: ['#ffc189', 2.28, DAWN], dome: ['#cbd0e6', '#8f8a62', 0.92], haze: '#ffdcae', stars: 0, lamp: 0.25, sea: ['#8fd0d0', '#4f86c0'] },
  { at: 8, sky: ['#57b2f0', '#a9e0fa', '#effaf0'], sun: ['#ffe9c0', 2.66, [0.80, 1.0, 0.50]], dome: ['#c4e4fc', '#93a764', 0.96], haze: '#dff3f4', stars: 0, lamp: 0, sea: ['#74dccb', '#2f9bd2'] },
  { at: 12, sky: ['#2f9ff0', '#7bcdfa', '#dff6ff'], sun: ['#fff2d8', 2.81, DAY], dome: ['#bfe2ff', '#8ba85c', 1.00], haze: '#d2effc', stars: 0, lamp: 0, sea: ['#6be0d2', '#2592d6'] },
  { at: 15, sky: ['#3aa4ee', '#8fd3f8', '#eef8ea'], sun: ['#fff0cf', 2.81, [0.05, 1.0, 0.66]], dome: ['#c2e3fb', '#93a85c', 0.98], haze: '#e0f2ee', stars: 0, lamp: 0, sea: ['#74dfca', '#2c95d2'] },
  { at: 16.6, sky: ['#66aee2', '#f4dfb4', '#ffdf9a'], sun: ['#ffd596', 2.74, [-0.72, 0.86, 0.46]], dome: ['#dcdcd8', '#a49a58', 0.90], haze: '#ffe6b2', stars: 0, lamp: 0.05, sea: ['#9ed6b4', '#3f8fc2'] },
  { at: 17.7, sky: ['#7a86c8', '#ffab86', '#ffd085'], sun: ['#ffa463', 2.43, EVE], dome: ['#dcb8c8', '#8d6c56', 0.84], haze: '#ffc191', stars: 0, lamp: 0.45, sea: ['#e8b48e', '#5b78b4'] },
  { at: 18.6, sky: ['#44468f', '#b0719c', '#f7a184'], sun: ['#ff8a6c', 0.00, EVE], dome: ['#9a86c4', '#574766', 0.92], haze: '#dd9490', stars: 0.2, lamp: 0.9, sea: ['#a77da6', '#464f92'] },
  { at: 18.62, sky: ['#44468f', '#b0719c', '#f7a184'], sun: ['#a9bcff', 0.00, MOON], dome: ['#9a86c4', '#574766', 0.92], haze: '#dd9490', stars: 0.2, lamp: 0.9, sea: ['#a77da6', '#464f92'] },
  { at: 19.6, sky: ['#17205c', '#333c85', '#6e6aa8'], sun: ['#a9bcff', 0.76, MOON], dome: ['#6a78c8', '#343e6e', 0.94], haze: '#5a5c9c', stars: 0.8, lamp: 1, sea: ['#3f629f', '#1d2f72'] },
  { at: 24, sky: ['#0d1748', '#1b2a72', '#3a5096'], sun: ['#a9bcff', 1.03, MOON], dome: ['#5f74cc', '#2c3a6c', 0.92], haze: '#31458c', stars: 1, lamp: 1, sea: ['#2c5a9c', '#152a6c'] },
];
/** 1 年の色。turf は芝（地の色・模様の色）、leaf と also は、2 種類の木の葉（陰・日なた）、snow は積もり具合、drift は宙を舞うもの（0 なし・1 花びら・2 蛍・3 落ち葉・4 雪） */
export interface Season { at: number; turf: [string, string]; leaf: [string, string]; also: [string, string]; snow: number; drift: number }
const WINTER = { turf: ['#7fa06a', '#8bac74'], leaf: ['#4c7f56', '#6fa268'], also: ['#5b7a4c', '#84a05e'], snow: 1, drift: 4 } as const, SPRING = { turf: ['#7cc452', '#8bd060'], leaf: ['#3f9a4a', '#92d256'], also: ['#4aa04c', '#a5d85c'], snow: 0, drift: 1 } as const;
export const YEAR = [
  { at: 0, ...WINTER }, { at: 53, ...WINTER }, { at: 58, ...SPRING, turf: ['#8fb35a', '#9cbf66'], leaf: ['#5a944c', '#9cc25e'], drift: 0 }, { at: 82, ...SPRING, drift: 0 },
  { at: 89, ...SPRING, leaf: ['#e58fae', '#ffd6e2'], also: ['#efa3bc', '#fff0f4'] }, { at: 100, ...SPRING, leaf: ['#e58fae', '#ffd6e2'], also: ['#efa3bc', '#fff0f4'] }, { at: 104, ...SPRING }, { at: 140, ...SPRING },
  { at: 165, turf: ['#5fb255', '#6fc062'], leaf: ['#1f7f4a', '#66b84a'], also: ['#2c8a46', '#7cc450'], snow: 0, drift: 2 }, { at: 235, turf: ['#61ae50', '#70bc5c'], leaf: ['#23803f', '#6ab648'], also: ['#30883e', '#80bf4c'], snow: 0, drift: 2 },
  { at: 268, turf: ['#8ab04c', '#98bc58'], leaf: ['#5d8f3a', '#b4bf4a'], also: ['#7c8a30', '#d8b440'], snow: 0, drift: 0 }, { at: 300, turf: ['#a5a24c', '#b2ae58'], leaf: ['#b05a22', '#f0a23a'], also: ['#a33a20', '#ec7a34'], snow: 0, drift: 3 },
  { at: 326, turf: ['#aa9850', '#b6a45c'], leaf: ['#b8451f', '#f58a32'], also: ['#9c2a20', '#e85a34'], snow: 0, drift: 3 }, { at: 337, turf: ['#a09a62', '#aca66c'], leaf: ['#7f6a34', '#b8924a'], also: ['#7a4a2c', '#b0703c'], snow: 0, drift: 0 }, { at: 344, ...WINTER }, { at: 366, ...WINTER },
] as unknown as Season[];
/** at の前後の 2 つと、その間のどこか（0〜1） */
export const pair = <T extends { at: number }>(all: T[], at: number) => { let i = 0; while (i < all.length - 2 && all[i + 1].at <= at) i++; const [a, b] = [all[i], all[i + 1]]; return [a, b, clamp((at - a.at) / (b.at - a.at))] as const; };
/** 色を、光の量（0〜1）で読む・間の色・CSS の色にする */
export const read = (hex: string) => [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v < 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }) as RGB;
export const blend = (a: RGB, b: RGB, t: number) => a.map((v, i) => mix(v, b[i], t)) as RGB;
const css = (c: RGB) => `rgb(${c.map(v => Math.round(clamp(v < 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) * 255)).join(', ')})`;
/** 画面に見えてほしい色を、仕上げの曲線（lib/stage/glow）を通す前の、光の量に直す */
export const screened = (c: RGB) => c.map(v => { const y = Math.min(0.985, v), a = 2.51 - 2.43 * y, b = 0.03 - 0.59 * y, q = -0.14 * y; return (-b + Math.sqrt(b * b - 4 * a * q)) / (2 * a); }) as RGB;
/** 景色が届くまでの、仮の空と芝（CSS の色）：空の上・まんなか・地平線、芝の奥・手前 */
export function dusk(hour: number, day: number) {
  const [a, b, t] = pair(HOURS, hour), [c, , k] = pair(YEAR, day), between = (one: string, two: string) => blend(read(one), read(two), t), light = blend(blend([1, 1, 1], between(a.sun[0], b.sun[0]), 0.5), between(a.dome[0], b.dome[0]), 0.6 * mix(a.stars, b.stars, t)), white = c.snow > 0.5 && k < 1;
  return [...a.sky.map((one, i) => between(one, b.sky[i])), ...c.turf.map((one, i) => read(white ? ['#e4ecf4', '#f2f5f8'][i] : one).map((v, n) => v * light[n]) as RGB)].map(css);
}
/** 時刻の光を、光の量で（入るときの絵に使う）。sun と dome は、強さを掛けた色、way は、日の来る向き（横・上・手前） */
export function lightOf(hour: number) {
  const [a, b, t] = pair(HOURS, hour), seen = (of: (h: Hour) => string) => blend(screened(read(of(a))), screened(read(of(b))), t), lit = (of: (h: Hour) => [string, number]) => blend(read(of(a)[0]), read(of(b)[0]), t).map(v => v * mix(of(a)[1], of(b)[1], t)) as RGB, unit = (v: Way) => v.map(one => one / Math.hypot(...v)) as Way;
  return { high: seen(h => h.sky[0]), mid: seen(h => h.sky[1]), low: seen(h => h.sky[2]), haze: seen(h => h.haze), shoal: seen(h => h.sea[0]), deep: seen(h => h.sea[1]), sun: lit(h => [h.sun[0], h.sun[1]]), dome: lit(h => [h.dome[0], h.dome[2]]), way: unit(blend(unit(a.sun[2]), unit(b.sun[2]), t)), stars: mix(a.stars, b.stars, t) };
}
