import { CylinderGeometry, Group, Mesh, PlaneGeometry, ShaderMaterial, SphereGeometry, Vector4 } from 'three';
import { bit, fuse, lathe } from '../parts';
import { page } from './ground';
import type { Looks } from './looks';
import { CREAM, PAINT, RUBBER } from './stock';
import { CUT, gel, halos, solid } from './tone';

const [WIDE, HIGH] = [3.6, 4.2];
/** 煙の中を、手前から奥へたどって、濃さと光を足していく。日は左のうしろから当たるので、左上の縁が明るく、右下は暗い */
const FRAGMENT = `${CUT}
varying vec2 vU;
float h(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h(i), h(i + vec3(1, 0, 0)), f.x), mix(h(i + vec3(0, 1, 0)), h(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h(i + vec3(0, 0, 1)), h(i + vec3(1, 0, 1)), f.x), mix(h(i + vec3(0, 1, 1)), h(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
/** 煙の道すじ：右へ流されながら、太くなる */
float dense(vec3 p, bool fine) {
  float k = p.y / ${HIGH.toFixed(1)}; if (k < 0.0 || k > 1.0) return 0.0; vec2 mid = vec2(0.72 * k * k + 0.10 * sin(k * 7.0 - time * 0.7), 0.10 * sin(k * 5.0 + time * 0.5)); float r = 0.045 + 0.62 * pow(k, 0.74), d = length(p.xz - mid) / r;
  vec3 q = vec3(p.x - 0.5 * k * k, p.y - time * 0.42, p.z) * 2.6; float wave = 0.58 * n(q) + (fine ? 0.28 * n(q * 2.2 + 3.1) + 0.14 * n(q * 4.7 - 1.7) : 0.21); return smoothstep(0.0, 0.42, wave * 1.55 - 0.36 - d * d * 0.86) * smoothstep(1.0, 0.70, k) * mix(1.6, 0.62, k);
}
void main() {
  float keep = cutout(paper()); if (keep <= 0.0) discard; vec2 at = vec2((vU.x - 0.36) * ${WIDE.toFixed(1)}, vU.y * ${HIGH.toFixed(1)}); float clear = 1.0; vec3 light = vec3(0.0); float jitter = h(vec3(gl_FragCoord.xy, 1.0)) * 0.5 + 0.25;
  for (int i = 0; i < STEPS; i++) { float z = 1.0 - (float(i) + jitter) / float(STEPS) * 2.0; vec3 p = vec3(at, z); float d = dense(p, true); if (d <= 0.004) continue; float shade = exp(-1.5 * (dense(p + vec3(-0.16, 0.13, -0.06), false) + 0.8 * dense(p + vec3(-0.36, 0.30, -0.14), false))), a = 1.0 - exp(-d * 9.0 / float(STEPS) * 2.0), low = exp(-p.y * 2.6); vec3 c = mix(vec3(0.40, 0.030, 0.045), vec3(1.0, 0.300, 0.150), shade) + vec3(1.0, 0.45, 0.20) * low * 0.7; light += clear * a * c; clear *= 1.0 - a; if (clear < 0.02) break; }
  float a = 1.0 - clear; if (a < 0.004) discard; gl_FragColor = vec4(light / max(a, 0.001), a * keep);
}`;

/** 迎えを呼ぶ、赤い発煙筒と煙。筒の先が原点 */
export function smoke(looks: Looks, small: boolean) {
  const all = new Group(), print = { chapter: 4 }, puff = new Mesh(new PlaneGeometry(WIDE, HIGH).translate(WIDE * 0.14, HIGH / 2, 0), new ShaderMaterial({ uniforms: { ...page, print: { value: new Vector4(4, 0, 0, 0) } }, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: FRAGMENT.replaceAll('STEPS', small ? '12' : '20'), transparent: true, depthWrite: false })); puff.renderOrder = 4; puff.position.z = 0.1;
  const stick = solid(fuse([bit(lathe([[0.001, -0.34], [0.036, -0.34], [0.038, -0.33], [0.038, -0.03], [0.034, -0.02], [0.001, -0.02]], 24), CREAM, {}, 0.4, PAINT), bit(lathe([[0.0385, -0.30], [0.0400, -0.298], [0.0400, -0.22], [0.0385, -0.218]], 24), '#d0201a', {}, 0.4, PAINT), bit(new CylinderGeometry(0.041, 0.041, 0.045, 24), RUBBER, { at: [0, -0.045, 0] }, 0.3)]), looks.tool(print)); stick.rotation.z = -0.42;
  all.add(puff, stick, solid(bit(new SphereGeometry(0.030, 14, 10), '#fff0c0', {}), gel({ ...print, lamp: true })), halos([{ at: [0, 0.03, 0.2], size: 0.62, hue: '#ff6a3a', power: 0.9 }], print)); return { all };
}
