import type { BufferGeometry, Vector3Tuple } from 'three';
import type { Point } from './gate';
import { quad } from './quad';

const at = (from: Vector3Tuple, out: Vector3Tuple, up: Vector3Tuple, [u, v]: Point) => from.map((one, i) => one + out[i] * u + up[i] * v) as Vector3Tuple;
/** 決まった断面を、from から to まで、まっすぐに伸ばした飾り（巾木・回り縁・戸口の枠）。断面は、[壁からの出っぱり, up の向きの位置] の並び。out は、壁から出る向き。両端は、ふさがない（壁か、となりの飾りに当てる） */
export function moulding(profile: Point[], from: Vector3Tuple, to: Vector3Tuple, out: Vector3Tuple, up: Vector3Tuple, tint: string, gloss = 0.35): BufferGeometry[] {
  return profile.slice(1).map((b, i) => {
    const a = profile[i], four: Vector3Tuple[] = [at(from, out, up, a), at(to, out, up, a), at(to, out, up, b), at(from, out, up, b)], [p, q, r] = four, e = q.map((v, k) => v - p[k]), f = r.map((v, k) => v - q[k]), turn = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    // 表は、断面の並びの右手側（下から上へ並べたときの、壁から離れるほう）
    const face = [0, 1, 2].reduce((sum, k) => sum + turn[k] * (out[k] * (b[1] - a[1]) - up[k] * (b[0] - a[0])), 0); return quad(face < 0 ? [four[1], four[0], four[3], four[2]] : four, tint, gloss);
  });
}
/** 巾木：上の角を、ゆるく丸めた板 */
export const SKIRTING: Point[] = [[0.018, 0], [0.018, 0.112], [0.015, 0.126], [0.008, 0.138], [0.008, 0.150], [0, 0.156]];
/** 回り縁（天井との境）。上の端が 0 */
export const CORNICE: Point[] = [[0, -0.125], [0.012, -0.118], [0.014, -0.098], [0.032, -0.072], [0.060, -0.044], [0.088, -0.028], [0.092, -0.012], [0.105, 0]];
/** 戸口の枠：内側の角から、外へ向かって、2 段に高くなる */
export const CASING: Point[] = [[0.020, 0], [0.026, 0.008], [0.026, 0.072], [0.034, 0.080], [0.038, 0.100], [0.034, 0.118], [0.018, 0.124], [0, 0.126]];
