import { BufferAttribute, BufferGeometry, Color, type Matrix4, Vector3 } from 'three';
import { clamp, mix } from '../maths';
import { ARMS, LIP, RINGS, ROWS, type Shape, type V3 } from './skin';

/** 皮の、いまの置き方 */
export interface Fit {
  /** 丸まっている形（口の閉じた形と、大きく開いた形）と、その置き場所 */ ball: Shape; gape: Shape; open: number; at: Matrix4;
  /** 包んでいる物と、その置き場所。grip は 0 で丸いまま・1 で貼りついている、cover は、口の縁がどこまで滑ってきたか */ thing: Shape; on: Matrix4; grip: number; cover: number;
  /** 皮を伝う、ゆれ（大きさ m・進み・波の数）と、押されたくぼみ */ wave: [number, number, number]; dent: { at: Vector3; deep: number; wide: number };
  /** 灯りを含んでいるとき・ふくらみ */ swell: number;
}
const N = ROWS * ARMS + 1, ease = (x: number) => x * x * (3 - 2 * x);
/** 皮が、物に貼りついている度合い。口の縁（s = 1）が先で、背中は、あとから */
const clings = (grip: number, s: number) => ease(clamp(grip * 1.7 - (1 - s) * 0.7));
/** もちの体。毎コマ、網の点をぜんぶ動かして、向きも付け直す（6 千点なので、端末の計算で足りる） */
export function body() {
  const shape = new BufferGeometry(), at = new Float32Array(N * 3), face = new Float32Array(N * 3), tone = new Float32Array(N * 3), index: number[] = [], spot = new Float32Array(N * 2);
  for (let i = 0; i < ROWS - 1; i++) for (let j = 0; j < ARMS; j++) { const k = (j + 1) % ARMS, [a, b, c, d] = [i * ARMS + j, (i + 1) * ARMS + j, i * ARMS + k, (i + 1) * ARMS + k]; index.push(a, b, c, c, b, d); }
  for (let j = 0; j < ARMS; j++) index.push((ROWS - 1) * ARMS + j, N - 1, (ROWS - 1) * ARMS + ((j + 1) % ARMS));
  for (let i = 0; i < ROWS; i++) for (let j = 0; j < ARMS; j++) spot.set([j / ARMS, i / RINGS], (i * ARMS + j) * 2);
  shape.setAttribute('position', new BufferAttribute(at, 3)); shape.setAttribute('normal', new BufferAttribute(face, 3)); shape.setAttribute('color', new BufferAttribute(tone, 3)); shape.setAttribute('uv', new BufferAttribute(spot, 2)); shape.setIndex(index);
  const under = new Color(), rings = new Float32Array((RINGS + 1) * ARMS * 3), v = new Vector3(), w = new Vector3();
  /** 網の上の 1 点の、番号（扇は、ひと回りして戻る） */
  const id = (i: number, j: number) => (i * ARMS + ((j % ARMS) + ARMS) % ARMS) * 3;
  function normals(rows: number) {
    for (let i = 0; i < rows; i++) {
      const row = i * ARMS, u0 = Math.max(0, i - 1) * ARMS, d0 = Math.min(rows - 1, i + 1) * ARMS;
      for (let j = 0; j < ARMS; j++) {
        const o = (row + j) * 3, u = (u0 + j) * 3, d = (d0 + j) * 3, l = (row + (j ? j - 1 : ARMS - 1)) * 3, r = (row + (j < ARMS - 1 ? j + 1 : 0)) * 3, ax = at[d] - at[u], ay = at[d + 1] - at[u + 1], az = at[d + 2] - at[u + 2], bx = at[r] - at[l], by = at[r + 1] - at[l + 1], bz = at[r + 2] - at[l + 2];
        const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, n = Math.sqrt(x * x + y * y + z * z) || 1; face[o] = x / n; face[o + 1] = y / n; face[o + 2] = z / n;
      }
    }
    // 背中のまんなかは、1 点に集まっているので、となりの環の向きを、ならして使う
    v.set(0, 0, 0); for (let j = 0; j < ARMS; j++) v.x += face[id(1, j)], v.y += face[id(1, j) + 1], v.z += face[id(1, j) + 2]; v.normalize(); for (let j = 0; j < ARMS; j++) face.set([v.x, v.y, v.z], id(0, j));
  }
  /** 網の途中の点を、なめらかに読む：i は環、a は扇の角度 */
  function read(from: Float32Array, i: number, a: number, out: Vector3) {
    const f = ((((a / (Math.PI * 2)) * ARMS) % ARMS) + ARMS) % ARMS, j = Math.floor(f), k = f - j, n = clamp(i, 0, ROWS - 1.001), r = Math.floor(n), s = n - r; let o = 0; const got = [0, 0, 0];
    for (const [ri, wi] of [[r, 1 - s], [r + 1, s]]) for (const [ji, wj] of [[j, 1 - k], [j + 1, k]]) { o = id(ri, ji); for (let q = 0; q < 3; q++) got[q] += from[o + q] * wi * wj; } return out.fromArray(got);
  }
  function fit({ ball, gape, open, at: put, thing, on, grip, cover, wave, dent, swell }: Fit) {
    const [m, q] = [put.elements, on.elements], lip = mix(mix(ball.wrap.lip, gape.wrap.lip, open), thing.wrap.lip, grip); under.set(thing.wrap.under);
    for (let i = 0; i <= RINGS; i++) {
      // 口の縁が先に貼りつき、背中のふくらみは、あとから薄くなる
      const s = i / RINGS, hold = clings(grip, s), row = Math.min(RINGS - 0.0001, i * cover), low = Math.floor(row), k = row - low;
      for (let j = 0; j < ARMS; j++) {
        const o = (i * ARMS + j) * 3; let [x, y, z] = [0, 0, 0];
        if (hold < 1) { const [a, b, c] = [mix(ball.at[o], gape.at[o], open), mix(ball.at[o + 1], gape.at[o + 1], open), mix(ball.at[o + 2], gape.at[o + 2], open)]; x = (m[0] * a + m[4] * b + m[8] * c + m[12]) * (1 - hold); y = (m[1] * a + m[5] * b + m[9] * c + m[13]) * (1 - hold); z = (m[2] * a + m[6] * b + m[10] * c + m[14]) * (1 - hold); }
        if (hold > 0) { const [p, n] = [(low * ARMS + j) * 3, ((low + 1) * ARMS + j) * 3], [a, b, c] = [mix(thing.at[p], thing.at[n], k), mix(thing.at[p + 1], thing.at[n + 1], k), mix(thing.at[p + 2], thing.at[n + 2], k)]; x += (q[0] * a + q[4] * b + q[8] * c + q[12]) * hold; y += (q[1] * a + q[5] * b + q[9] * c + q[13]) * hold; z += (q[2] * a + q[6] * b + q[10] * c + q[14]) * hold; }
        rings[o] = x; rings[o + 1] = y; rings[o + 2] = z;
      }
    }
    at.set(rings); for (let i = RINGS + 1; i < ROWS; i++) at.copyWithin(id(i, 0), id(RINGS, 0), id(RINGS, 0) + ARMS * 3); normals(RINGS + 1);
    // ふくらみ・ゆれ・押された所は、面の向きに動かす
    for (let i = 0; i <= RINGS; i++) for (let j = 0; j < ARMS; j++) {
      const o = (i * ARMS + j) * 3, s = i / RINGS, pull = swell + wave[0] * Math.sin(wave[1] - s * wave[2]) * Math.sin(Math.min(1, s * 1.15) * Math.PI) + lip * 0.55 * ease(clamp((s - 0.86) / 0.14)), d2 = dent.deep ? (at[o] - dent.at.x) ** 2 + (at[o + 1] - dent.at.y) ** 2 + (at[o + 2] - dent.at.z) ** 2 : 99, press = dent.deep * (Math.exp(-d2 / dent.wide ** 2) - 0.30 * Math.exp(-d2 / (dent.wide * 1.9) ** 2)), k = pull - press;
      at[o] += face[o] * k; at[o + 1] += face[o + 1] * k; at[o + 2] += face[o + 2] * k; tone[o] = clings(grip, s) * (0.25 + 0.75 * (1 - Math.abs(s - 0.5) * 1.2)); tone[o + 1] = 0; tone[o + 2] = clamp(press * 6);
    }
    // くちびる：縁から内がわへ、丸く巻きこむ
    for (let j = 0; j < ARMS; j++) {
      const o = id(RINGS, j), b = id(RINGS - 1, j); v.set(at[o] - at[b], at[o + 1] - at[b + 1], at[o + 2] - at[b + 2]); w.set(face[b], face[b + 1], face[b + 2]); v.addScaledVector(w, -v.dot(w)).normalize();
      for (let l = 1; l <= LIP; l++) { const a = Math.min(1.12, l / (LIP - 1)) * Math.PI, deep = l === LIP ? 2.6 : 0, p = id(RINGS + l, j), [n, t] = [(Math.cos(a) - 1) * lip * (l === LIP ? 1.05 : 1), Math.sin(a) * lip * 1.15 - deep * lip]; at[p] = at[o] + w.x * n + v.x * t; at[p + 1] = at[o + 1] + w.y * n + v.y * t; at[p + 2] = at[o + 2] + w.z * n + v.z * t; tone[p] = 0; tone[p + 1] = ease(clamp((l - 2.5) / 3)); tone[p + 2] = 0; }
    }
    // 口の奥：丸いときだけ見える、暗いふた
    v.set(0, 0, 0); for (let j = 0; j < ARMS; j += 4) { const o = id(ROWS - 1, j); v.x += at[o]; v.y += at[o + 1]; v.z += at[o + 2]; } v.multiplyScalar(4 / ARMS); const c: V3 = ball.wrap.heart; w.set(m[0] * c[0] + m[4] * c[1] + m[8] * c[2] + m[12], m[1] * c[0] + m[5] * c[1] + m[9] * c[2] + m[13], m[2] * c[0] + m[6] * c[1] + m[10] * c[2] + m[14]); v.lerp(w, 0.5); if (grip > 0) { const h = thing.wrap.heart; w.set(...h).applyMatrix4(on); v.lerp(w, grip); } at.set([v.x, v.y, v.z], (N - 1) * 3); tone.set([0, 1.6, 0], (N - 1) * 3);
    // 中の見える物（電話ボックス）もあるので、含み始めたら、ふたは描かない
    shape.setDrawRange(0, grip > 0.22 ? index.length - ARMS * 3 : Infinity); normals(ROWS); w.copy(v).multiplyScalar(-1); face.set([0, 0, 1], (N - 1) * 3);
    for (const name of ['position', 'normal', 'color']) shape.attributes[name].needsUpdate = true;
  }
  /** 目の置き場所。丸い体の上の所と、包んだ物の上の所を、まっすぐ結んで、いまの皮の、いちばん近い所へ寄せる（網の番号のままで結ぶと、幅の広い肩を回って、横へ流れてしまう）。hold は、包んだ物の側へ寄っている度合い */
  function seat({ ball, gape, open, at: put, thing, on }: Pick<Fit, 'ball' | 'gape' | 'open' | 'at' | 'thing' | 'on'>, side: number, hold: number, place: Vector3, out: Vector3) {
    read(ball.at, ball.eyes[0] * RINGS, side * ball.eyes[1], v); read(gape.at, gape.eyes[0] * RINGS, side * gape.eyes[1], w); v.lerp(w, open).applyMatrix4(put); read(thing.at, thing.eyes[0] * RINGS, side * thing.eyes[1], w); v.lerp(w.applyMatrix4(on), hold);
    place.set(0, 0, 0); out.set(0, 0, 0); let all = 0, near = 99, o = 0;
    for (let k = 0; k < RINGS * ARMS * 3; k += 3) if (face[k + 2] > 0) { const d = (at[k] - v.x) ** 2 + (at[k + 1] - v.y) ** 2 + (at[k + 2] - v.z) ** 2 * 0.3; if (d < near) { near = d; o = k; } if (d < 0.06) { const m = Math.exp(-d / 0.0045) * face[k + 2]; all += m; place.x += at[k] * m; place.y += at[k + 1] * m; place.z += at[k + 2] * m; out.x += face[k] * m; out.y += face[k + 1] * m; out.z += face[k + 2] * m; } }
    if (all > 0.02) place.divideScalar(all); else { place.fromArray(at, o); out.fromArray(face, o); } out.normalize();
  }
  return { shape, fit, seat, /** 皮の上の場所と向き */ spot(i: number, a: number, place: Vector3, out: Vector3) { read(at, i * RINGS, a, place); read(face, i * RINGS, a, out).normalize(); }, under };
}
export type Body = ReturnType<typeof body>;
