import { BufferAttribute, BufferGeometry, Group, Mesh, MeshLambertMaterial, Raycaster, Vector3 } from 'three';
import { weld } from '../forge';
import { compactGraphics } from '../../graphics';
import { dice, fbm, ramp } from '../maths';

import { ground } from './land';
import { dress } from './paint';
import { ahead, aside, STOPS } from './route';
import { named, per, type Soils } from './soil';

const lite = (typeof document === 'undefined' || compactGraphics());
/** 章の立ち止まる所から、前へ f、右へ s（m）の場所 */
export function from(stop: number, f: number, s: number): [number, number] { const one = STOPS[stop], [x, z] = ahead(one.yaw); return [one.x + x * f - z * s, one.z + z * f + x * s]; }

/** 花こう岩の大石。ばらばらな向きの面で削ってから、角をまるくする。世界の中の場所に、そのまま置いた形で返す。頂点の色は、赤＝足もとの暗さ、緑と青＝石ごとに決まる数（同じ割れ目が並んで見えないよう、絵のずれと回し方に使う） */
function boulder(seed: number, x: number, z: number, [sx, sy, sz]: [number, number, number], sink = 0.34, fine = 1) {
  const [nx, ny] = [Math.max(6, Math.round((lite ? 22 : 60) * fine)), Math.max(4, Math.round((lite ? 12 : 34) * fine))], faces: Vector3[] = [], far: number[] = [];
  for (const one of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { faces.push(new Vector3(...one as [number, number, number]).add(new Vector3(dice(seed, faces.length, 1) - 0.5, dice(seed, faces.length, 2) - 0.5, dice(seed, faces.length, 3) - 0.5).multiplyScalar(0.55)).normalize()); far.push(0.88 + dice(seed, faces.length, 4) * 0.2); }
  for (let i = 0; i < 9; i++) { const a = dice(seed, i, 5) * 6.28, h = dice(seed, i, 6) * 1.7 - 0.85; faces.push(new Vector3(Math.cos(a) * Math.sqrt(1 - h * h), h, Math.sin(a) * Math.sqrt(1 - h * h))); far.push(0.86 + dice(seed, i, 7) * 0.26); }
  const own = dice(seed, 3, 9), lay = dice(seed, 5, 9), spot = new Float32Array((nx + 1) * (ny + 1) * 3), shade = new Float32Array(spot.length), index: number[] = [], u = new Vector3(), turn = dice(seed, 9, 8) * 6.28, [c, s] = [Math.cos(turn), Math.sin(turn)], floor = ground(x, z), mid = floor + sy * (1 - sink * 2);
  for (let j = 0, n = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, n += 3) {
    const a = i / nx * 6.28318, b = j / ny * Math.PI; u.set(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)); let sum = 0;
    faces.forEach((one, k) => { const d = u.dot(one) / far[k]; if (d > 0) sum += d ** 11; });
    const r = sum ** (-1 / 11) * (1 + (fbm(u.x * 2.4 + u.y * 1.3 + seed, u.z * 2.4 - u.y * 1.1, 3, seed) - 0.5) * 0.13), [px, py, pz] = [u.x * r * sx, u.y * r * sy, u.z * r * sz];
    spot[n] = x + px * c - pz * s; spot[n + 1] = mid + py; spot[n + 2] = z + px * s + pz * c;
    const dark = 0.52 + 0.48 * ramp(-0.05, 0.62, (mid + py - floor) / Math.max(0.6, sy)); shade[n] = dark; shade[n + 1] = own; shade[n + 2] = lay;
    if (i < nx && j < ny) { const p = j * (nx + 1) + i, q = p + nx + 1; index.push(p, p + 1, q, p + 1, q + 1, q); }
  }
  const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(spot, 3)); shape.setAttribute('color', new BufferAttribute(shade, 3)); shape.setIndex(index); shape.computeVertexNormals();
  // ひと回りして戻る継ぎ目の、左右の法線をそろえる
  const face = shape.getAttribute('normal'); for (let j = 0; j <= ny; j++) { const [p, q] = [j * (nx + 1), j * (nx + 1) + nx], [ax, ay, az] = [0, 1, 2].map(k => face.array[p * 3 + k] + face.array[q * 3 + k]), l = Math.hypot(ax, ay, az) || 1; face.setXYZ(p, ax / l, ay / l, az / l); face.setXYZ(q, ax / l, ay / l, az / l); }
  return shape;
}

type Rock = [stop: number, f: number, s: number, size: [number, number, number], sink?: number, fine?: number];
/** 表紙の岩場・道ばた・夕方の浜の岩 */
const ROCKS: Rock[] = [
  [0, 13.6, 3.0, [2.5, 2.35, 2.2], 0.22, 1.5], [0, 12.6, -1.5, [1.75, 1.15, 1.5], 0.26, 1.2], [0, 15.8, 7.4, [3.1, 2.9, 2.6], 0.24, 1.3], [0, 10.6, 5.7, [1.25, 0.85, 1.05], 0.3], [0, 9.3, 1.2, [0.80, 0.46, 0.66], 0.32], [0, 21, 3.4, [4.2, 3.9, 3.4], 0.24, 1.2], [0, 18.6, -4.6, [2.4, 1.35, 2.0], 0.36], [0, 23.5, -9.8, [2.6, 1.1, 2.0], 0.42], [0, 25, 10, [4.6, 4.6, 4], 0.26, 1.2], [0, 9.6, -6.4, [0.7, 0.42, 0.6], 0.3], [0, 12.2, -5.2, [1.2, 0.62, 0.95], 0.36], [0, 31, -2.5, [3.6, 2.2, 3], 0.4], [0, 8.4, 4.1, [0.38, 0.24, 0.34], 0.3],
  [1, 17, -9.5, [2.2, 1.7, 1.9], 0.3], [1, 20, -6.6, [1.3, 0.85, 1.1], 0.32], [1, 26, 12, [4.2, 3.4, 3.6], 0.3], [1, 11, 8.6, [0.95, 0.6, 0.8], 0.32], [1, 10.6, -1.45, [0.46, 0.36, 0.42], 0.24],
  [2, 30, -15, [4.8, 3.7, 4], 0.3], [2, 34, -9, [3, 2.2, 2.6], 0.32], [2, 24, 17, [3, 2.4, 2.6], 0.3], [2, 12.6, 8.8, [0.8, 0.5, 0.66], 0.32],
  [3, 16, 9, [2, 1.4, 1.6], 0.32], [3, 24, -8, [3.2, 2.4, 2.6], 0.3], [3, 11, -8.6, [0.9, 0.55, 0.75], 0.34],
  [4, 14, 5.4, [2.2, 1.25, 1.8], 0.36, 1.2], [4, 17, -7.5, [2.8, 1.5, 2.2], 0.38], [4, 11.6, -6.2, [0.8, 0.5, 0.7], 0.32],
  [5, 20, 13, [3.4, 2.7, 2.8], 0.3], [5, 25, 17.5, [4, 3.4, 3.4], 0.3], [5, 15, 9.6, [1.2, 0.72, 1], 0.34], [5, 21, -13, [2.8, 1.7, 2.2], 0.36], [5, 13.4, 6.4, [0.6, 0.36, 0.5], 0.32],
  // 遠くの斜面の、木の間にのぞく大石。道は曲がるので、次の章ですぐ前に来ないよう、道から 20 m より離れた所だけに置く（形は順番で決まるので、いつも終わりに足す）
  [1, 50, 22, [5.4, 4.5, 4.8], 0.28, 0.6], [1, 66, 14, [4.6, 3.6, 4.0], 0.28, 0.5], [2, 44, 13.5, [3.6, 2.7, 3.1], 0.28, 0.6], [2, 58, 3, [4.4, 3.4, 3.8], 0.28, 0.5], [2, 62, 21, [5.0, 4.0, 4.4], 0.28, 0.5],
  [3, 41, 5, [3.2, 2.4, 2.8], 0.28, 0.6], [3, 55, -3, [4.2, 3.2, 3.6], 0.28, 0.5], [3, 58, 15, [5.0, 4.1, 4.4], 0.28, 0.5], [4, 52, 20, [4.4, 3.4, 3.8], 0.28, 0.6],
];
/** 1 つの向きから写した分を足す。s は、絵の右・上へのかたむき（回した分は、戻してから使う） */
const SIDE = `
vec3 wkRock, wkLean; float wkHigh;
void wkSide(float w, vec2 p, vec2 x, vec2 y, mat2 spin, vec3 u, vec3 v) {
  if (w < 0.02) return; vec2 q = spin * p * ${per('rock')}, a = spin * x * ${per('rock')}, b = spin * y * ${per('rock')}; vec3 m = textureGrad(rockMat, q, a, b).rgb; vec2 s = (m.rg * 2.0 - 1.0) * spin;
  wkRock += textureGrad(rockArt, q, a, b).rgb * w; wkLean += (u * s.x + v * s.y) * w; wkHigh += m.b * w;
}`;
export function stones(soil: Soils) {
  const granite = dress(new MeshLambertMaterial({ vertexColors: true }), 'stone', `
// 粗い粒の花こう岩を、三方向から写す。大きな色むらと、雨の筋は、その場で足す
vec3 w = pow(abs(face), vec3(7.0)), q = at + vColor.g * vec3(37.0, 19.0, 29.0), dx = dFdx(at), dy = dFdy(at); w *= step(0.02, w / (w.x + w.y + w.z)); w /= w.x + w.y + w.z; float turn = vColor.b * 6.2832; mat2 spin = mat2(cos(turn), sin(turn), -sin(turn), cos(turn));
wkRock = wkLean = vec3(0.0); wkHigh = 0.0; wkSide(w.x, q.zy, dx.zy, dy.zy, spin, vec3(0, 0, 1), vec3(0, 1, 0)); wkSide(w.y, q.xz, dx.xz, dy.xz, spin, vec3(1, 0, 0), vec3(0, 0, 1)); wkSide(w.z, q.xy, dx.xy, dy.xy, spin, vec3(1, 0, 0), vec3(0, 1, 0));
float a = wkFbm(at * 0.55 + 2.0), run = wkFbm(vec3(at.x * 1.5, at.y * 0.24, at.z * 1.5) + 11.0), pale = wkSoft(at * 0.9 + 21.0);
tone = wkRock * mix(vec3(0.78, 0.75, 0.73), vec3(1.20, 1.20, 1.20), smoothstep(0.30, 0.70, a)) * mix(vec3(1.0), vec3(1.10, 1.13, 1.16), smoothstep(0.55, 0.80, pale) * smoothstep(-0.1, 0.5, up));
tone *= mix(vec3(1.0), vec3(0.50, 0.46, 0.43), smoothstep(0.52, 0.68, run) * (1.0 - smoothstep(0.25, 0.75, up)) * 0.75) * vColor.r * (0.46 + 0.70 * smoothstep(0.04, 0.70, wkHigh)); lean = wkLean * 1.3;`, '', soil.pick('rock'), named('rock') + SIDE);
  const mesh = new Group(), all = ROCKS.map(([stop, f, s, size, sink, fine], i) => ({ stop, shape: boulder(i * 7 + 3, ...aside(...from(stop, f, s), Math.max(size[0], size[2]) * 1.08 + 1.6), size, sink, fine) }));
  // 章ごとにまとめる（見えていない章の岩は、描かずに済む）
  STOPS.forEach((_, stop) => { const one = new Mesh(weld(all.filter(rock => rock.stop === stop).map(rock => rock.shape)), granite); one.castShadow = one.receiveShadow = true; one.matrixAutoUpdate = false; mesh.add(one); });
  const ray = new Raycaster(), down = new Vector3(0, -1, 0), eye = new Vector3();
  /** その場所の、いちばん上の高さ。石がなければ地面 */
  const top = (x: number, z: number) => { ray.set(eye.set(x, 60, z), down); const hit = ray.intersectObject(mesh)[0]; return Math.max(ground(x, z), hit ? hit.point.y : -9); };
  return { mesh, top };
}
