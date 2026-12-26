import type { Moment } from '../scene/runner';
import { course } from './course';

/** 素材の置き場所（画素）。scripts/make-sky-art.py が並べたとおり */
export const CLOUDS = {
  heap: [0, 862, 1780, 502], drift: [1788, 862, 1180, 513], long: [2976, 862, 1094, 420],
  fair: [0, 1382, 1300, 529], puff: [1308, 1382, 620, 311], tuft: [1936, 1382, 520, 347],
} as const;
export const THINGS = {
  ship: [4, 6, 1222, 947], away: [1236, 6, 517, 418],
  town: [4, 4, 1031, 954], mill: [1045, 4, 794, 629], ruin: [1045, 640, 690, 659], rock: [4, 966, 324, 310],
} as const;
export const SHEETS = { ships: [1760, 960], isles: [1864, 1640] };
export const CLOUD_SHEET = [4096, 2048];
/** 雲の列の、1 周の長さと高さ（画素） */
export const ROW = [8160, 424];

/** 彩蛋が乗っている島と船の名前（lib/voyage/eggs.ts） */
export type Haunt = 'mill' | 'town' | 'fields' | 'ruin' | 'ship' | 'away';
/** 水平線に沿った雲の列。深さの順に、奥から重ねる */
interface Row { row: true; y: number; h: number; pace: number; from: number; far: number; blur?: number }
/** 空に浮かぶもの。chapter の章にいるときに (x, y) に見える（x は画面の幅に対する割合で、真ん中が 0）。pace は、1 章渡る間に画面の幅の何倍流れるか */
interface Sight { art: keyof typeof CLOUDS | keyof typeof THINGS; chapter: number; x: number; y: number; h: number; pace: number; far: number; bob?: number; blur?: number; see?: number;
  /** 縦に長い窓での、別の置き方：[x, y, h]。upright は、そのうち、横へ渡れるほど広い窓（縦に置いたモニターなど）。標志が左に来るので、重ならない所へよける */
  tall?: [number, number, number];
  upright?: [number, number, number];
  haunt?: Haunt;
}

/** 奥から手前へ */
export const VIEW: (Row | Sight)[] = [
  { art: 'heap', chapter: 0, x: -0.34, y: 0.37, h: 0.34, pace: 0.07, far: 0.24 },
  { art: 'long', chapter: 1, x: 0.34, y: 0.34, h: 0.20, pace: 0.09, far: 0.20 },
  { art: 'heap', chapter: 3, x: 0.16, y: 0.38, h: 0.36, pace: 0.08, far: 0.36 },
  { art: 'drift', chapter: 4.6, x: 0.30, y: 0.30, h: 0.24, pace: 0.09, far: 0.22 },
  { row: true, y: -0.12, h: 0.42, pace: 0.10, from: 0.655, far: 0.42 },
  { art: 'rock', chapter: 0, x: -0.40, y: 0.16, h: 0.11, pace: 0.20, far: 0.42, bob: 1 },
  { art: 'town', chapter: 1.75, x: 0.42, y: 0.10, h: 0.22, pace: 0.26, far: 0.46, bob: 0.6 },
  { art: 'rock', chapter: 2.5, x: -0.10, y: 0.24, h: 0.10, pace: 0.22, far: 0.40, bob: 1 },
  { art: 'mill', chapter: 4.5, x: -0.38, y: 0.06, h: 0.13, pace: 0.24, far: 0.50, bob: 0.6 },
  { row: true, y: -0.21, h: 0.62, pace: 0.26, from: 0.12, far: 0.20 },
  { art: 'fair', chapter: 0, x: 0.30, y: -0.02, h: 0.52, pace: 0.42, far: 0.06 },
  { art: 'mill', chapter: 0, x: -0.43, y: -0.27, h: 0.24, pace: 0.55, far: 0.12, bob: 1, tall: [-0.36, -0.02, 0.14], upright: [-0.39, -0.21, 0.15], haunt: 'mill' },
  { art: 'town', chapter: 1, x: 0.25, y: -0.20, h: 0.62, pace: 0.82, far: 0.06, bob: 0.8, haunt: 'town' },
  { art: 'puff', chapter: 1.4, x: 0.10, y: 0.10, h: 0.34, pace: 0.6, far: 0.08 },
  { art: 'mill', chapter: 1.62, x: 0.06, y: -0.02, h: 0.52, pace: 1.15, far: 0.06, bob: 1, haunt: 'fields' },
  { art: 'drift', chapter: 2.5, x: 0.05, y: 0.04, h: 0.44, pace: 0.6, far: 0.08 },
  { art: 'ruin', chapter: 2.6, x: 0.04, y: 0.0, h: 0.58, pace: 1.1, far: 0.06, bob: 0.9 },
  { art: 'fair', chapter: 3.5, x: 0.0, y: 0.02, h: 0.50, pace: 0.6, far: 0.08 },
  { art: 'ruin', chapter: 4, x: 0.35, y: -0.12, h: 0.60, pace: 0.62, far: 0.08, bob: 0.9, tall: [0.3, -0.24, 0.46], haunt: 'ruin' },
  { art: 'rock', chapter: 5, x: -0.36, y: -0.14, h: 0.24, pace: 0.5, far: 0.16, bob: 1 },
  { row: true, y: -0.34, h: 1.0, pace: 0.62, from: 0.40, far: 0.0 },
  { art: 'ship', chapter: 0, x: 0.225, y: 0.03, h: 0.74, pace: -0.85, far: 0.0, bob: 1.6, tall: [0.02, -0.23, 0.54], haunt: 'ship' },
  { art: 'away', chapter: 5, x: 0.0, y: -0.02, h: 0.24, pace: 0.9, far: 0.05, bob: 1.2, tall: [0, 0.16, 0.26], haunt: 'away' },
];
/** 章と章の間で、目の前をかすめていく雲 */
export const GUSTS: Sight[] = [0.5, 1.5, 2.5, 3.5, 4.5].flatMap((chapter, i): Sight[] => [
  { art: (['puff', 'fair', 'tuft'] as const)[i % 3], chapter: chapter - 0.06, x: 0, y: -0.34 + 0.06 * (i % 2), h: 0.70, pace: 2.6, far: 0, blur: 1.6, see: 0.92 },
  { art: (['tuft', 'puff', 'fair'] as const)[i % 3], chapter: chapter + 0.08, x: 0, y: 0.40 - 0.05 * (i % 2), h: 0.46, pace: 3.4, far: 0, blur: 2.2, see: 0.80 },
]);

export const isRow = (sight: Row | Sight): sight is Row => 'row' in sight;
export const isCloud = (art: Sight['art']): art is keyof typeof CLOUDS => art in CLOUDS;
const isShip = (art: Sight['art']) => art === 'ship' || art === 'away';

/** 縦に長い窓では、横に並べたものがはみ出すので、少し小さくする */
const fitted = (aspect: number) => Math.min(1, 0.42 + aspect * 0.36);
/** ページの切り替えの合図が来てから、風が吹きぬけるまでの強さ */
export const rushOf = ({ pulse }: Moment) => (pulse > 0 && pulse < 1.6 ? Math.sin(Math.min(1, pulse / 1.6) * Math.PI) : 0);

/** いま見えている場所と大きさ（画面の真ん中が 0、画面の高さが 1）と、傾き */
export interface Place { x: number; y: number; w: number; h: number; tilt: number }

export function placeOf(sight: Sight, now: Moment): Place {
  const rect = isCloud(sight.art) ? CLOUDS[sight.art] : THINGS[sight.art];
  const [left, high, tall] = (now.aspect < 1 && ((course.sails && sight.upright) || sight.tall)) || [sight.x, sight.y, sight.h];
  const h = tall * fitted(now.aspect);
  return {
    x: (left + (sight.chapter - now.chapter - rushOf(now) * 0.12) * sight.pace) * now.aspect,
    y: high + (sight.bob ?? 0) * 0.006 * Math.sin(now.clock * 0.55 + sight.chapter * 2.3 + sight.x * 9),
    w: h * rect[2] / rect[3], h,
    tilt: isShip(sight.art) ? 0.012 * Math.sin(now.clock * 0.42) : 0,
  };
}

/** 島や船の絵の上の点（絵の左上から、幅・高さに対する割合）が、画面のどこに見えるか。画面の左下が (0, 0)、右上が (1, 1) */
export function on({ x, y, w, h, tilt }: Place, [across, down]: readonly [number, number], aspect: number): [number, number] {
  const px = (across - 0.5) * w, py = (0.5 - down) * h, s = Math.sin(tilt), c = Math.cos(tilt);
  return [(x + px * c - py * s) / aspect + 0.5, y + px * s + py * c + 0.5];
}
