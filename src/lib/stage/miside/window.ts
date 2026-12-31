import { type BufferGeometry, Group, Mesh, PlaneGeometry, ShaderMaterial, Shape, ExtrudeGeometry, SphereGeometry, type Texture, Vector2, CapsuleGeometry } from 'three';
import { bit, fuse, slab } from '../parts';
import type { Looks } from './looks';
import { trimming } from './shell';
import { C, HEARTS, PANE, ROD, seen, tint, TRUE } from './tones';

/** 窓の外の空：上・真ん中・下の色と、雲の色。star は、星と月の出る濃さ */
export interface Sky { top: string; mid: string; low: string; cloud: string; star: number; power: number }
export const SKIES: Record<'morning' | 'noon' | 'dusk' | 'night', Sky> = {
  morning: { top: '#9fd0f3', mid: '#f7d6e2', low: '#ffe6cd', cloud: '#fffaf6', star: 0, power: 1.12 }, noon: { top: '#7dc0f0', mid: '#bfe2f8', low: '#fbeee4', cloud: '#ffffff', star: 0, power: 1.15 },
  dusk: { top: '#8a6cb6', mid: '#ee8a96', low: '#ffc583', cloud: '#ffd8c6', star: 0.1, power: 1.12 }, night: { top: '#171d4c', mid: '#30316f', low: '#6a4b8e', cloud: '#57559a', star: 1, power: 1.0 },
};
/** 心の形の板 */
export function heartShape(size: number, thick: number) { const s = new Shape(), k = size; s.moveTo(0, -0.52 * k); s.bezierCurveTo(-0.16 * k, -0.36 * k, -0.56 * k, -0.10 * k, -0.56 * k, 0.18 * k); s.bezierCurveTo(-0.56 * k, 0.50 * k, -0.14 * k, 0.58 * k, 0, 0.28 * k); s.bezierCurveTo(0.14 * k, 0.58 * k, 0.56 * k, 0.50 * k, 0.56 * k, 0.18 * k); s.bezierCurveTo(0.56 * k, -0.10 * k, 0.16 * k, -0.36 * k, 0, -0.52 * k); return new ExtrudeGeometry(s, { depth: thick * 0.4, bevelEnabled: true, bevelThickness: thick * 0.3, bevelSize: thick * 0.42, bevelSegments: 4, curveSegments: 14 }); }

/** 窓：枠・下の棚・カーテンの棒と、外の景色。景色は、空の絵か、作品の絵 */
/** 外の景色を描いた板の、窓の面からの遠さ（m） */
export const BACK = 0.17;
export function windows(looks: Looks) {
  const all = new Group(), put = (look: Mesh['material'], ...parts: BufferGeometry[]) => { const one = new Mesh(fuse(parts), look); one.castShadow = one.receiveShadow = true; all.add(one); return one; }, { x, y, w, h } = PANE, CASE: [number, number][] = [[0.004, 0], [0.018, 0.004], [0.022, 0.014], [0.022, 0.050], [0.032, 0.058], [0.034, 0.074], [0.026, 0.082], [0.0, 0.086]];
  const side = (long: number, at: [number, number], turn: number) => bit(trimming(CASE, long).rotateZ(turn), C.paint, { at: [at[0], at[1], 0.0] }, 0.46);
  put(looks.paint, side(w + 0.17, [x, y + h / 2], 0), side(h + 0.02, [x - w / 2, y], Math.PI / 2), side(h + 0.02, [x + w / 2, y], -Math.PI / 2), bit(slab(w + 0.34, 0.042, 0.215, 0.012), C.paint, { at: [x, y - h / 2 - 0.021, 0.010] }, 0.5), bit(slab(w + 0.22, 0.060, 0.040, 0.010), C.paint, { at: [x, y - h / 2 - 0.072, 0.020] }, 0.46),
    // 抜いた所の、内側の縁と、細い桟
    bit(slab(w + 0.02, 0.014, 0.175, 0.004), '#fbf1ea', { at: [x, y + h / 2 + 0.003, -0.088] }, 0.4), ...[-1, 1].map(s => bit(slab(0.014, h, 0.175, 0.004), '#fbf1ea', { at: [x + s * (w / 2 + 0.003), y, -0.088] }, 0.4)));
  put(looks.metal, bit(new CapsuleGeometry(0.0135, w + 0.86, 6, 16).rotateZ(Math.PI / 2), C.brass, { at: [x, ROD.y, ROD.z] }, 0.80, 0.92), ...[-1, 1].flatMap(s => [bit(heartShape(0.066, 0.034), C.brass, { at: [x + s * (w / 2 + 0.475), ROD.y, ROD.z - 0.012] }, 0.80, 0.92), bit(new CapsuleGeometry(0.008, 0.11, 4, 10).rotateX(Math.PI / 2), C.brass, { at: [x + s * (w / 2 + 0.40), ROD.y - 0.006, ROD.z / 2] }, 0.78, 0.92), bit(new SphereGeometry(0.022, 14, 10), C.brass, { at: [x + s * (w / 2 + 0.40), ROD.y - 0.006, 0.006], size: [1, 1, 0.4] }, 0.78, 0.92)]));
  const own = { top: { value: tint('#fff') }, mid: { value: tint('#fff') }, low: { value: tint('#fff') }, cloud: { value: tint('#fff') }, star: { value: 0 }, power: { value: 1 }, picture: { value: null as Texture | null }, shown: { value: 0 }, time: { value: 0 }, size: { value: new Vector2(w, h) }, /** 作品の絵を置く四角（真ん中と、幅・高さ。窓の面より奥にあるので、その分だけ大きく、外へずらす） */ frame: { value: [0, 0, w, h] as number[] } };
  const view = new Mesh(new PlaneGeometry(w + 0.5, h + 0.5), new ShaderMaterial({ uniforms: own, vertexShader: 'varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec2 q; uniform vec3 top, mid, low, cloud; uniform vec2 size; uniform vec4 frame; uniform float star, power, shown, time; uniform sampler2D picture; ${HEARTS}
${TRUE}
float puff(vec2 p, float r) { return length(p) - r; }
// もこもこの雲 1 つ：丸を寄せ集めた形の、内側への深さ
float bank(vec2 p, float k) { float d = puff(p, 0.20 * k); d = min(d, puff(p - vec2(0.23, -0.05) * k, 0.16 * k)); d = min(d, puff(p + vec2(0.24, 0.06) * k, 0.15 * k)); d = min(d, puff(p - vec2(0.43, -0.10) * k, 0.10 * k)); d = min(d, puff(p + vec2(0.42, 0.10) * k, 0.09 * k)); return max(d, -(p.y + 0.15 * k)); }
void main() { vec2 u = q / size + 0.5; float k = clamp(u.y, 0.0, 1.0); vec3 c = mix(mix(low, mid, smoothstep(0.0, 0.52, k)), top, smoothstep(0.38, 1.05, k));
  // 雲は、印刷の網点で陰る（ほんものの空ではない、と分かるように）
  for (int i = 0; i < 4; i++) { float f = float(i), s = 1.15 - 0.18 * f; vec2 at = vec2(fract(0.17 + f * 0.39 + time * (0.0016 + 0.0006 * f)) * (size.x + 1.6) - (size.x + 1.6) / 2.0, size.y * (0.30 - 0.21 * f)); float d = bank(q - at, s); vec2 g = fract(q * mat2(0.7071, -0.7071, 0.7071, 0.7071) * 34.0) - 0.5; float shade = smoothstep(0.10, -0.14, (q.y - at.y) / s), dots = smoothstep(0.06, -0.06, length(g) - 0.62 * shade); c = mix(c, mix(cloud, mix(mid, top, 0.35), dots * 0.42), smoothstep(0.008, -0.008, d) * 0.94); }
  vec2 m = q - vec2(size.x * 0.27, size.y * 0.24); float moon = smoothstep(0.004, -0.004, length(m) - 0.155), bite = smoothstep(0.004, -0.004, length(m - vec2(0.062, 0.030)) - 0.128); c = mix(c, vec3(1.0, 0.95, 0.84), star * moon * (1.0 - bite)); c += star * vec3(0.30, 0.28, 0.46) * 0.42 * exp(-length(m) * 3.0);
  vec2 cell = floor(q * 6.5), f2 = fract(q * 6.5) - 0.5; float seed = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5), tw = 0.7 + 0.3 * sin(time * (0.6 + seed) + seed * 40.0); vec2 o = vec2(fract(seed * 17.0), fract(seed * 91.0)) * 0.6 - 0.3; vec2 z = abs(f2 - o); float spark = max(0.0, 1.0 - (z.x + z.y) * 22.0) + 0.5 * max(0.0, 1.0 - length(z) * 30.0); c += star * step(0.45, seed) * spark * tw * vec3(0.95, 0.92, 1.0) * step(0.25, u.y);
  if (shown > 0.001) c = mix(c, texture2D(picture, clamp((q - frame.xy) / frame.zw + 0.5, 0.0, 1.0)).rgb, shown); gl_FragColor = vec4(back(min(c, 1.0)) * mix(power, 1.0, shown), 1.0); }` })); view.position.set(x, y, -BACK); all.add(view);
  // 日の光が、窓からだけ入るように、外の景色は、影を落とさない
  view.castShadow = false;
  return { all, own, sky(a: Sky, b: Sky = a, k = 0) { own.top.value.copy(seen(a.top)).lerp(seen(b.top), k); own.mid.value.copy(seen(a.mid)).lerp(seen(b.mid), k); own.low.value.copy(seen(a.low)).lerp(seen(b.low), k); own.cloud.value.copy(seen(a.cloud)).lerp(seen(b.cloud), k); own.star.value = a.star + (b.star - a.star) * k; own.power.value = a.power + (b.power - a.power) * k; }, drop() { all.traverse(one => { if (one instanceof Mesh) (one.geometry as BufferGeometry).dispose(); }); (view.material as ShaderMaterial).dispose(); } };
}
export type Windows = ReturnType<typeof windows>;
