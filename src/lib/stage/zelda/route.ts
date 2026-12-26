import { Vector3 } from 'three';
import { clamp, height, mix, PLACE, ramp, WATER } from './land';
import { type Pose, still } from './hare';

type Spot = [x: number, z: number, /** 地面からの高さ */ up: number];
interface Stop { /** カメラの場所・向き（右が正の度）・見上げる角度・画角 */ eye: Spot; yaw: number; pitch: number; fov: number; /** うさぎの場所（カメラから見て、右へ・前へ何 m）と向き、姿勢 */ hare: [right: number, ahead: number, /** 岩の上など、地面からの高さ */ lift?: number]; face: number; pose: Partial<Pose> }
const [C, F, P, H, T] = [PLACE.cliff, PLACE.fork, PLACE.pond, PLACE.hill, PLACE.tower];

/** 章ごとの立ち位置（横長の画面） */
const WIDE: Stop[] = [
  { eye: [C[0] - 1.9, C[1] + 5.4, 2.45], yaw: -3, pitch: -4.5, fov: 45, hare: [2.3, 6.4], face: 14, pose: { look: 0.1 } },
  { eye: [F[0] - 0.6, F[1] + 6.6, 1.55], yaw: 4, pitch: 5, fov: 45, hare: [-1.75, 7.5], face: 78, pose: { sit: 1, look: 0.1, up: 0.1 } },
  { eye: [P[0] - 1.5, P[1] + 40, 2.9], yaw: 2, pitch: -4.6, fov: 45, hare: [1.7, 7.9], face: 14, pose: { hold: 1, up: 0.36 } },
  { eye: [H[0] + 4, H[1] + 10, 1.75], yaw: 6, pitch: 5, fov: 45, hare: [-5.7, 10.4, 1.49], face: 42, pose: { look: 0.25 } },
  { eye: [T[0] - 25, T[1] + 85, 1.7], yaw: 3, pitch: 15, fov: 50, hare: [1.6, 12.4], face: 16, pose: { up: 0.42 } },
  { eye: [C[0] - 3.2, C[1] + 8.6, 2.0], yaw: -2, pitch: 5, fov: 47, hare: [3.1, 7.4], face: -58, pose: { sit: 1, up: 0.10 } },
];
/** 縦長の画面では、うさぎを下の真ん中に寄せ、上に空を広く取る */
const SLIM: Partial<Stop>[] = [
  { eye: [C[0] - 0.2, C[1] + 6.8, 2.7], yaw: -4, pitch: 7.5, fov: 62 }, { eye: [F[0] - 1.6, F[1] + 7.4, 1.8], yaw: 1, pitch: 7, fov: 60 }, { eye: [P[0] + 0.9, P[1] + 41, 3.1], yaw: 0, pitch: -4, fov: 60 },
  { eye: [H[0] + 1, H[1] + 9, 1.9], yaw: 2, pitch: 5, fov: 60 }, { eye: [T[0] - 26, T[1] + 88, 1.9], yaw: 8, pitch: 19.5, fov: 64 }, { eye: [C[0] + 0.2, C[1] + 8.2, 2.1], yaw: -2, pitch: 5, fov: 62 },
];
/** 作品・記事などの専用ページの間に、うしろに見せる章 */
export const LAST = WIDE.length - 1;

export interface View { eye: Vector3; yaw: number; pitch: number; fov: number; hare: Vector3; face: number; pose: Pose; /** 飛んでいる間は 1 */ air: number }
const RAD = Math.PI / 180, spots = new Map<string, Vector3>();
/** 地面の高さは、毎コマ数え直さない */
const stand = ([x, z, up]: Spot) => { const key = `${x},${z},${up}`; if (!spots.has(key)) spots.set(key, new Vector3(x, height(x, z) + up, z)); return spots.get(key)!; };
/** 横長の章 i のカメラから見て、右へ right、前へ ahead（m）の点。up を渡さなければ、その地面の上 */
export function seat(i: number, right: number, ahead: number, up?: number) {
  const { eye, yaw } = WIDE[i], a = yaw * RAD, x = eye[0] + Math.cos(a) * right + Math.sin(a) * ahead, z = eye[1] + Math.sin(a) * right - Math.cos(a) * ahead;
  return new Vector3(x, up === undefined ? height(x, z) : stand(eye).y + up, z);
}
/** カメラのほうを向く、上の軸まわりの角度。lean（度）だけ、右へひねる */
export const facing = (i: number, lean = 0) => -(WIDE[i].yaw + lean) * RAD;
const seats = WIDE.map((stop, i) => { const [right, ahead, lift = 0] = stop.hare, at = seat(i, right, ahead); at.y = Math.max(at.y, WATER + 0.34) + lift; return at; });
const stopAt = (i: number, slim: boolean): Stop => (slim ? { ...WIDE[i], ...SLIM[i] } : WIDE[i]);
const turnTo = (a: number, b: number, k: number) => a + ((((b - a) % 360) + 540) % 360 - 180) * k;

/** 飛ぶ道：はじめの 2 つの章は崖からまっすぐ滑り降り、ほかは、上がってくる風で一度持ち上がる */
function fly(a: Vector3, b: Vector3, u: number, lift: number, out: Vector3) {
  const k = ramp(0, 1, u) * 0.55 + u * 0.45;
  return out.set(mix(a.x, b.x, k) + Math.sin(k * Math.PI) * (b.x > a.x ? -9 : 9), mix(a.y, b.y, a.y - b.y > 30 ? k ** 0.86 : k) + lift * Math.sin(k * Math.PI) + 1.1 * Math.min(1, u * 9, (1 - u) * 9), mix(a.z, b.z, k));
}
const [v1, v2, v3] = [new Vector3(), new Vector3(), new Vector3()];

/** 章と章の間（p）での、カメラとうさぎの場所 */
export function viewAt(p: number, slim: boolean, out: View): View {
  const i = Math.min(LAST, Math.floor(p + 1e-6)), u = clamp(p - i), a = stopAt(i, slim), b = stopAt(Math.min(LAST, i + 1), slim), [ea, eb, ha, hb] = [stand(a.eye), stand(b.eye), seats[i], seats[Math.min(LAST, i + 1)]];
  out.pose = still();
  const put = (stop: Stop, spot: Vector3) => { out.eye.copy(stand(stop.eye)); out.yaw = stop.yaw; out.pitch = stop.pitch; out.fov = stop.fov; out.hare.copy(spot); out.face = stop.face; Object.assign(out.pose, stop.pose); out.air = 0; return out; };
  if (u <= 0.0001 || i === LAST) return put(a, ha);
  if (i === LAST - 1) {
    // 塔から崖へ戻るとき：空を見上げている間に、場所を替える
    const near = u < 0.5, stop = near ? a : b, k = near ? ramp(0.06, 0.5, u) : ramp(0.94, 0.5, u);
    put(stop, near ? ha : hb); out.pitch = mix(stop.pitch, 74, k); out.eye.y += k * (near ? 9 : 3);
    if (near) { out.pose.fly = ramp(0.04, 0.12, u); out.pose.up = 0; out.hare.y += ramp(0.04, 0.5, u) * 46; out.hare.z += ramp(0.04, 0.5, u) * 12; out.air = out.pose.fly; }
    return out;
  }
  // 飛び立つ・着くところは立ち位置に、その間は、うさぎのうしろに付いていく
  const lift = i === 0 ? 5 : 17;
  fly(ha, hb, u, lift, out.hare); fly(ha, hb, Math.min(1, u + 0.02), lift, v1); fly(ha, hb, Math.max(0, u - 0.02), lift, v2);
  const dx = v1.x - v2.x, dz = v1.z - v2.z, dy = v1.y - v2.y, yaw = Math.atan2(dx, -dz) / RAD, far = Math.hypot(dx, dz) || 1, keep = Math.max(1 - ramp(0.02, 0.24, u), ramp(0.76, 0.985, u)), stop = u < 0.5 ? a : b;
  v3.set(out.hare.x - dx / far * 7.2 + dz / far * (slim ? 0 : 1.6), out.hare.y + 1.9 - dy * 0.10, out.hare.z - dz / far * 7.2 - dx / far * (slim ? 0 : 1.6));
  v3.y = Math.max(v3.y, height(v3.x, v3.z) + 1.4);
  out.eye.lerpVectors(v3, u < 0.5 ? ea : eb, keep); out.eye.y = Math.max(out.eye.y, height(out.eye.x, out.eye.z) + 1.2);
  out.yaw = turnTo(yaw, stop.yaw, keep); out.pitch = mix(clamp(Math.atan2(dy, far) / RAD * 0.42 - 3, -17, 6), stop.pitch, keep); out.fov = mix(slim ? 66 : 54, stop.fov, keep);
  out.air = ramp(0.015, 0.07, u) * (1 - ramp(0.95, 0.995, u));
  for (const [key, value] of Object.entries(stop.pose)) (out.pose as unknown as Record<string, number>)[key] = value * (1 - out.air);
  out.pose.fly = out.air; out.pose.bank = clamp(Math.cos(clamp((u - 0.03) / 0.94) * Math.PI) * (hb.x > ha.x ? -1 : 1) * 0.3, -0.4, 0.4);
  out.face = turnTo(stop.face, yaw, ramp(0, 0.05, u) * (1 - ramp(0.93, 1, u)));
  return out;
}
export const freshView = (): View => ({ eye: new Vector3(), yaw: 0, pitch: 0, fov: 45, hare: new Vector3(), face: 0, pose: still(), air: 0 });
