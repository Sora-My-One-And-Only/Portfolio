import { type PerspectiveCamera, Quaternion, Euler, Vector3 } from 'three';
import { clamp, mix, ramp } from '../maths';

const RAD = Math.PI / 180;
/** 章ごとの、立ち止まる所。yaw は、奥（-z）から左へ回した角、pitch は見上げる角、out は歩き出す向き（どれも度）。歩き出す向きを大きく曲げて、版面の横を通りすぎる。slim は、縦長の画面で、見どころを真ん中に入れるために足す角 */
export const STOPS = [
  { x: 0, z: 0, yaw: 18, pitch: 7.6, eye: 1.5, out: -30, slim: -12 },
  { x: 15, z: -38, yaw: -6, pitch: 7.4, eye: 1.5, out: 40, slim: 0 },
  { x: 20, z: -78, yaw: 3, pitch: 7.4, eye: 1.5, out: 46, slim: 0 },
  { x: 8, z: -116, yaw: 0, pitch: 7.4, eye: 1.5, out: 52, slim: 0 },
  { x: -12, z: -150, yaw: 28, pitch: 8.4, eye: 1.6, out: 82, slim: -14 },
  { x: -45, z: -181, yaw: 100, pitch: 7.6, eye: 1.35, out: 90, slim: 0 },
] as const;
/** 版面は、立ち止まった目の前の、この距離（m）に立っている */
export const REACH = 9;
export const ahead = (yaw: number) => [-Math.sin(yaw * RAD), -Math.cos(yaw * RAD)] as const;
const nearer = (a: number, b: number) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };

/** 章と章の間の道。p は 0〜5 で、整数がちょうど立ち止まる所。x・z と、進む向き（度） */
export function way(p: number) {
  const i = Math.min(STOPS.length - 2, Math.max(0, Math.floor(p))), t = clamp(p - i), a = STOPS[i], b = STOPS[i + 1], long = Math.hypot(b.x - a.x, b.z - a.z) * 1.05, [ux, uz] = ahead(a.out), [vx, vz] = ahead(b.yaw);
  const [t2, t3] = [t * t, t * t * t], [h0, h1, h2, h3] = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2], [d0, d1, d2, d3] = [6 * t2 - 6 * t, 3 * t2 - 4 * t + 1, -6 * t2 + 6 * t, 3 * t2 - 2 * t];
  const dx = d0 * a.x + d1 * ux * long + d2 * b.x + d3 * vx * long, dz = d0 * a.z + d1 * uz * long + d2 * b.z + d3 * vz * long;
  return { x: h0 * a.x + h1 * ux * long + h2 * b.x + h3 * vx * long, z: h0 * a.z + h1 * uz * long + h2 * b.z + h3 * vz * long, yaw: Math.atan2(-dx, -dz) / RAD };
}
/** 道の上の点を、細かく並べたもの（道からの遠さを測る） */
export const TRACK = Array.from({ length: 5 * 46 + 1 }, (_, i) => way(i / 46));
export function offTrack(x: number, z: number) { let best = 1e9; for (const one of TRACK) { const d = (one.x - x) ** 2 + (one.z - z) ** 2; if (d < best) best = d; } return Math.sqrt(best); }
/** 道から r（m）より近ければ、道の外へ押し出した場所 */
export function aside(x: number, z: number, r: number): [number, number] { let [best, near] = [1e9, TRACK[0]]; for (const one of TRACK) { const d = (one.x - x) ** 2 + (one.z - z) ** 2; if (d < best) { best = d; near = one; } } const k = r / (Math.sqrt(best) || 1); return k <= 1 ? [x, z] : [near.x + (x - near.x) * k, near.z + (z - near.z) * k]; }

const turn = new Euler(0, 0, 0, 'YXZ');
/** 縦長の画面では、横に入る広さを保つために、縦の画角を広げる */
export const lens = (aspect: number) => (aspect >= 1.35 ? 36 : 2 * Math.atan(Math.tan(18 * RAD) * Math.min(1.9, 1.35 / aspect)) / RAD);
/** p の所に立つカメラ。歩いている間は、進む向きへ顔を向け、少し下を見る */
export function stand(camera: PerspectiveCamera, p: number, ground: (x: number, z: number) => number, bob = 0, sway = 0) {
  const i = Math.min(STOPS.length - 2, Math.max(0, Math.floor(p))), raw = clamp(p - i), t = mix(raw, raw * raw * (3 - 2 * raw), 0.85), a = STOPS[i], b = STOPS[i + 1], at = way(i + t);
  const mid = ramp(0, 0.24, t) * (1 - ramp(0.62, 0.98, t)), slim = +(camera.aspect < 1), base = a.yaw + a.slim * slim + nearer(a.yaw + a.slim * slim, b.yaw + b.slim * slim) * ramp(0.1, 0.9, t), yaw = base + nearer(base, at.yaw) * mid * 0.86, tall = lens(camera.aspect) / 36, up = mix(a.pitch, b.pitch, t) * (1 - mid * 0.86) * tall;
  camera.position.set(at.x, ground(at.x, at.z) + mix(a.eye, b.eye, t) + bob, at.z); turn.set(up * RAD, yaw * RAD, sway); camera.quaternion.setFromEuler(turn); camera.updateMatrixWorld();
}

/** 版面の立っている面。左上の角と、右・下へ 1px 進むときの向きと、こちら向きの法線 */
export interface Plane { origin: Vector3; across: Vector3; down: Vector3; face: Vector3; turn: Quaternion; unit: number; wide: number; high: number }
export function plane(camera: PerspectiveCamera, wide: number, high: number): Plane {
  const q = camera.getWorldQuaternion(new Quaternion()), right = new Vector3(1, 0, 0).applyQuaternion(q), up = new Vector3(0, 1, 0).applyQuaternion(q), face = new Vector3(0, 0, 1).applyQuaternion(q), H = 2 * REACH * Math.tan(camera.fov * RAD / 2), unit = H / high;
  return { origin: camera.position.clone().addScaledVector(face, -REACH).addScaledVector(right, -wide * unit / 2).addScaledVector(up, H / 2), across: right.multiplyScalar(unit), down: up.multiplyScalar(-unit), face, turn: q, unit, wide, high };
}
/** 版面の上の px の場所を、世界の中の場所へ。out は、面から手前へ浮かせる長さ（m） */
export const onPlane = ({ origin, across, down, face }: Plane, x: number, y: number, out = 0, to = new Vector3()) => to.copy(origin).addScaledVector(across, x).addScaledVector(down, y).addScaledVector(face, out);

/** 版面を、世界の中に立っているように見せる matrix3d。目のうしろへ回った所は、ブラウザーが切り落とす */
export function pinned({ origin, across, down }: Plane, camera: PerspectiveCamera, wide: number, high: number) {
  const m = camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse).elements, clip = (v: Vector3, w: number) => [m[0] * v.x + m[4] * v.y + m[8] * v.z + m[12] * w, m[1] * v.x + m[5] * v.y + m[9] * v.z + m[13] * w, m[3] * v.x + m[7] * v.y + m[11] * v.z + m[15] * w];
  const px = ([x, y, w]: number[]) => [(x + w) * wide / 2 / REACH, (w - y) * high / 2 / REACH, 0, w / REACH], cells = [...px(clip(across, 0)), ...px(clip(down, 0)), 0, 0, 1, 0, ...px(clip(origin, 1))];
  return `matrix3d(${cells.map(v => +v.toPrecision(8)).join(',')})`;
}
