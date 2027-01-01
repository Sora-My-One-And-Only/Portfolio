import { BufferAttribute, BufferGeometry, DataTexture, LinearFilter, Mesh, MeshLambertMaterial, RedFormat } from 'three';
import { compactGraphics } from '../../graphics';
import { clamp, fbm, mix, noise, ramp } from '../maths';
import { now } from './hours';
import { dress } from './paint';
import { offTrack } from './route';
import { named, per, type Soils } from './soil';

/** 海岸線の x と、陸の高さ（m）を、奥行き z ごとに */
const SHORE = [[60, -8, 1.0], [4, -8.5, 1.0], [-18, -8.5, 1.7], [-38, -13, 3.2], [-78, -27, 3.6], [-116, -34, 4.6], [-146, -36, 9.0], [-160, -44, 6.0], [-181, -58, 0.6], [-240, -62, 0.6]];
function shore(z: number) { let i = 0; while (i < SHORE.length - 2 && z < SHORE[i + 1][0]) i++; const [a, b] = [SHORE[i], SHORE[i + 1]], k = ramp(a[0], b[0], z); return [mix(a[1], b[1], k), mix(a[2], b[2], k)]; }
/** 海からの遠さ（m）。海の中は負 */
export const inland = (x: number, z: number) => x - shore(z)[0] + (noise(z * 0.09, 3) - 0.5) * 7 + (noise(z * 0.31, 9) - 0.5) * 2;
/** 地面の高さ。道のまわりは平らにし、離れるほど、丘が高くなる */
export function ground(x: number, z: number) {
  const d = inland(x, z), [, level] = shore(z), q = offTrack(x, z);
  if (d < 0) return Math.max(-3.6, d * 0.24);
  const hill = ramp(14, 74, q) * ramp(12, 46, d) * (fbm(x * 0.021 + 5, z * 0.021, 3, 4) * 22 + 3);
  return 0.95 * ramp(0, 8, d) + (level - 0.95) * ramp(5, 9 + level * 2.6, d) + hill + (fbm(x * 0.17, z * 0.17, 3, 8) - 0.5) * 0.75 * ramp(1.6, 6, q) * ramp(3, 9, d);
}
/** 草の生えぐあい（0〜1）。浜と、道の上には生えない */
export const grassy = (x: number, z: number) => { const d = inland(x, z), [, level] = shore(z); return ramp(8, 14, d) * ramp(1.05, 1.9, level + ramp(14, 30, d)) * ramp(0.7, 1.7, offTrack(x, z)); };

const [X0, Z0, W, D] = [-112, 62, 232, 318], CELL = (typeof document === 'undefined' || compactGraphics()) ? 2.8 : 1.45;
/** 空の色（now の中の入れ物）を、ぬれた砂が映す */
const SKY = { wkLow: { value: now.low }, wkTop: { value: now.top } };
/** 1 つの材質を読む。遠くでは、同じ模様の並びが見えないよう、ずっと大きく敷いた絵へ、なだらかに替える */
const READ = `
void wkRead(sampler2D art, sampler2D mat, vec2 u, vec2 x, vec2 y, float far, out vec3 c, out vec3 m) {
  c = m = vec3(0.0);
  if (far < 1.0) { c += textureGrad(art, u, x, y).rgb * (1.0 - far); m += textureGrad(mat, u, x, y).rgb * (1.0 - far); }
  if (far > 0.0) { vec2 v = u * 0.31 + 0.37; c += textureGrad(art, v, x * 0.31, y * 0.31).rgb * far; m += textureGrad(mat, v, x * 0.31, y * 0.31).rgb * far; }
}`;
/** 陸ぜんぶの面。頂点の色は、色ではなく、材質の混ざりぐあい：赤＝枯れ草の積もり、緑＝波打ちぎわへの近さ（0 は内陸の砂の道、0.5 は乾いた浜、1 はぬれた砂）、青＝遠くの丘の緑 */
export function land(soil: Soils) {
  const [nx, nz] = [Math.ceil(W / CELL), Math.ceil(D / CELL)], spot = new Float32Array((nx + 1) * (nz + 1) * 3), lay = new Float32Array(spot.length), index: number[] = [];
  for (let j = 0, n = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, n += 3) {
    const [x, z] = [X0 + i * CELL, Z0 - j * CELL], d = inland(x, z), q = offTrack(x, z);
    spot[n] = x; spot[n + 1] = ground(x, z); spot[n + 2] = z;
    lay[n] = grassy(x, z); lay[n + 1] = 0.5 * (1 - ramp(7, 16, d)) + 0.5 * (1 - ramp(0.6, 4.2, d)); lay[n + 2] = lay[n] * ramp(16, 52, q);
    if (i < nx && j < nz) { const a = j * (nx + 1) + i, b = a + nx + 1; index.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(spot, 3)); shape.setAttribute('color', new BufferAttribute(lay, 3)); shape.setIndex(index); shape.computeVertexNormals();
  const mesh = new Mesh(shape, dress(new MeshLambertMaterial({ vertexColors: true }), 'land', `
// 模様の横を、岸に沿う向き（z）に合わせる：風の跡は、波と平行に付く
vec3 lay = vColor.rgb; vec2 q = at.zx, dx = dFdx(q), dy = dFdy(q); float dist = length(cameraPosition - at), far = smoothstep(8.0, 22.0, dist), slow = wkSoft(at * vec3(0.12, 0.0, 0.12) + 9.0), patchy = wkFbm(at * vec3(0.46, 0.0, 0.46));
float mask = lay.x * 1.34 - 0.17 + (patchy - 0.5) * 1.5 * lay.x * (1.0 - lay.x) * 2.0, over = 0.0, wet = smoothstep(0.5, 1.0, lay.y), inner = 1.0 - smoothstep(0.1, 0.5, lay.y); vec3 c, m; tone = vec3(0.0);
if (mask > 0.01) {
  wkRead(heathArt, heathMat, q * ${per('heath')}, dx * ${per('heath')}, dy * ${per('heath')}, far, c, m); over = smoothstep(-0.14, 0.14, mask + m.b * 0.7 - 0.85 + step(0.99, lay.x));
  // 遠くは、草の株で埋まって見えるよう、明るい枯れ草の色へ寄せる
  float gold = smoothstep(12.0, 46.0, dist); vec3 dry = mix(vec3(0.84, 0.80, 0.84), vec3(1.02, 1.02, 0.96), slow); tone = c * mix(dry, mix(vec3(1.66, 1.50, 1.46), vec3(1.30, 1.44, 1.22), slow), gold) * (0.50 + 0.70 * m.b);
  tone = mix(tone, vec3(0.150, 0.190, 0.085) * (0.62 + 0.76 * patchy), lay.z * 0.72); lean = vec3(m.g * 2.0 - 1.0, 0.0, m.r * 2.0 - 1.0) * 0.9 * (1.0 - far * 0.5) * over;
}
if (over < 0.99) {
  wkRead(sandArt, sandMat, q * ${per('sand')}, dx * ${per('sand')}, dy * ${per('sand')}, far, c, m); float calm_ = 1.0 - 0.62 * inner - 0.80 * wet;
  c *= mix(vec3(1.10, 1.12, 1.16), vec3(0.90, 0.86, 0.80), inner * 0.85) * (0.90 + 0.18 * patchy) * mix(vec3(1.0), vec3(0.50, 0.47, 0.45), wet);
  lean += vec3(m.g * 2.0 - 1.0, 0.0, m.r * 2.0 - 1.0) * 1.5 * calm_ * (1.0 - over); tone = mix(c, tone, over);
  // ぬれた砂は、低い所から見ると、空を映す
  if (wet > 0.0) { vec3 back = normalize(cameraPosition - at); float f = pow(1.0 - clamp(back.y, 0.0, 1.0), 5.0) * smoothstep(0.25, 0.9, wet) * 0.72; tone *= 1.0 - f; glint = mix(wkLow, wkTop, clamp(back.y * 1.6, 0.0, 1.0)) * f; }
}`, '', { ...soil.pick('sand', 'heath'), ...SKY }, `${named('sand', 'heath')} uniform vec3 wkLow, wkTop;${READ}`));
  mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.renderOrder = 1;
  return mesh;
}
/** 海の深さ。海の色と、波打ちぎわの泡に使う */
export function depths() {
  const [w, h] = [160, 220], data = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) data[j * w + i] = Math.round(clamp((ground(X0 + (i + 0.5) / w * W, Z0 - (j + 0.5) / h * D) + 4) / 6) * 255);
  const map = new DataTexture(data, w, h, RedFormat); map.minFilter = map.magFilter = LinearFilter; map.needsUpdate = true;
  return { map, area: [X0, Z0, W, D] as const };
}
