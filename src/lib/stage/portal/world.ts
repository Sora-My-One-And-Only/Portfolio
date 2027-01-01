import { SKIES } from '../skies';
import { staged, type Mood } from '../stage';
import type { Shot } from '../road';
import { ARMS } from './arms';
import { BUTTON } from './button';
import { lean } from './den';
import { FIELD } from './field';
import { FLIP } from './flip';
import { MOON } from './moon';
import { OVERGROWN } from './overgrown';
import { TERMINAL } from './terminal';

/** 部屋の中の明かり。空は見せない */
const inside = (color: string, light: number, exposure = 1): Omit<Mood, 'from' | 'shots' | 'room'> => ({
  air: { color, glow: color, sun: [0, 1, 0], dense: 0.004, fall: 30, most: 0.5 }, sky: SKIES.overcast, light, seen: 0, sway: 0.12, grade: { exposure, contrast: 0.08, corner: 0.22 },
});
/** 入ってきた穴から進み、章を読む所で止まり（rest）、次の穴へ抜ける */
const pass = (chapter: number, [x, y, z]: [number, number, number], to: [number, number, number], out: number, end = -12): Shot[] => [
  { chapter, at: [0, 1.8, 0], to: [0, 1.8, -8], fov: 50 },
  { chapter: chapter + 0.24, at: [x, y, z], to, fov: 50 },
  { chapter: chapter + 0.62, at: [x, y, z - 0.12], to, fov: 50 },
  { chapter: chapter + 0.85, at: [out, 1.8, end + 3.6], to: [out, 1.8, end - 2], fov: 50 },
  { chapter: chapter + 1, at: [out, 1.8, end + 0.02], to: [out, 1.8, end - 4], fov: 50 },
];

/** Portal 2 の世界：壁の穴から穴へ、部屋をくぐって進む */
export const PORTAL_CHAMBERS = staged({
  steady: true,
  sheetsWhen: '(min-width: 1024px) and (min-aspect-ratio: 7/5), (min-width: 1240px) and (min-aspect-ratio: 13/10)',
  shade: { radius: 0.7, power: 2.6 },
  bloom: { power: 0.6, edge: 1 },
  moods: [
    {
      from: 0, room: OVERGROWN,
      shots: [
        { chapter: 0, at: [-0.5, 1.72, -1.9], to: [-0.1, 2.5, -12], fov: 47 }, { chapter: 0.35, at: [-0.4, 1.72, -2.3], to: [0.1, 2.4, -12], fov: 48 },
        { chapter: 0.75, at: [2.0, 1.78, -7.8], to: [2.4, 1.8, -14], fov: 50 }, { chapter: 1, at: [2.4, 1.8, -11.98], to: [2.4, 1.8, -16], fov: 50 },
      ],
      air: { color: '#a9b9ae', glow: '#fff3d0', sun: [0.48, 0.83, 0.24], dense: 0.014, fall: 30, most: 0.6 },
      sky: SKIES.noon, light: 2.0, seen: 1, haze: 0.2,
      sun: { color: '#fff0d2', power: 9 },
      sway: 0.16, steer: lean,
      grade: { exposure: 1.12, contrast: 0.08, corner: 0.22 },
    },
    { from: 1, room: ARMS, ...inside('#dfe8ee', 0.85), shots: pass(1, [0.5, 1.8, -0.4], [0.5, 1.86, -8], 0) },
    { from: 2, room: FLIP, ...inside('#dfe8ee', 0.7), shots: pass(2, [0.2, 1.8, -0.15], [0.2, 1.9, -8], -1.2) },
    { from: 3, room: TERMINAL, ...inside('#140c05', 0.16, 1.1), shots: pass(3, [0, 1.9, -0.9], [0, 2.14, -8], 0, -13.2) },
    { from: 4, room: BUTTON, ...inside('#dfe8ee', 0.8), shots: pass(4, [0.4, 1.8, -0.4], [0.5, 1.75, -8], 1.2) },
    {
      from: 5, room: FIELD,
      shots: [{ chapter: 5, at: [0, 1.8, 0], to: [0, 2.0, -9], fov: 50 }, { chapter: 5.4, at: [0, 2.0, -0.7], to: [0, 2.15, -9], fov: 50 }],
      air: { color: '#bcd8ee', glow: '#fff0cc', sun: [-0.55, 0.62, 0.42], tight: 4, dense: 0.005, fall: 14, most: 0.9 },
      sky: SKIES.noon, light: 1.7, seen: 1.75, haze: 0.45,
      sun: { color: '#fff0d0', power: 10 },
      sway: 0.2,
      grade: { exposure: 1.05, colour: 1.06, contrast: 0.08, corner: 0.12 },
    },
    // 月。歩いて入ることはなく、野原に開いた戸（moonshot.ts）の向こうに見えるだけ。空気がないので、かすまず、影は黒い
    {
      from: 99, room: MOON, shots: [{ chapter: 99, at: [0, 1.8, 0], to: [0, 1.8, -8] }],
      air: { color: '#000', glow: '#000', sun: [-0.72, 0.52, 0.52], dense: 0 },
      sky: SKIES.noon, light: 0.10, seen: 0, sun: { color: '#fff4e6', power: 6.5 },
    },
  ],
});
