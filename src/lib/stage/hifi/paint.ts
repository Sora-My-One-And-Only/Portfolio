type Rgb = [number, number, number];
/** 0〜1 の色。この世界は光の計算をしないので、画面の色のまま扱う */
export const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;
/** 色 1 つにつき、日なたと陰。陰は、ただ暗くするのではなく、色あいをずらす（黄は橙へ、赤は赤紫へ。2 色刷りの漫画のように） */
const PAIRS = {
  ink: ['#251a45', '#170d2c'], black: ['#30264d', '#170d2c'], navy: ['#35327a', '#1e1748'], grape: ['#6a43b5', '#3b1f78'], dusk: ['#3d2673', '#24134a'],
  cream: ['#fdf2dc', '#d3b7d4'], white: ['#ffffff', '#cdd2f3'], steel: ['#b9c4e6', '#6f6fb0'], lead: ['#7d84b8', '#474280'],
  yellow: ['#ffd029', '#ff951f'], orange: ['#ff9326', '#df3b2c'], red: ['#f42b3d', '#a3164f'], wine: ['#b81c4b', '#6c0f45'], pink: ['#ff6a9d', '#c12370'], cyan: ['#42d6f0', '#1d86d8'], blue: ['#2f7cec', '#2c319f'], green: ['#86e35a', '#1f9c62'], brass: ['#f8bd48', '#bd5a2c'],
  /** 青い街：1 色だけの濃淡 */ air: ['#d3f4fc', '#9fe2f5'], foam: ['#a9e7f7', '#63cbea'], wave: ['#6dd0ee', '#2fa3da'], deep: ['#3aa9de', '#1b78bd'], abyss: ['#1f82c6', '#125493'],
} as const;
export type Hue = keyof typeof PAIRS;
export const PAINT = Object.fromEntries(Object.entries(PAIRS).map(([name, [lit, dark]]) => [name, [rgb(lit), rgb(dark)]])) as Record<Hue, [Rgb, Rgb]>;
export const INK = rgb('#1a0f33');
