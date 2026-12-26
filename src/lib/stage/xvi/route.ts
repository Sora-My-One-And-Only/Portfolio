import { Vector3 } from 'three';
import { LEVEL } from './crystal';

interface Stop { eye: [number, number, number]; yaw: number; pitch: number; fov: number }
/** 章ごとの、カメラの場所（横長の窓） */
const WIDE_STOPS: Stop[] = [
  { eye: [-15, 3.4, 66], yaw: 0, pitch: 12, fov: 42 },
  { eye: [-10, 6.5, 31], yaw: 0, pitch: 9, fov: 44 },
  { eye: [-2.75, LEVEL, 15.4], yaw: 0, pitch: 0, fov: 42 },
  { eye: [-0.5, LEVEL - 0.9, 25], yaw: 0, pitch: 0, fov: 42 },
  { eye: [-7.5, 11, 24], yaw: 4, pitch: 21, fov: 46 },
  { eye: [-15, 3.4, 66], yaw: 0, pitch: 11, fov: 42 },
];
/** スマホと、縦長の窓 */
const SLIM_STOPS: Stop[] = [
  { eye: [-17.8, 3.9, 135], yaw: 0, pitch: 16, fov: 52 },
  { eye: [-4, 7, 46], yaw: 0, pitch: 14, fov: 52 },
  { eye: [0, LEVEL - 4, 21], yaw: 0, pitch: 0, fov: 52 },
  { eye: [0, LEVEL - 6, 27], yaw: 0, pitch: 4, fov: 52 },
  { eye: [0, 11, 27], yaw: 0, pitch: 24, fov: 52 },
  { eye: [-18.5, 4.5, 135], yaw: 0, pitch: 12, fov: 52 },
];
/** 章の間で、カメラが高く回りこむ高さ（崖のうさぎや、街の屋根にぶつからないように） */
const ARC = [6.5, 2.5, 0, 0, 7];
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export interface View { eye: Vector3; yaw: number; pitch: number; fov: number }
export const freshView = (): View => ({ eye: new Vector3(), yaw: 0, pitch: 0, fov: 42 });
export function viewAt(p: number, slim: boolean, out: View) {
  const stops = slim ? SLIM_STOPS : WIDE_STOPS, i = Math.min(stops.length - 2, Math.floor(p)), t = p - i, k = t * t * (3 - 2 * t), [a, b] = [stops[i], stops[i + 1]];
  out.eye.set(mix(a.eye[0], b.eye[0], k), mix(a.eye[1], b.eye[1], k) + ARC[i] * Math.sin(k * Math.PI), mix(a.eye[2], b.eye[2], k));
  out.yaw = mix(a.yaw, b.yaw, k); out.pitch = mix(a.pitch, b.pitch, k) - ARC[i] * 0.7 * Math.sin(k * Math.PI); out.fov = mix(a.fov, b.fov, k);
}
