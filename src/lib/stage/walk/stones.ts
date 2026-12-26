import { BufferAttribute, BufferGeometry, Mesh, MeshLambertMaterial, Raycaster, Vector3 } from 'three';
import { weld } from '../forge';
import { dice, fbm, ramp } from '../maths';
import { type Dress, per, worn } from '../skins';
import { ground } from './land';
import { dress } from './paint';
import { ahead, aside, STOPS } from './route';

/** 章の立ち止まる所から、前へ f、右へ s（m）の場所 */
export function from(stop: number, f: number, s: number): [number, number] { const one = STOPS[stop], [x, z] = ahead(one.yaw); return [one.x + x * f - z * s, one.z + z * f + x * s]; }

/** 花岗岩の大石。ばらばらな向きの面で削ってから、角をまるくする。世界の中の場所に、そのまま置いた形で返す */
function boulder(seed: number, x: number, z: number, [sx, sy, sz]: [number, number, number], sink = 0.34, fine = 1) {
  const [nx, ny] = [Math.round(60 * fine), Math.round(34 * fine)], faces: Vector3[] = [], far: number[] = [];
  for (const one of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { faces.push(new Vector3(...one as [number, number, number]).add(new Vector3(dice(seed, faces.length, 1) - 0.5, dice(seed, faces.length, 2) - 0.5, dice(seed, faces.length, 3) - 0.5).multiplyScalar(0.55)).normalize()); far.push(0.88 + dice(seed, faces.length, 4) * 0.2); }
  for (let i = 0; i < 9; i++) { const a = dice(seed, i, 5) * 6.28, h = dice(seed, i, 6) * 1.7 - 0.85; faces.push(new Vector3(Math.cos(a) * Math.sqrt(1 - h * h), h, Math.sin(a) * Math.sqrt(1 - h * h))); far.push(0.86 + dice(seed, i, 7) * 0.26); }
  const spot = new Float32Array((nx + 1) * (ny + 1) * 3), shade = new Float32Array(spot.length), index: number[] = [], u = new Vector3(), turn = dice(seed, 9, 8) * 6.28, [c, s] = [Math.cos(turn), Math.sin(turn)], floor = ground(x, z), mid = floor + sy * (1 - sink * 2);
  for (let j = 0, n = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, n += 3) {
    const a = i / nx * 6.28318, b = j / ny * Math.PI; u.set(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)); let sum = 0;
    faces.forEach((one, k) => { const d = u.dot(one) / far[k]; if (d > 0) sum += d ** 11; });
    const r = sum ** (-1 / 11) * (1 + (fbm(u.x * 2.4 + u.y * 1.3 + seed, u.z * 2.4 - u.y * 1.1, 3, seed) - 0.5) * 0.13), [px, py, pz] = [u.x * r * sx, u.y * r * sy, u.z * r * sz];
    spot[n] = x + px * c - pz * s; spot[n + 1] = mid + py; spot[n + 2] = z + px * s + pz * c;
    const dark = 0.52 + 0.48 * ramp(-0.05, 0.62, (mid + py - floor) / Math.max(0.6, sy)); shade.fill(dark, n, n + 3);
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
];
export function stones(granite: Dress) {
  const mesh = new Mesh(weld(ROCKS.map(([stop, f, s, size, sink, fine], i) => boulder(i * 7 + 3, ...aside(...from(stop, f, s), Math.max(size[0], size[2]) * 1.08 + 1.6), size, sink, fine))), dress(new MeshLambertMaterial({ vertexColors: true }), 'stone', `
// GPT の花こう岩を三方向から貼り、大きな色むらと、上の面のこけを、その場で足す
vec3 side = pow(abs(normalize(cross(dFdx(at), dFdy(at)))), vec3(5.0)), q = at * vec3(ROCK.x, ROCK.y, ROCK.x) * 0.62; side /= side.x + side.y + side.z; vec3 skin = (texture2D(rockArt, q.zy).rgb * side.x + texture2D(rockArt, q.xz).rgb * side.y + texture2D(rockArt, q.xy).rgb * side.z) * LIT; float hollow = texture2D(rockOrm, q.zy).r * side.x + texture2D(rockOrm, q.xz).r * side.y + texture2D(rockOrm, q.xy).r * side.z;
float a = wkFbm(at * 0.62 + 2.0), b = wkFbm(at * vec3(1.5, 1.1, 1.5) + 5.0), run = wkFbm(vec3(at.x * 1.7, at.y * 0.26, at.z * 1.7) + 11.0), pale = wkFbm(at * 2.6 + 21.0);
vec3 rock = mix(vec3(0.46, 0.365, 0.285), vec3(0.76, 0.655, 0.54), smoothstep(0.28, 0.72, a));
rock = mix(rock, vec3(0.20, 0.165, 0.145), smoothstep(0.50, 0.66, run) * (1.0 - smoothstep(0.30, 0.80, up)) * 0.62);
rock = mix(rock, mix(vec3(0.46, 0.150, 0.030), vec3(0.74, 0.335, 0.085), smoothstep(0.35, 0.65, a)), smoothstep(0.50, 0.585, b + (up - 0.42) * 0.20) * smoothstep(-0.20, 0.45, up) * 0.86);
rock = mix(rock, vec3(0.80, 0.78, 0.70), smoothstep(0.66, 0.72, pale) * 0.55);
tone *= mix(rock, skin * (0.72 + 0.56 * smoothstep(0.28, 0.72, a)) * mix(vec3(1.0), vec3(0.42, 0.36, 0.33), smoothstep(0.50, 0.66, run) * (1.0 - smoothstep(0.30, 0.80, up)) * 0.7), 0.86) * (0.35 + 0.65 * hollow);`, '', worn('rock', granite), `uniform sampler2D rockArt, rockNor, rockOrm; const vec2 ROCK = ${per(granite)}; const float LIT = ${granite.gain.toFixed(3)};`));
  mesh.castShadow = mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
  const ray = new Raycaster(), down = new Vector3(0, -1, 0), eye = new Vector3();
  /** その場所の、いちばん上の高さ。石がなければ地面 */
  const top = (x: number, z: number) => { ray.set(eye.set(x, 60, z), down); const hit = ray.intersectObject(mesh, false)[0]; return Math.max(ground(x, z), hit ? hit.point.y : -9); };
  return { mesh, top };
}
