import type { PerspectiveCamera } from 'three';
import { clamp, mix, ramp } from '../maths';
import { FEED, FRONT, HOLE, MANY, WALLS } from './plan';

/** 時（p）・目の場所・見る所・縦の画角（度） */
type Key = [number, number, number, number, number, number, number, number];
/** 作品の壁の前に立つ所：壁からの遠さ・横の場所・目の高さ・画角。分析の壁の前も */
const WORK = { wide: { back: 4.9, x: 1.0, y: 1.50, look: 1.46, fov: 36 }, slim: { back: 5.4, x: 0, y: 1.55, look: HOLE.y - 0.12, fov: 50 } }, WALL = { wide: { back: 5.15, x: -0.99, y: 1.52, look: 1.52, fov: 36 }, slim: { back: 5.6, x: 0, y: 1.55, look: (FEED.top + 0.42) / 2, fov: 58 } };
/** 廊下の中の、目の場所。at は、何枚目の壁の前か（MANY で、画面の並ぶ部屋） */
function hall(at: number, slim: boolean) {
  const [w, m] = [WORK[slim ? 'slim' : 'wide'], WALL[slim ? 'slim' : 'wide']], end = MANY - 1, k = clamp(at - end), f = at < end ? at - Math.floor(at) : 0, mid = at < end ? ramp(0, 0.5, f) * (1 - ramp(0.80, 1, f)) : ramp(0, 0.35, k) * (1 - ramp(0.55, 1, k)), z = at < end ? WALLS[1] - 6 * at + w.back : mix(WALLS[MANY] + w.back, FRONT + m.back, k), e = ramp(0.3, 1, k);
  return { x: mix(mix(w.x, m.x, e), 0, mid * 0.92), y: mix(w.y, m.y, e), z, look: mix(w.look, m.look, e), fov: mix(w.fov, m.fov, e) + 7 * mid };
}
const FAR = FRONT - 8.2, PATH: Record<'wide' | 'slim', { before: Key[]; after: Key[] }> = {
  wide: {
    before: [[0, -1.62, 1.50, 5.15, -1.62, 1.40, 0, 41], [0.40, -0.30, 1.42, 2.5, -0.05, 1.32, -3, 46], [0.72, 0.10, 1.32, -0.05, -0.10, 1.15, -5, 47], [1, 0.30, 1.13, -0.72, 0.30, 1.00, -3.9, 36], [1.32, 0.62, 1.30, -2.7, 0.75, 1.36, -10, 44]],
    after: [[3.24, -0.35, 1.50, FRONT + 3.6, 0, 1.40, FRONT - 2, 47], [3.48, 0.10, 1.62, FRONT - 1.0, 0.5, 1.90, FRONT - 9, 50], [3.74, 1.7, 3.0, FRONT - 7.4, 7.5, 3.5, FRONT - 8.0, 48], [4, 0, 4.42, FAR, 0, 4.42, FRONT, 36], [4.45, 0.7, 3.2, FRONT - 8.9, 0.3, 2.3, FRONT, 42], [5, 0, 1.62, FRONT - 6.9, 0, 1.52, FRONT, 40]],
  },
  // 縦に長い画面では、見る所が、章ごとの帯の真ん中に来る（bandLift）
  slim: {
    before: [[0, 0, 1.50, 5.6, 0, 1.16, 0, 46], [0.40, 0, 1.42, 2.5, 0, 1.32, -3, 50], [0.72, 0.05, 1.32, -0.05, -0.2, 1.15, -5, 52], [1, -0.60, 1.05, -0.55, -0.60, 0.80, -3.9, 40], [1.32, 0.35, 1.30, -2.7, 0.3, 1.4, -10, 50]],
    after: [[3.24, 0, 1.50, FRONT + 3.6, 0, 1.40, FRONT - 2, 52], [3.48, 0.10, 1.62, FRONT - 1.0, 0.5, 1.90, FRONT - 9, 54], [3.74, 1.7, 3.0, FRONT - 7.4, 7.5, 3.5, FRONT - 8.0, 54], [4, 1.95, 4.42, FRONT - 6.6, 1.95, 4.42, FRONT, 40], [4.45, 0.9, 3.0, FRONT - 8.4, 0.3, 2.2, FRONT, 50], [5, 0, 1.62, FRONT - 8.4, 0, 1.34, FRONT, 53]],
  },
};
/** 章に着く所では、いったん止まる。lift は、見る所を、画面のどの高さに置くか（真ん中が 0、上の端が 1） */
export function stand(camera: PerspectiveCamera, p: number, work: number, slim: boolean, sway: [number, number], lift = 0) {
  const path = PATH[slim ? 'slim' : 'wide'], put = (n: number, at: number): Key => { const h = hall(at, slim); return [n, h.x, h.y, h.z, h.x, h.look, h.z - 5, h.fov]; };
  const keys = [...path.before, put(2, work), put(3, MANY), ...path.after]; let at: number[];
  if (p > 2 && p < 3) at = put(p, mix(work, MANY, ramp(0, 1, p - 2)));
  else {
    let i = 0; while (i < keys.length - 2 && p > keys[i + 1][0]) i++; const [a, b] = [keys[i], keys[i + 1]], long = b[0] - a[0], t = clamp((p - a[0]) / long), [t2, t3] = [t * t, t * t * t], slope = (k: number, n: number) => { const [u, w] = [keys[k - 1], keys[k + 1]]; return u && w && keys[k][0] % 1 ? (w[n] - u[n]) / (w[0] - u[0]) : 0; };
    at = a.map((v, n) => (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * slope(i, n) * long + (3 * t2 - 2 * t3) * b[n] + (t3 - t2) * slope(i + 1, n) * long);
  }
  camera.position.set(at[1] + sway[0], at[2] + sway[1], at[3]); camera.up.set(0, 1, 0); camera.lookAt(at[4] + sway[0] * 0.4, at[5] + sway[1] * 0.4, at[6]);
  // 横に狭い画面では、入る広さを保つために、画角を広げる
  const fov = at[7] * Math.PI / 360; camera.fov = Math.min(78, 2 * Math.atan(Math.tan(fov) * Math.min(1.5, Math.max(1, (slim ? 0.62 : 1.76) / camera.aspect))) * 180 / Math.PI);
  camera.updateProjectionMatrix(); if (lift) { camera.projectionMatrix.elements[9] = -lift; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); } camera.updateMatrixWorld();
}
/** 章のあいだを含めた、廊下の中の進み具合（MANY より下が作品、MANY が分析）。壁の破れ方と、絵の倒れ方を決める */
export const depth = (p: number, work: number) => (p < 1.5 ? -1 : p <= 2 ? work : p < 3 ? mix(work, MANY, ramp(0, 1, p - 2)) : MANY);
