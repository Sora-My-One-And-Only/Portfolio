import { BufferAttribute, type BufferGeometry, Color, Mesh, ShaderMaterial, Shape, ShapeGeometry, UniformsLib, UniformsUtils, Vector2 } from 'three';
import { TRUE } from '../shades';
import type { Light } from './days';

/** 角の丸い、紙 1 枚。原点は、下の端のまんなか */
export function card(w: number, h: number, r = 0.12): BufferGeometry {
  const s = new Shape(), a = w / 2; s.moveTo(-a + r, 0); s.lineTo(a - r, 0); s.quadraticCurveTo(a, 0, a, r); s.lineTo(a, h - r); s.quadraticCurveTo(a, h, a - r, h); s.lineTo(-a + r, h); s.quadraticCurveTo(-a, h, -a, h - r); s.lineTo(-a, r); s.quadraticCurveTo(-a, 0, -a + r, 0);
  const one = new ShapeGeometry(s, 6), p = one.getAttribute('position'), uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) uv.set([p.getX(i) / w + 0.5, p.getY(i) / h], i * 2); one.setAttribute('uv', new BufferAttribute(uv, 2)); return one;
}
/** 紙の刷り：旅券（ひらいた 2 ページ。まんなかが、とじ目）・手紙・展示の壁の布・垂れ幕 */
const PRINTS = {
  pass: `float fold = abs(uv0.x - 0.5) * size.x; c *= mix(vec3(0.80, 0.76, 0.70), vec3(1.0), smoothstep(0.0, 0.34, fold)); vec2 g = q * 1.0; float a = sin(g.y * 7.5 + 1.8 * sin(g.x * 2.3)), b = sin(g.y * 7.5 + 2.1 + 1.8 * sin(g.x * 2.3 + 1.9)), web = line(a) + line(b); c = mix(c, vec3(0.70, 0.88, 0.79), 0.42 * min(1.0, web) * smoothstep(0.05, 0.5, fold)); vec2 e = min(uv0, 1.0 - uv0) * size; float edge = min(min(uv0.y, 1.0 - uv0.y) * size.y, min(e.x, fold)); c = mix(c, vec3(0.44, 0.74, 0.66), 0.75 * band(edge, 0.115, 0.012));`,
  letter: `float rule = abs(fract((uv0.y * size.y - 0.42) / 0.36) - 0.5) * 0.36; c = mix(c, vec3(0.86, 0.74, 0.58), 0.0 * rule); vec2 e = min(uv0, 1.0 - uv0) * size; float edge = min(e.x, e.y), stripe = fract((q.x + q.y) * 1.55); vec3 dye = stripe < 0.25 ? vec3(0.88, 0.46, 0.36) : stripe < 0.5 ? c : stripe < 0.75 ? vec3(0.36, 0.62, 0.66) : c; c = mix(c, dye, step(edge, 0.17)); vec2 s = (uv0 - vec2(0.5, 0.5)) * size; vec2 shell = fract(q * 0.62 + vec2(0.5 * mod(floor(q.y * 0.62), 2.0), 0.0)) - 0.5; float fan = length(shell * vec2(1.0, 1.15) + vec2(0.0, 0.10)); c = mix(c, vec3(0.90, 0.87, 0.76), 0.55 * smoothstep(0.19, 0.17, fan) * step(-0.13, shell.y) * smoothstep(-0.2, 0.6, sin(atan(shell.x, shell.y + 0.16) * 11.0)) * step(0.3, edge));`,
  felt: `vec2 g = q * vec2(1.35, 1.35); vec2 cell = fract(g + vec2(0.5 * mod(floor(g.y), 2.0), 0.0)) - 0.5; vec2 l = vec2(abs(cell.x), cell.y); float leaf_ = length(l - vec2(-0.115, 0.0)) - 0.20; c = mix(vec3(0.655, 0.835, 0.765), vec3(0.735, 0.885, 0.820), 0.75 * smoothstep(0.012, -0.012, leaf_)); vec2 e = min(uv0, 1.0 - uv0) * size; c *= 1.0 - 0.10 * smoothstep(0.35, 0.0, min(e.x, e.y));`,
  /** 板に塗った、生成り色の看板 */
  plank: `float seam = abs(fract(uv0.y * 2.0) - 0.5) * size.y; c = mix(c, c * vec3(0.93, 0.90, 0.83), 0.18 * (0.5 + 0.5 * sin(uv0.y * size.y * 46.0 + 1.4 * sin(q.x * 1.1 + uv0.y * 9.0)))); c *= 1.0 - 0.16 * smoothstep(0.016, 0.0, seam - 0.0) * step(0.2, abs(uv0.y - 0.5) < 0.4 ? 1.0 : 0.0);`,
  /** 絵の台紙 */
  mat: `c = vec3(0.985, 0.972, 0.935);`,
  cloth: `float hem = min(uv0.y, 1.0 - uv0.y) * size.y; c = mix(c, vec3(0.93, 0.62, 0.42), band(hem, 0.20, 0.045)); c = mix(c, vec3(0.42, 0.70, 0.62), band(hem, 0.34, 0.020)); c *= 1.0 - 0.05 * (0.5 + 0.5 * sin(q.x * 2.1 + 0.6 * sin(q.y)));`,
};
/**
 * 字の載る紙。昼も夜も、字が読めるように、光に関係なく、決まった明るさで塗る（夜は、灯りに照らされたような、少し暗い、あたたかい色）。
 * 色は、仕上げの曲線をほどいてから渡すので、画面の色と、ぴったり同じになる
 */
export function paper(kind: keyof typeof PRINTS, w: number, h: number) {
  const own = UniformsUtils.merge([UniformsLib.fog, { size: { value: new Vector2(w, h) }, dusk: { value: 0 }, base: { value: new Color(0.972, 0.944, 0.868) } }]), look = new ShaderMaterial({ fog: true, uniforms: own,
    vertexShader: '#include <common>\n#include <fog_pars_vertex>\nvarying vec2 uv0; void main() { uv0 = uv; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition; vFogDepth = -mvPosition.z; }',
    fragmentShader: `#include <common>\n#include <fog_pars_fragment>\nuniform vec2 size; uniform float dusk; uniform vec3 base; varying vec2 uv0; ${TRUE}
float line(float v) { float w = fwidth(v); return smoothstep(w * 1.4, 0.0, abs(v) - 0.05); } float band(float d, float at, float half_) { float w = fwidth(d); return smoothstep(w, -w, abs(d - at) - half_); }
void main() { vec3 c = base; vec2 q = (uv0 - vec2(0.5, 0.0)) * size; ${PRINTS[kind]} c = mix(c, c * vec3(0.955, 0.905, 0.815), dusk); gl_FragColor = vec4(back(c), 1.0);\n#include <fog_fragment>\n}` });
  return { look, set(now: Light) { own.dusk.value = Math.max(now.stars, now.lamp * 0.8); } };
}
export type Paper = ReturnType<typeof paper>;
/** 紙 1 枚の物 */
export function leafOf(kind: keyof typeof PRINTS, w: number, h: number, r?: number) { const print = paper(kind, w, h), all = new Mesh(card(w, h, r), print.look); return { all, set: print.set, drop() { all.geometry.dispose(); print.look.dispose(); } }; }
