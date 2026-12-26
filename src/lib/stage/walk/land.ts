import { BufferAttribute, BufferGeometry, Color, DataTexture, LinearFilter, Mesh, MeshLambertMaterial, RedFormat } from 'three';
import { clamp, fbm, mix, noise, ramp } from '../maths';
import { dress } from './paint';
import { offTrack } from './route';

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

const [X0, Z0, W, D] = [-112, 62, 232, 318], CELL = 1.45;
const [SAND, WET, PATH, STRAW, EARTH, OLIVE] = ['#ecd3a8', '#b79a72', '#e0c193', '#cf9d53', '#b57f42', '#7f8a45'].map(one => new Color(one));
/** 陸ぜんぶの面 */
export function land() {
  const [nx, nz] = [Math.ceil(W / CELL), Math.ceil(D / CELL)], spot = new Float32Array((nx + 1) * (nz + 1) * 3), paint = new Float32Array(spot.length), index: number[] = [], c = new Color();
  for (let j = 0, n = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, n += 3) {
    const [x, z] = [X0 + i * CELL, Z0 - j * CELL], y = ground(x, z), green = grassy(x, z), q = offTrack(x, z), d = inland(x, z);
    spot[n] = x; spot[n + 1] = y; spot[n + 2] = z;
    c.copy(SAND).lerp(WET, 1 - ramp(0.2, 3.4, d)).lerp(EARTH, green * 0.55).lerp(STRAW, green * ramp(0.35, 0.75, fbm(x * 0.07, z * 0.07, 3, 21)) * 0.95).lerp(OLIVE, green * ramp(16, 52, q) * 0.85).lerp(PATH, (1 - ramp(0.6, 1.9, q)) * ramp(6, 12, d));
    c.toArray(paint, n);
    if (i < nx && j < nz) { const a = j * (nx + 1) + i, b = a + nx + 1; index.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(spot, 3)); shape.setAttribute('color', new BufferAttribute(paint, 3)); shape.setIndex(index); shape.computeVertexNormals();
  const mesh = new Mesh(shape, dress(new MeshLambertMaterial({ vertexColors: true }), 'land', `float a = wkFbm(at * vec3(0.55, 0.0, 0.55)), b = wkFbm(at * vec3(0.13, 0.0, 0.13) + 9.0); tone *= 0.86 + 0.24 * smoothstep(0.30, 0.72, a) ; tone = mix(tone, tone * vec3(1.06, 0.94, 0.80), smoothstep(0.42, 0.66, b) * 0.6);`));
  mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
  return mesh;
}
/** 海の深さ。海の色と、波打ちぎわの泡に使う */
export function depths() {
  const [w, h] = [160, 220], data = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) data[j * w + i] = Math.round(clamp((ground(X0 + (i + 0.5) / w * W, Z0 - (j + 0.5) / h * D) + 4) / 6) * 255);
  const map = new DataTexture(data, w, h, RedFormat); map.minFilter = map.magFilter = LinearFilter; map.needsUpdate = true;
  return { map, area: [X0, Z0, W, D] as const };
}
/** 湾のむこうの岬。こんもりした緑が、岩の上に乗っている */
export function headland(x: number, z: number, wide: number, deep: number, high: number, seed: number) {
  const [nx, nz] = [150, 44], spot: number[] = [], paint: number[] = [], index: number[] = [], c = new Color(), [rock, leaf, dark] = [new Color('#cbb193'), new Color('#7c9350'), new Color('#4f6b3d')];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const [u, v] = [i / nx * 2 - 1, j / nz * 2 - 1], ridge = (0.55 + 0.45 * fbm(u * 1.7 + seed, 1.3, 3, seed)) * (1 - Math.abs(u) ** 2.4) * (1 - Math.abs(v) ** 1.7), bush = fbm(u * 26 + seed * 3, v * 9, 3, seed + 3), y = high * ridge + bush * high * 0.09 * ramp(0.03, 0.2, ridge) - 0.8;
    spot.push(x + u * wide / 2, y, z + v * deep / 2); c.copy(dark).lerp(leaf, ramp(0.34, 0.66, bush)).lerp(rock, 1 - ramp(0.05, 0.17, ridge + (bush - 0.5) * 0.12)); paint.push(c.r, c.g, c.b);
    if (i < nx && j < nz) { const a = j * (nx + 1) + i, b = a + nx + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); shape.setAttribute('color', new BufferAttribute(new Float32Array(paint), 3)); shape.setIndex(index); shape.computeVertexNormals();
  return new Mesh(shape, new MeshLambertMaterial({ vertexColors: true }));
}
