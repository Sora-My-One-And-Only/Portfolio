import { link, NOISE } from '../../finale/gl';
import type { Rgb } from './air';
import type { Pose } from './poses';
import type { Fit } from './wood';

type Spot = [number, number];
/** 1 コマ分の、うさぎの置き方。at：足の下（場所の座標）、size：背の高さ、face：右向き 1・左向き -1 */
export interface Stance { pose: Pose; at: Spot; size: number; face: number; /** 光の玉になる強さ */ ball: number; see: number }
const JOINTS = 8, LONG = 0.62;
/** 重ねる順。奥の手足から */
const [FAR_ARM, FAR_LEG, TAIL, EAR, BODY, NEAR_LEG, BOW, NEAR_ARM] = [0, 1, 2, 3, 4, 5, 6, 7];

const VERTEX = `#version 300 es
uniform vec4 box, seat; uniform vec3 fit; out vec2 w; void main() { vec2 c = vec2(gl_VertexID % 2, gl_VertexID / 2); w = mix(box.xy, box.zw, c); vec2 s = seat.xy + w * seat.zw; gl_Position = vec4(s.x / fit.x, (s.y - fit.z) / fit.y, 0.0, 1.0); }`;
const FRAGMENT = `#version 300 es
precision highp float; in vec2 w; out vec4 o; uniform vec4 bones[80], face, mood; uniform int many; uniform float px; uniform vec3 tint;
${NOISE}
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float bar(vec2 p, vec2 a, vec2 b) { vec2 e = b - a; return length(p - a - e * clamp(dot(p - a, e) / dot(e, e), 0.0, 1.0)); }
vec3 col; float cov, all;
void layer(float d, float part) { float a = smoothstep(px, -px, d); col *= mix(vec3(1.0), vec3(0.50, 0.64, 1.0), 0.66 * exp(-max(d, 0.0) * 34.0) * step(3.5, part)); vec3 c = mix(vec3(0.62, 0.78, 1.0), vec3(1.0), smoothstep(0.0, 0.026, -d)); if (part < 1.5) c *= vec3(0.62, 0.76, 1.0); else if (part < 2.5) c *= vec3(0.90, 0.95, 1.0); col = mix(col, c * tint, a); cov = max(cov, a); all = min(all, d); }
void main() { col = vec3(0.0); cov = 0.0; all = 9.0; float d = 9.0, part = -1.0; vec2 p;
  for (int i = 0; i < many; i++) { vec4 A = bones[i * 2], B = bones[i * 2 + 1]; if (B.z != part) { if (part >= 0.0) layer(d, part); d = 9.0; part = B.z; }
    vec2 e = A.zw - A.xy, v = w - A.xy; float L = max(length(e), 0.0001), t = clamp(dot(v, e) / (L * L), 0.0, 1.0), k = length(v - e * t) - mix(B.x, B.y, t);
    // 耳は、筆のあと：先へ行くほど、筋に割れる
    if (part > 2.9 && part < 3.1) { float u = B.w + t / 7.0, s = (e.x * v.y - e.y * v.x) / L, r = max(mix(B.x, B.y, t), 0.004); k += r * 1.5 * smoothstep(0.30, 1.0, u) * smoothstep(0.50, 0.24, noise(vec2(s * 70.0 + floor(B.w * 0.01) * 9.0, u * 2.2))) + 0.004 * noise(vec2(u * 22.0, 3.0)); d = min(d, k); } else d = smin(d, k, part > 3.9 && part < 4.1 ? 0.050 : 0.022); }
  layer(d, part);
  // 頭：太い筆でひと回しした輪と、深い藍色の顔、縫い目の目
  p = w - face.xy; float c = cos(mood.x), s = sin(mood.x), an; p = vec2(c * p.x + s * p.y, c * p.y - s * p.x); an = atan(p.y, p.x); float R = 0.228 + 0.007 * noise(vec2(an * 2.0 + 9.0, 1.0)), e1 = length(p * vec2(0.97, 1.02)) - R; layer(e1, 5.0);
  vec2 q = p - vec2(face.z * 0.044, face.w * 0.028 + 0.004); float e2 = length(q * vec2(1.01, 0.96)) - 0.166 - 0.008 * noise(vec2(an * 3.0, 5.0)), a2 = smoothstep(px, -px, e2); col = mix(col, mix(vec3(0.135, 0.085, 0.40), vec3(0.060, 0.030, 0.205), smoothstep(-0.10, 0.08, q.y)), a2);
  float ring = noise(vec2(an * 1.6 + 2.0, (length(p) - 0.14) * 90.0)); col = mix(col, vec3(0.62, 0.74, 1.0), 0.55 * smoothstep(0.62, 0.86, ring) * smoothstep(px, -px, e1) * (1.0 - a2));
  for (int i = 0; i < 2; i++) { vec2 g = q - vec2((float(i) - 0.5) * 0.136 + face.z * 0.030, face.w * 0.026 - 0.006); g.y /= mix(1.0, 0.16, mood.y); float x = min(bar(g, vec2(-0.027, -0.027), vec2(0.027, 0.027)), bar(g, vec2(-0.027, 0.027), vec2(0.027, -0.027))) - 0.0108; col = mix(col, vec3(1.0), a2 * smoothstep(px, -px, x)); col += a2 * vec3(0.36, 0.40, 0.90) * exp(-max(x, 0.0) * 46.0) * 0.55; }
  // 蝶ネクタイの、橙色の火種
  p = w - vec2(mood.z, mood.w); float f = length(p); col = mix(col, vec3(1.0, 0.70, 0.32), smoothstep(0.040, 0.026, f)); col += vec3(1.0, 0.42, 0.10) * exp(-f * 24.0) * 0.55;
  vec3 halo = vec3(0.34, 0.52, 1.0) * (0.62 * exp(-max(all, 0.0) * 13.0) + 0.26 * exp(-max(all, 0.0) * 3.8)); vec2 b = smoothstep(vec2(0.0), vec2(0.35), min(w - vec2(-1.45, -0.95), vec2(1.45, 2.05) - w)); halo *= b.x * b.y;
  o = vec4(col * cov + halo * (1.0 - cov), cov); }`;

export function hare(gl: WebGL2RenderingContext) {
  const program = link(gl, VERTEX, FRAGMENT), bones = new Float32Array(80 * 4); const kept = new Map<number, { ears: Spot[][]; seat: Spot }>();
  const turn = ([x, y]: Spot, a: number): Spot => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)], add = (a: Spot, b: Spot): Spot => [a[0] + b[0], a[1] + b[1]];
  /** 2 本の骨で、a から b へ届かせる。bend：ひじ・ひざの出る向き */
  const joint = (a: Spot, b: Spot, l1: number, l2: number, bend: number): [Spot, Spot] => { let [dx, dy] = [b[0] - a[0], b[1] - a[1]]; const far = Math.max(0.001, Math.hypot(dx, dy)), d = Math.min(far, (l1 + l2) * 0.999); [dx, dy] = [dx / far, dy / far]; const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)) * bend; return [[a[0] + dx * k - dy * h, a[1] + dy * k + dx * h], [a[0] + dx * d, a[1] + dy * d]]; };
  return {
    ready: program.ready,
    /** 耳を、もう一度、整った形から始める（遠くへ飛んだとき） */
    reset() { kept.clear(); },
    /** scr：場所の座標を、画面の位置へ */
    draw({ pose, at, size, face, see }: Stance, scr: (at: Spot) => Spot, fit: Fit, unit: number, dt: number, time: number, tint: Rgb, key = 0) {
      const list: number[] = [], put = (a: Spot, b: Spot, ra: number, rb: number, part: number, u = 0) => list.push(a[0], a[1], b[0], b[1], ra, rb, part, u);
      const mid: Spot = [0, 0.44], spin = (p: Spot): Spot => (pose.spin ? add(turn(add(p, [-mid[0], -mid[1]]), pose.spin), mid) : p), hip: Spot = [pose.hip[0], pose.hip[1] * 0.86], chest = add(hip, turn([0, 0.165], -pose.lean)), neck = add(chest, turn([0, 0.070], -pose.lean * 0.7)), head = add(add(chest, turn([0, 0.278], -pose.lean * 0.6)), pose.head);
      pose.hands.forEach((hand, i) => { const part = i ? NEAR_ARM : FAR_ARM, root = add(chest, turn([i ? 0.025 : -0.03, 0.015], -pose.lean)), [elbow, end] = joint(root, add(chest, [hand[0] * 0.92, hand[1] * 0.86]), 0.118, 0.112, -1); put(spin(root), spin(elbow), 0.037, 0.031, part); put(spin(elbow), spin(end), 0.031, 0.040, part); });
      pose.feet.forEach(([x, y, tilt], i) => { const part = i ? NEAR_LEG : FAR_LEG, root = add(hip, turn([i ? 0.035 : -0.035, -0.02], -pose.lean * 0.5)), [knee, end] = joint(root, [x, y + 0.02], 0.134, 0.118, 1); put(spin(root), spin(knee), 0.070, 0.050, part); put(spin(knee), spin(end), 0.050, 0.039, part); put(spin(end), spin(add(end, turn([0.092, -0.010], -tilt))), 0.045, 0.037, part); });
      put(spin(add(hip, [-0.105, 0.0])), spin(add(hip, [-0.135, 0.02])), 0.052, 0.058, TAIL); put(spin(hip), spin(chest), 0.104, 0.080, BODY); put(spin(chest), spin(neck), 0.080, 0.058, BODY);
      for (const side of [-1, 1]) put(spin(neck), spin(add(neck, [side * 0.088, 0.020 + 0.006 * Math.sin(time * 5 + side)])), 0.014, 0.036, BOW);
      // 耳：根もとは頭に付き、先へ行くほど遅れてついてくる
      const world = (p: Spot): Spot => { const s = spin(p); return [at[0] + s[0] * face * size, at[1] + s[1] * size]; }, back = (p: Spot): Spot => [(p[0] - at[0]) / size * face, (p[1] - at[1]) / size], old = kept.get(key), fresh = !old || Math.hypot(at[0] - old.seat[0], at[1] - old.seat[1]) > size * 6 || dt === 0, ears = old?.ears ?? [0, 1].map(() => Array.from({ length: JOINTS }, () => [0, 0] as Spot)); kept.set(key, { ears, seat: [...at] });
      ears.forEach((ear, i) => {
        const side = i ? 1 : -1, [lay, wing] = pose.ears, tilt = -pose.nod - pose.lean * 0.4; ear[0] = world(add(head, turn([side * 0.098 - 0.01, 0.176], tilt)));
        for (let k = 1; k < JOINTS; k++) { const u = k / (JOINTS - 1), curl = Math.PI / 2 + lay * (0.35 + u * 1.25) - side * (0.16 + 0.10 * u) + (i ? -0.10 : 0.18) * u + 0.07 * Math.sin(time * 1.5 + i * 2 + u * 2.4) * (0.3 + u), spread = side > 0 ? 0.22 - 0.55 * u + 0.10 * Math.sin(time * 2.6) : Math.PI - 0.22 + 0.55 * u - 0.10 * Math.sin(time * 2.6), a = (curl + (spread - curl) * wing) + tilt * (1 - wing) + pose.spin, step = LONG / (JOINTS - 1) * size, goal: Spot = [ear[k - 1][0] + Math.cos(a) * step * face, ear[k - 1][1] + Math.sin(a) * step], r = fresh ? 1 : 1 - Math.exp(-dt * (30 / (1 + k * 0.75)));
          const [x, y] = [ear[k][0] + (goal[0] - ear[k][0]) * r, ear[k][1] + (goal[1] - ear[k][1]) * r], far = Math.max(1e-5, Math.hypot(x - ear[k - 1][0], y - ear[k - 1][1])), l = Math.min(far, step * 1.12); ear[k] = [ear[k - 1][0] + (x - ear[k - 1][0]) / far * l, ear[k - 1][1] + (y - ear[k - 1][1]) / far * l]; }
        for (let k = 0; k < JOINTS - 1; k++) { const thick = (u: number) => (0.030 + 0.034 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.10))) * (u > 0.72 ? 1 - ((u - 0.72) / 0.28) ** 2 * 0.86 : 1); put(back(ear[k]), back(ear[k + 1]), thick(k / 7), thick((k + 1) / 7), EAR + i * 0.001, k / 7); }
      });
      const many = list.length / 8, order = Array.from({ length: many }, (_, i) => i).sort((a, b) => list[a * 8 + 6] - list[b * 8 + 6] || a - b); order.forEach((from, i) => bones.set(list.slice(from * 8, from * 8 + 8), i * 8));
      const at2 = program.use(), [sx, sy] = scr(at), h = spin(head), spark = spin(add(neck, [0, 0.012])); gl.uniform4f(at2('box'), -1.45, -0.95, 1.45, 2.05); gl.uniform4f(at2('seat'), sx, sy, size * face, size); gl.uniform3f(at2('fit'), ...fit); gl.uniform4fv(at2('bones'), bones); gl.uniform1i(at2('many'), many);
      gl.uniform4f(at2('face'), h[0], h[1], ...turn(pose.look, 0)); gl.uniform4f(at2('mood'), -pose.nod - pose.lean * 0.25 + pose.spin, pose.blink, spark[0], spark[1]); gl.uniform1f(at2('px'), 1.5 / (size * unit)); gl.uniform3f(at2('tint'), tint[0] * see, tint[1] * see, tint[2] * see); gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return { head: world(head), chest: world(chest), top: world(add(head, [0, 0.26])) };
    },
  };
}
export type Hare = ReturnType<typeof hare>;
