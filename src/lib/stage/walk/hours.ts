import { Color, Vector3 } from 'three';
import { clamp, mix } from '../maths';

interface Hour { sun: [number, number, number]; light: string; power: number; top: string; low: string; glow: string; lit: string; shade: string; sky: string; floor: string; fill: number; fog: string; thick: number; cover: number }
/** 朝の海辺から、日が沈む浜まで。歩いた分だけ、日が動く */
const HOURS: Hour[] = [
  { sun: [0.78, 0.72, 0.62], light: '#fff1d8', power: 3.3, top: '#3a86cf', low: '#bcdbf0', glow: '#fff7e0', lit: '#ffffff', shade: '#b9d3e2', sky: '#a9d3ee', floor: '#c9b08a', fill: 1.35, fog: '#b4d3e8', thick: 0.0038, cover: 0.53 },
  { sun: [0.42, 0.95, 0.60], light: '#fff3dc', power: 3.4, top: '#3a86d6', low: '#c6e0f4', glow: '#fff9ea', lit: '#ffffff', shade: '#bcd5e6', sky: '#a9d3f2', floor: '#cfae78', fill: 1.35, fog: '#bedaec', thick: 0.0040, cover: 0.56 },
  { sun: [-0.52, 0.78, 0.66], light: '#ffefd0', power: 3.4, top: '#4791d6', low: '#d0e4f0', glow: '#fff6dd', lit: '#ffffff', shade: '#c3d6e2', sky: '#b0d5ee', floor: '#d1ad74', fill: 1.3, fog: '#c9deea', thick: 0.0042, cover: 0.52 },
  { sun: [-0.56, 0.52, 0.64], light: '#ffe4b8', power: 3.5, top: '#6fb0d2', low: '#f6e6c0', glow: '#ffeec2', lit: '#fffaf0', shade: '#d6cdbd', sky: '#b9d2da', floor: '#d4ad74', fill: 1.5, fog: '#eadfbf', thick: 0.0050, cover: 0.56 },
  { sun: [-0.92, 0.24, 0.30], light: '#ffb87c', power: 3.2, top: '#7d8fc0', low: '#fbc79a', glow: '#ffd79a', lit: '#ffe2c4', shade: '#c08d9c', sky: '#c3bddd', floor: '#c58f6e', fill: 1.75, fog: '#eab79c', thick: 0.0044, cover: 0.53 },
  { sun: [-0.9945, 0.092, 0.075], light: '#ff9a58', power: 2.9, top: '#dd8a80', low: '#ffcf86', glow: '#fff2b8', lit: '#ffc9a0', shade: '#c26a68', sky: '#f0b6a6', floor: '#c07e5e', fill: 2.1, fog: '#f3a678', thick: 0.0042, cover: 0.52 },
];
const COLORS = ['light', 'top', 'low', 'glow', 'lit', 'shade', 'sky', 'floor', 'fog'] as const, table = HOURS.map(one => Object.fromEntries(COLORS.map(key => [key, new Color(one[key])])) as Record<typeof COLORS[number], Color>), suns = HOURS.map(one => new Vector3(...one.sun).normalize());

/** いまの光。毎コマ、同じ入れ物を書き換える */
export const now = { ...Object.fromEntries(COLORS.map(key => [key, new Color()])) as Record<typeof COLORS[number], Color>, sun: new Vector3(), power: 1, fill: 1, thick: 0.003, cover: 0.5 };
export function hour(p: number) {
  const i = Math.min(HOURS.length - 2, Math.max(0, Math.floor(p))), k = clamp(p - i), [a, b] = [HOURS[i], HOURS[i + 1]];
  for (const key of COLORS) now[key].lerpColors(table[i][key], table[i + 1][key], k);
  now.sun.lerpVectors(suns[i], suns[i + 1], k).normalize(); now.power = mix(a.power, b.power, k); now.fill = mix(a.fill, b.fill, k); now.thick = mix(a.thick, b.thick, k); now.cover = mix(a.cover, b.cover, k);
  return now;
}
