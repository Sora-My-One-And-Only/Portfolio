import { SKIES } from '../skies';
import { staged, type Mood } from '../stage';
import { CASE } from './case';
import { AMBIENT, CHURCH } from './church';
import { DESK } from './desk';
import { approach } from './merchant';
import { SEA } from './sea';
import { leanIn } from './typist';
import { VILLAGE } from './village';

const NIGHT: Pick<Mood, 'air' | 'sky' | 'light' | 'seen' | 'haze' | 'disc' | 'sun' | 'grade'> = {
  air: { color: '#1b2833', glow: '#3d5468', sun: [-0.5, 0.45, -0.7], tight: 3, dense: 0.030, fall: 9, most: 0.95 },
  sky: SKIES.storm, light: 0.10, seen: 0.10, haze: 1, disc: 0,
  sun: { color: '#8fb4dc', power: 0.9 },
  grade: { exposure: 1.5, colour: 0.9, contrast: 0.12, shadow: [0, 0.004, 0.010], corner: 0.5, aside: [0.030, 0.034, 0.038, 0.84] },
};
/** 部屋の中。空は見せず、明かりは、その部屋に置いた物だけ */
const inside = (color: string, dense: number): Pick<Mood, 'air' | 'sky' | 'light' | 'seen'> => ({ air: { color, glow: color, sun: [0, 1, 0], dense, fall: 30, most: 0.8 }, sky: SKIES.mist, light: 0.08, seen: 0 });

/** バイオハザード RE:4 の世界：夜の村 → 教会 → アタッシュケース → 村の裏の武器商人 → 記録の部屋 → 朝の海 */
export const RESCUE_NIGHT = staged({
  cut: true,
  // world-rescue-sections.css の、横長の版面の条件とそろえる
  wide: '(min-width: 1100px) and (min-aspect-ratio: 5/4)',
  shade: { radius: 0.9, power: 2.4 },
  bloom: { power: 0.7, edge: 1 },
  moods: [
    { from: 0, room: VILLAGE, ...NIGHT, shots: [{ chapter: 0, at: [-10.5, 1.5, 10], to: [-3, 2.1, 0], fov: 42, shift: 0.24 }] },
    {
      from: 1, room: CHURCH, ...inside('#15171c', 0.012), light: AMBIENT,
      shots: [{ chapter: 1, at: [0.6, 1.95, 0], to: [0, 6.75, -22], fov: 46, shift: 0.36 }, { chapter: 2, at: [0.4, 1.95, -2], to: [0, 6.75, -22], fov: 46, shift: 0.36 }],
      grade: { exposure: 1.5, colour: 1.05, contrast: 0.14, corner: 0.5 },
    },
    { from: 2, room: CASE, ...inside('#0d0b0a', 0), sway: 0.012, shots: [{ chapter: 2, at: [0, 1.02, 0.44], to: [0, -0.08, 0.27], fov: 40, shift: -0.3, wide: { fov: 42.5, shift: -0.32 } }], grade: { exposure: 1.3, contrast: 0.12, corner: 0.6 } },
    { from: 3, room: VILLAGE, ...NIGHT, steer: (_now, _seconds, eye, aim) => approach(eye, aim), shots: [{ chapter: 3, at: [7.2, 1.75, -9.7], to: [0.7, 2.3, 0], fov: 42, shift: 0.3 }] },
    { from: 4, room: DESK, ...inside('#0e0b09', 0), sway: 0.04, steer: (_now, _seconds, eye, aim) => leanIn(eye, aim), shots: [{ chapter: 4, at: [0, 0.46, 0.92], to: [0, 0.288, 0], fov: 36 }], grade: { exposure: 1.35, contrast: 0.14, corner: 0.6 } },
    {
      from: 5, room: SEA,
      shots: [{ chapter: 5, at: [0.4, 1.25, 5], to: [0, 1.75, -20], fov: 46 }],
      air: { color: '#7d8098', glow: '#ffab6a', sun: [0.05, 0.085, -1], tight: 4, dense: 0.010, fall: 12, most: 0.95 },
      sky: SKIES.lilac, light: 0.8, seen: 0.62, haze: 0.85, rays: 0.6,
      sun: { color: '#ffb37a', power: 5 },
      grade: { exposure: 1.0, colour: 1.05, contrast: 0.1, corner: 0.25 },
    },
  ],
});
