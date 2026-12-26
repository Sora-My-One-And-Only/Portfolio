/** 街を見下ろす、傾きと向き。遠近は付けない（どこまで行っても、同じ大きさの升目のまま、地紋になる） */
const [TILT, TURN] = [0.628, -0.49];
export const [SIN, COS] = [Math.sin(TILT), Math.cos(TILT)], FACE = TURN;
/** 画面の右と、画面の奥（上）が、地面のどちらへ向かうか */
export const RIGHT = { x: Math.cos(TURN), z: -Math.sin(TURN) }, AHEAD = { x: -Math.sin(TURN), z: -Math.cos(TURN) };
/** 建物の、いちばん高い所 */
export const PEAK = 30;

export interface View {
  wide: number;
  high: number;
  /** 升 1 つの、画面での大きさ（px） */
  k: number;
  /** 画面の真ん中に来る、地面の点 */
  x: number;
  z: number;
}

/** 地面の点（高さ y）が、画面のどこに見えるか */
export const onScreen = (v: View, x: number, z: number, y = 0) => ({
  x: v.wide / 2 + v.k * ((x - v.x) * RIGHT.x + (z - v.z) * RIGHT.z),
  y: v.high / 2 - v.k * (SIN * ((x - v.x) * AHEAD.x + (z - v.z) * AHEAD.z) + COS * y),
});
/** 画面の点の先の、高さ y の面の点 */
export function onGround(v: View, sx: number, sy: number, y = 0) {
  const a = (sx - v.wide / 2) / v.k, b = (v.high / 2 - sy - v.k * COS * y) / (v.k * SIN);
  return { x: v.x + a * RIGHT.x + b * AHEAD.x, z: v.z + a * RIGHT.z + b * AHEAD.z };
}
/** 画面を px だけ下へ送ったときの、真ん中の点 */
export const panned = (px: number, k: number) => ({ x: -AHEAD.x * px / (k * SIN), z: -AHEAD.z * px / (k * SIN) });
