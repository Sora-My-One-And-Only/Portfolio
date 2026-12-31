/** 兔のかぶっている箱の寸法（m）。上から SLOT の所に、手を入れる穴 */
export const CARTON = { w: 0.66, d: 0.60, h: 0.50, thick: 0.007 } as const;
export const SLOT = { y: 0.292, half: 0.066, r: 0.0285 } as const;
export const C = {
  kraft: '#c39258', red: '#c8261c', dark: '#0a0d10', night: '#0d141b', sand: '#7d7360', orange: '#c4521f', olive: '#5b5a3c', steel: '#8a9298', fur: '#e9e2d6', hide: '#4a2f1d', black: '#131313', bone: '#e6ddc8', white: '#f3f0ea',
} as const;
/** 基地のある谷底の高さと、真ん中・探照灯の立つ右の尾根 */
export const FLOOR = -22, POST = [14, FLOOR, -128] as const, TOWER = [37, 1.5, -96] as const;
/** 基地の灯り：場所（m）・色・強さ */
export const LIT: [x: number, y: number, z: number, hex: string, power: number][] = [[-4, FLOOR + 9, -114, '#d6e8ff', 60], [27, FLOOR + 9, -112, '#ffe0b0', 52], [40, FLOOR + 9, -140, '#d6e8ff', 44], [-22, FLOOR + 9, -140, '#ffd59a', 44], [8, FLOOR + 1.2, -116, '#ff8a3c', 26], [-14, FLOOR + 1.6, -119, '#ffb765', 15], [37, 9.6, -97, '#dfeaff', 9]];
/** 映す布：真ん中と、光の当たる大きさ（m）。絵は 1920×620 の比のまま、それより小さく映す */
export const SCREEN = { x: 0, y: 1.36, z: -1.25, w: 4.02, h: 1.40, art: 3.90 } as const;
/** 作品ごとの、貨物の箱の色 */
export const PAINTS = ['#b1481c', '#2f5663', '#6d6a2c', '#8e2f22', '#3c5a45'];
