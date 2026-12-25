import { ramp } from './runner';
import { STRIDE } from './strand-shader';

/** 目の高さと、海の高さ（m）。景色のシェーダー（strand-shader.ts）と同じ値 */
const [EYE, WATER] = [5.6, -1.25];
/** 奥行き 1 m あたり、画面の高さの半分が何 m に広がるか */
const SPREAD = 0.6;
const path = (z: number) => 9 * Math.sin(z * 0.021) + 5 * Math.sin(z * 0.047 + 1.3);

/** 谷を歩く目の、いまの場所と向き。景色の上に物を重ねたり、画面の点から海の上の場所を求めたりするのに使う */
export interface View { x: number; y: number; z: number; ahead: number; side: number; tilt: number; aspect: number }

export function viewOf(chapter: number, aspect: number): View {
  const z = 6 + chapter * STRIDE, x = path(z) * 0.72;
  return {
    x, y: EYE, z, aspect, ahead: (path(z + 60) * 0.72 - x) / 60,
    // 表紙では標志を左に置くので、谷の奥を右へずらす。海では、水平線を画面の真ん中あたりに置く
    side: aspect > 1.1 ? 0.3 * (1 - ramp(chapter, 0.2, 0.9)) : 0,
    tilt: 0.1 * (1 - ramp(chapter, 0, 1)) + 0.06 * ramp(chapter, 3.35, 4),
  };
}

/** 世界の中の場所が、画面のどこに見えるか（真ん中が 0、右と上が 1）と、そこでの 1 m の大きさ（画面の高さの半分を 1 とする） */
export function sighted(view: View, [x, y, z]: readonly number[]) {
  const far = z - view.z;
  return [((x - view.x) / far - view.ahead) / (view.aspect * SPREAD) + view.side, (y - view.y) / far / SPREAD + view.tilt, 1 / (far * SPREAD)] as const;
}
/** 画面の横の割合 across に見えている、奥行き z の所の横の場所（m） */
export const standing = (view: View, across: number, z: number) => view.x + ((across - view.side) * view.aspect * SPREAD + view.ahead) * (z - view.z);
/** 画面の点の先にある、海の上の場所（横・奥）。水平線の近くと、それより上なら null */
export function onWater(view: View, across: number, up: number): [number, number] | null {
  const down = (view.tilt - up) * SPREAD;
  if (down < 0.085) return null;
  const far = (view.y - WATER) / down;
  return [standing(view, across, view.z + far), view.z + far];
}
/** 海の上の場所を、画面の点へ */
export const onScreen = (view: View, [x, z]: readonly number[]) => sighted(view, [x, WATER, z]);
