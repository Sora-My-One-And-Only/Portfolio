import { HalfFloatType, LinearFilter, type Matrix4, type PerspectiveCamera, type Texture, Vector2, WebGLRenderTarget, type WebGLRenderer } from 'three';
import { screen } from './glow';

/** 奥行きから、その点までの場所を求める */
const SPOT = 'uniform sampler2D depth; uniform mat4 back; vec3 spot(vec2 at) { vec4 p = back * vec4(vec3(at, texture2D(depth, at).r) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }';
/**
 * 物と物の間・すき間・床に触れる所の、陰り。奥行きだけを見て、まわりにどれだけ物があるかを数える。
 * 半分の大きさで数えてから、面の境目を残してならす（ざらつきを残さない）。できた絵は R が明るさ、G が奥行き
 */
export function nook({ reach = 0.32, power = 1, taps = 14 }: { /** まわりを見る広さ（m） */ reach?: number; power?: number; taps?: number } = {}) {
  const board = screen(), [raw, half, done] = [0, 1, 2].map(() => new WebGLRenderTarget(4, 4, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false }));
  const count = board.look(`${SPOT} uniform vec2 px; uniform float unit, wide; void main() { vec3 p = spot(vUv); if (texture2D(depth, vUv).r > 0.99999) { gl_FragColor = vec4(1.0, 9999.0, 0.0, 1.0); return; }
vec3 r = spot(vUv + vec2(px.x, 0.0)) - p, l = p - spot(vUv - vec2(px.x, 0.0)), u = spot(vUv + vec2(0.0, px.y)) - p, d = p - spot(vUv - vec2(0.0, px.y)), n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(d.z) ? u : d)); float size = min(0.16, ${reach.toFixed(3)} * unit / -p.z), turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853, sum = 0.0;
for (int i = 0; i < ${taps}; i++) { float k = (float(i) + 0.5) / ${taps.toFixed(1)}, a = turn + k * 31.4; vec3 q = spot(vUv + vec2(cos(a) * wide, sin(a)) * size * k) - p; float far = dot(q, q), f = max(${(reach * reach).toFixed(5)} - far, 0.0); sum += f * f * f * max(0.0, (dot(q, n) - 0.004 - 0.0016 * -p.z) / (far + 0.0004)); }
gl_FragColor = vec4(pow(max(0.0, 1.0 - sum * ${(5 / (reach ** 6 * taps) * reach * 0.9).toExponential(5)}), ${power.toFixed(2)}), -p.z, 0.0, 1.0); }`, { depth: { value: null }, back: { value: null }, px: { value: new Vector2() }, unit: { value: 1 }, wide: { value: 1 } });
  const calm = board.look('uniform sampler2D from; uniform vec2 px; void main() { vec2 here = texture2D(from, vUv).rg; float sum = here.r * 1.4, all = 1.4; for (int i = -4; i <= 4; i++) { if (i == 0) continue; vec2 one = texture2D(from, vUv + px * float(i)).rg; float w = (1.0 - abs(float(i)) * 0.16) * max(0.0, 1.0 - abs(one.g - here.g) / (0.05 + here.g * 0.02)); sum += one.r * w; all += w; } gl_FragColor = vec4(sum / all, here.g, 0.0, 1.0); }', { from: { value: null }, px: { value: new Vector2() } });
  return {
    texture: done.texture,
    size(w: number, h: number) { [raw, half, done].forEach(one => one.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1))); (count.uniforms.px.value as Vector2).set(1 / w, 1 / h); },
    draw(renderer: WebGLRenderer, depth: Texture, eye: PerspectiveCamera) {
      const { uniforms: u } = count; u.depth.value = depth; u.back.value = eye.projectionMatrixInverse as Matrix4; u.unit.value = eye.projectionMatrix.elements[5] / 2; u.wide.value = raw.height / raw.width; board.pass(renderer, count, raw);
      calm.uniforms.from.value = raw.texture; (calm.uniforms.px.value as Vector2).set(1 / raw.width, 0); board.pass(renderer, calm, half); calm.uniforms.from.value = half.texture; (calm.uniforms.px.value as Vector2).set(0, 1 / raw.height); board.pass(renderer, calm, done);
    },
    drop() { [raw, half, done].forEach(one => one.dispose()); [count, calm].forEach(one => one.dispose()); board.drop(); },
  };
}
export type Nook = ReturnType<typeof nook>;
