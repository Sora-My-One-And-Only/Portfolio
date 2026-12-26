import type { PerspectiveCamera } from 'three';
import { clamp } from '../maths';
import { PANEL } from './board';
import { height, STOPS } from './land';
import { LEDGE } from './shelter';

/** 時（p）・目の場所・見る所・縦の画角（度） */
type Key = [number, number, number, number, number, number, number, number];
/** 章の場所を原点にした目と、見る所。y は、その場所の地面から */
const at = (p: number, stop: keyof typeof STOPS, eye: [number, number, number], look: [number, number, number], fov: number): Key => { const [x, z, y] = STOPS[stop]; return [p, x + eye[0], y + eye[1], z + eye[2], x + look[0], y + look[1], z + look[2], fov]; };
/** 道の途中。草の上を、低く進む */
const by = (p: number, x: number, z: number, up: number, lx: number, ly: number, lz: number, fov: number): Key => [p, x, height(x, z) + up, z, lx, height(lx, lz) + ly, lz, fov];
const ROUTE: Record<'wide' | 'slim', Key[]> = {
  wide: [
    [0, 0.5, LEDGE + 1.62, 2.5, 4.6, LEDGE + 1.55, -14, 42], [0.36, 5.4, LEDGE + 1.4, -7.5, 12, 3.2, -46, 47], by(0.68, 11, -46, 2.0, 14, 1.6, -84, 47),
    at(1, 'camp', [1.6, 1.55, 9.0], [3.55, 1.35, 0], 38), at(1.22, 'camp', [5.4, 1.8, 2.6], [4.4, 1.7, -14], 43), by(1.5, 6, -112, 2.2, -2, 2.4, -150, 46),
    at(2, 'board', [0, 3.0, 8.4], [0, 3.0, 0], 38), at(2.24, 'board', [6.8, 2.9, 4.4], [6.4, 2.8, -14], 44), by(2.5, 7, -182, 2.2, 4, 3.0, -216, 46),
    at(3, 'storm', [0, 1.9, 9.5], [1.0, 3.9, -22], 44), by(3.5, 5, -252, 2.0, 10, 2.4, -286, 46),
    at(4, 'signal', [-2.3, 1.15, 6.6], [-1.75, 2.0, 0], 40), at(4.2, 'signal', [-3.4, 1.7, 1.4], [-1.6, 2.0, -14], 44), by(4.5, 4, -318, 2.4, -2, 2.2, -356, 46),
    at(5, 'feast', [1.6, 2.7, 12.0], [2.6, 1.6, -14], 42),
  ],
  // 縦に長い画面では、見る所が、章ごとの帯の真ん中に来る（bandLift）
  slim: [
    [0, 2.9, LEDGE + 1.75, 6.2, 5.2, LEDGE + 0.15, -14, 58], [0.36, 5.4, LEDGE + 1.4, -7.5, 12, 3.2, -46, 60], by(0.68, 11, -46, 2.0, 12, 1.6, -84, 58),
    at(1, 'camp', [1.2, 1.5, 9.5], [1.25, 1.0, 0], 48), at(1.22, 'camp', [5.4, 1.8, 2.8], [4.2, 1.8, -14], 54), by(1.5, 6, -112, 2.2, -2, 2.4, -150, 56),
    at(2, 'board', [0, 3.4, 10.0], [0, 6.1, 0], 46), at(2.24, 'board', [6.8, 3.2, 4.6], [6.0, 3.4, -14], 56), by(2.5, 7, -182, 2.2, 4, 3.0, -216, 56),
    at(3, 'storm', [0, 1.9, 9.5], [10.6, 2.6, -22], 58), by(3.5, 5, -252, 2.0, 10, 2.4, -286, 56),
    at(4, 'signal', [0.1, 1.3, 8.8], [0.1, 1.95, 0], 52), at(4.2, 'signal', [-3.2, 1.7, 1.8], [-1.4, 2.0, -14], 55), by(4.5, 4, -318, 2.4, -2, 2.2, -356, 56),
    at(5, 'feast', [3.6, 2.8, 13.8], [3.6, 0.95, 4.4], 58),
  ],
};
/** p の所の、目の場所と、見る所。章に着く所では、いったん止まる。lift は、見る所を、画面のどの高さに置くか（真ん中が 0、上の端が 1） */
export function stand(camera: PerspectiveCamera, p: number, slim: boolean, sway: [number, number], lift = 0) {
  const keys = ROUTE[slim ? 'slim' : 'wide']; let i = 0; while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
  const [a, b] = [keys[i], keys[i + 1]], long = b[0] - a[0], t = clamp((p - a[0]) / long), [t2, t3] = [t * t, t * t * t], slope = (k: number, n: number) => { const [u, w] = [keys[k - 1], keys[k + 1]]; return u && w && keys[k][0] % 1 ? (w[n] - u[n]) / (w[0] - u[0]) : 0; };
  const v = (n: number) => (2 * t3 - 3 * t2 + 1) * a[n] + (t3 - 2 * t2 + t) * slope(i, n) * long + (3 * t2 - 2 * t3) * b[n] + (t3 - t2) * slope(i + 1, n) * long;
  camera.position.set(v(1) + sway[0], v(2) + sway[1], v(3)); camera.up.set(0, 1, 0); camera.lookAt(v(4) + sway[0] * 0.4, v(5) + sway[1] * 0.4, v(6));
  // 横に狭い画面では、入る広さを保つために、画角を広げる
  const wide = slim ? 0.56 : 1.72, fov = v(7) * Math.PI / 360; camera.fov = Math.min(74, 2 * Math.atan(Math.tan(fov) * Math.min(1.45, Math.max(1, wide / camera.aspect))) * 180 / Math.PI);
  // 掲示板の前では、板がちょうど収まる広さにする（依頼書を、読める大きさに保つため）
  if (!slim) { const k = clamp(1 - Math.abs(p - 2) / 0.45), high = Math.max((PANEL.high - PANEL.low) / 0.765, PANEL.half * 2 / 0.925 / camera.aspect); camera.fov += (Math.atan(high / 2 / 8.34) * 360 / Math.PI - camera.fov) * k * k * (3 - 2 * k); }
  camera.updateProjectionMatrix(); if (lift) { camera.projectionMatrix.elements[9] = -lift; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); } camera.updateMatrixWorld();
}
