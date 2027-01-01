import type { Object3D, Vector3Tuple } from 'three';
import { FRONT_WORKS } from '../../../content/front-page';
import { dye } from '../leaves';
import type { Shot } from '../road';
import { SKIES } from '../skies';
import type { Mood } from '../stage';

/** 画面の印の場所。彩蛋の分は、場面が動かす */
export const PINS: Record<string, Vector3Tuple> = { intro: [4.2, 0.62, -8], qa: [4.5, 5.6, -26.7], playlog: [30, 50, -150], skills: [10.6, 2.6, -22], giraffe: [8, 1.6, 1], reader: [4.6, 0.6, 1.5] };
export const WIDE = '(min-width: 1100px) and (min-aspect-ratio: 5/4)';

/** 水面の高さ */
export const FLOOD = -0.06;

/** 季節で変わる色：草・木の葉・つた。雪の量 */
export const [greens, crowns, vines] = [dye(), dye(), dye()];
export const snow = { value: 0 };

type Kind = 'water' | 'ice' | 'crown' | 'litter' | 'bloom' | 'snowfall' | 'leaves' | 'pollen' | 'song' | 'radio' | 'kerb';
const seasonal = new WeakMap<Object3D, Map<Kind, Object3D[]>>();
/** 季節の物は今いる街だけに属する。入口へ帰った後も前の街を覚えておかない。 */
export function seasonsFor(scene: Object3D) {
  const groups = new Map<Kind, Object3D[]>();
  seasonal.set(scene, groups);
  return (kind: Kind, ...all: Object3D[]) => {
    const group = groups.get(kind);
    if (group) group.push(...all); else groups.set(kind, all.slice());
    return all;
  };
}

type Tone = [string, number];
function season(scene: Object3D, on: Kind[], [grass, crown, vine]: [Tone, Tone, Tone], white = 0) {
  for (const [kind, all] of seasonal.get(scene) ?? []) {
    const visible = on.includes(kind);
    for (const one of all) one.visible = visible;
  }
  ([[greens, grass], [crowns, crown], [vines, vine]] as const).forEach(([skin, [colour, much]]) => { skin.colour.value.set(colour); skin.much.value = much; });
  snow.value = white;
}

/** 写真を貼る所の真ん中と、帯の長さ（窓の高さが 1）。写真の帯（world-last-sections.css の lt-track）も、同じ間隔で並べてある */
export const pasted = (i: number) => 1.04 + 0.86 * i, TRACK = pasted(FRONT_WORKS.length - 1) + 0.72;
/** 秋の壁：左の建物に沿って、まっすぐ横へ歩く。場所は、章の写真の帯と同じ割合で決まるので、写真は壁に貼ってあるように見える */
const WALL = { x: 0.25, start: 2.6, see: 5.2, away: 8.4 };
/** 横幅の足りない窓で、はじめから進んでおく分（窓の高さが 1）。1 枚目の写真が、右の端で切れないように。写真の帯（world-last-sections.css の --skip）も、同じだけ進める */
export const skipped = (aspect: number) => Math.max(0, 1.42 - aspect);

/** 表紙のカメラ。右手前で本を読むうさぎの場所も、ここから決める（reader.ts） */
export const ARRIVAL = { chapter: 0, at: [3.7, 0.85, 3.2], to: [7.4, 3.1, -20], fov: 44 } satisfies Shot;

const summer: Mood = {
  from: 0,
  shots: [
    ARRIVAL,
    // うさぎの左を、すり抜ける
    { chapter: 0.55, at: [3.95, 0.92, 0.5], to: [7.7, 2.9, -20], fov: 43 },
    { chapter: 1.0, at: [6.3, 1.05, -1.4], to: [9.2, 2.5, -20], fov: 42 },
    { chapter: 2, at: [7.2, 1.1, -5], to: [9.4, 2.4, -24], fov: 42 },
  ],
  air: { color: '#9db4a6', glow: '#ffe2ae', sun: [-0.27, 0.37, -0.9], tight: 5, dense: 0.0085, fall: 16, most: 0.9 },
  sky: SKIES.noon, light: 1.9, seen: 1.1, haze: 0.9, rays: 0.55,
  sun: { color: '#ffdfae', power: 9 },
  grade: { exposure: 1.3, colour: 1.06, contrast: 0.12, shadow: [0, 0.006, 0.008], corner: 0.3, aside: [0.040, 0.046, 0.040, 0.86] },
  enter: scene => season(scene, ['water', 'crown', 'pollen', 'kerb'], [['#ffffe0', 0], ['#ffffd0', 0], ['#e6f0b8', 0]]),
};

const autumn: Mood = {
  from: 2,
  shots: [{ chapter: 2, at: [9, 1.8, -8], to: [0.3, 1.9, -8], fov: 40 }],
  ride: {
    section: 'works',
    go: (t, aspect, eye, aim) => {
      const skip = skipped(aspect);
      const z = WALL.start - (aspect / 2 + skip + t * (TRACK - aspect - skip)) * WALL.see;
      eye.set(WALL.x + WALL.away, 1.95, z);
      aim.set(WALL.x, 1.95, z);
      return 2 * Math.atan(WALL.see / 2 / WALL.away) * 180 / Math.PI;
    },
  },
  // 右の建物が高いので、壁まで日が届くよう、日は高めに置く
  air: { color: '#b89a72', glow: '#ffd49a', sun: [0.68, 0.68, 0.27], tight: 4, dense: 0.006, fall: 14, most: 0.8 },
  sky: SKIES.dusk, light: 0.9, seen: 1, haze: 0.8,
  sun: { color: '#ffb868', power: 7.5 },
  grade: { exposure: 1.35, colour: 0.98, contrast: 0.14, corner: 0.4 },
  enter: scene => season(scene, ['water', 'crown', 'litter', 'leaves'], [['#c98a3a', 0.75], ['#e2762a', 0.85], ['#c2482a', 0.85]]),
};

const winter: Mood = {
  from: 3,
  shots: [{ chapter: 3, at: [7, 1.4, -4], to: [7.4, 2.0, -24], fov: 42 }, { chapter: 4, at: [7, 1.4, -8], to: [7.4, 2.0, -28], fov: 42 }],
  air: { color: '#dfe5ea', glow: '#f2f1ec', sun: [-0.3, 0.5, -0.8], tight: 3, dense: 0.075, fall: 40, most: 0.985 },
  sky: SKIES.overcast, light: 2.6, seen: 0.4, haze: 1, disc: 0.1,
  sun: { color: '#e8eef6', power: 1.6 },
  grade: { exposure: 1.25, colour: 0.72, contrast: 0.02, corner: 0.1 },
  enter: scene => season(scene, ['ice', 'snowfall', 'kerb'], [['#b9b2a2', 0.9], ['#ffffff', 0], ['#8d8a80', 0.9]], 1),
};

const spring: Mood = {
  from: 4,
  shots: [{ chapter: 4, at: [7.7, 1.1, -18.2], to: [7.7, 1.75, -4], fov: 42 }, { chapter: 5, at: [7.6, 1.05, -17.4], to: [7.7, 1.7, -4], fov: 42 }],
  air: { color: '#b4c6cc', glow: '#fff0d2', sun: [-0.42, 0.55, -0.72], tight: 5, dense: 0.008, fall: 16, most: 0.85 },
  sky: SKIES.noon, light: 1.7, seen: 1.1, haze: 0.85,
  sun: { color: '#ffe9c4', power: 4.6 },
  grade: { exposure: 1.12, colour: 1.08, contrast: 0.1, corner: 0.35 },
  enter: scene => season(scene, ['water', 'crown', 'bloom', 'pollen', 'radio', 'kerb'], [['#f2ffc8', 0], ['#f4ffb4', 0], ['#e4f4b4', 0]]),
};

/** お礼の章のカメラ。手前に垂れたつたと、キリンの場所も、ここから決める（visit.ts） */
export const PARTING = { chapter: 5, at: [7.1, 0.95, 3.0], to: [6.3, 1.5, -5], fov: 44 } satisfies Shot;

const farewell: Mood = {
  from: 5,
  shots: [PARTING],
  // 日は、通りのすき間へ沈む
  air: { color: '#a8837a', glow: '#ffb070', sun: [-0.07, 0.15, -0.985], tight: 4, dense: 0.010, fall: 18, most: 0.92 },
  sky: SKIES.dusk, light: 1.5, seen: 1.1, haze: 0.9, rays: 0.8, clear: 4,
  sun: { color: '#ff9a52', power: 8 },
  grade: { exposure: 1.35, colour: 1.1, contrast: 0.12, corner: 0.35 },
  enter: scene => season(scene, ['water', 'crown', 'bloom', 'pollen', 'song', 'kerb'], [['#fff0c0', 0], ['#ffe9b0', 0], ['#e6e0a8', 0]]),
};

/** 夏は水と草、秋は落ち葉、冬は吹雪、春は花。終わりは、はじめと同じ場所の夕暮れ */
export const YEAR: Mood[] = [summer, autumn, winter, spring, farewell];
