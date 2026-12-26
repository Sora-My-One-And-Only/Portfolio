import { BufferAttribute, BufferGeometry, Color, Mesh, Vector3 } from 'three';
import { dice } from '../maths';
import { carve, FEET } from './crystal';
import { skin } from './look';
import type { Solid } from './solid';

/** 街のある島の、地面の高さ */
const rise = (r: number) => 2.4 - 2.9 * Math.min(1, Math.max(0, (r - 6) / 15)) ** 1.5;
/** 崖の上の、うさぎが立つ所（表紙と、お礼） */
export const LEDGE = new Vector3(-13.3, 2.3, 57);

/** 結晶の足もとの、小さな街。家が小さいほど、結晶の大きさが分かる */
export function town() {
  const [spot, normal, tint, uv]: number[][] = [[], [], [], []], c = new Color(), [e, f, n] = [new Vector3(), new Vector3(), new Vector3()];
  const face = (spots: Vector3[], tone: string, k: number, cells?: [number, number][]) => {
    n.crossVectors(e.subVectors(spots[1], spots[0]), f.subVectors(spots[2], spots[0])).normalize(); c.set(tone).multiplyScalar(k);
    for (let i = 1; i < spots.length - 1; i++) for (const j of [0, i, i + 1]) { const one = spots[j], [u, v] = cells?.[j] ?? [-9, -9]; spot.push(one.x, one.y, one.z); normal.push(n.x, n.y, n.z); tint.push(c.r, c.g, c.b); uv.push(u, v); }
  };
  /** 家か塔を 1 つ。roof は屋根の高さ、point はとがった屋根 */
  function house(x: number, y: number, z: number, w: number, l: number, h: number, turn: number, roof: number, point: boolean, id: number, wall = '#69707f') {
    const [a, b] = [Math.cos(turn), Math.sin(turn)], at = (u: number, up: number, v: number) => new Vector3(x + u * a + v * b, y + up, z - u * b + v * a), k = 0.75 + 0.5 * dice(id, 31), low = -1.4;
    const ring = [[-w, l], [w, l], [w, -l], [-w, -l]] as const, seed = Math.floor(dice(id, 32) * 90) * 10;
    ring.forEach(([u, v], i) => { const [p, q] = ring[(i + 1) % 4], long = Math.hypot(p - u, q - v); face([at(u, low, v), at(p, low, q), at(p, h, q), at(u, h, v)], wall, k, [[seed + i * 100, 0], [seed + i * 100 + long, 0], [seed + i * 100 + long, h - low], [seed + i * 100, h - low]]); });
    const o = 1.14, tile = '#39455c';
    if (point) ring.forEach(([u, v], i) => { const [p, q] = ring[(i + 1) % 4]; face([at(u * o, h, v * o), at(p * o, h, q * o), at(0, h + roof, 0)], tile, k); });
    else {
      const [s, t] = [at(0, h + roof, l * o), at(0, h + roof, -l * o)];
      face([at(w * o, h, l * o), at(w * o, h, -l * o), t, s], tile, k); face([at(-w * o, h, -l * o), at(-w * o, h, l * o), s, t], tile, k); face([at(-w, h, l), at(w, h, l), s], wall, k); face([at(w, h, -l), at(-w, h, -l), t], wall, k);
    }
  }
  const clear = (x: number, z: number, r: number) => FEET.every(foot => Math.hypot(foot.x - x, foot.z - z) > foot.r * 1.2 + r);
  let id = 0;
  for (let i = 0; i < 1500; i++) {
    const a = i * 2.39996, r = 7.6 + 12 * Math.sqrt((i + 0.5) / 1500), x = Math.sin(a) * r + (dice(i, 21) - 0.5) * 0.5, z = Math.cos(a) * r + (dice(i, 22) - 0.5) * 0.5, w = 0.20 + 0.20 * dice(i, 23), l = w * (1.1 + 0.9 * dice(i, 24));
    if (dice(i, 25) < 0.36 || !clear(x, z, l)) continue;
    const tall = dice(i, 26) > 0.95, h = tall ? 1.5 + 1.8 * dice(i, 27) : 0.32 + 0.5 * dice(i, 27);
    house(x, rise(r), z, tall ? w * 0.8 : w, tall ? w * 0.8 : l, h, a + (dice(i, 28) > 0.5 ? 0 : Math.PI / 2) + (dice(i, 29) - 0.5) * 0.3, tall ? 1.2 + dice(i, 30) : w * 1.25, tall, id++);
  }
  // 結晶に寄りそう大聖堂と、街を囲む壁
  for (const [x, z, h, w] of [[-3.4, 8.6, 5.6, 0.55], [-2.2, 8.9, 7.4, 0.62], [-1.0, 8.7, 5.2, 0.5], [2.8, 8.4, 4.4, 0.5], [4.2, 8.0, 6.0, 0.55], [6.6, 7.4, 3.8, 0.5]]) house(x, rise(8), z, w, w, h, 0.1 * dice(id, 1), h * 0.42, true, id++, '#7b8190');
  for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2, r = 20.6, x = Math.sin(a) * r, z = Math.cos(a) * r; house(x, rise(r), z, 1.50, 0.16, 0.75, a, 0.02, false, id++, '#525a69'); if (i % 4 === 0) house(x, rise(r), z, 0.42, 0.42, 1.45, a, 0.7, true, id++, '#525a69'); }
  const shape = new BufferGeometry();
  for (const [name, list, k] of [['position', spot, 3], ['normal', normal, 3], ['color', tint, 3], ['uv', uv, 2]] as const) shape.setAttribute(name, new BufferAttribute(new Float32Array(list), k));
  // 窓の明かり。朝が来ると消える
  const homes = new Mesh(shape, skin({ rim: 2, fill: 0.4, paint: `
    if (vUv.x > -1.0) { vec2 cell = vUv / vec2(0.17, 0.26), id = floor(cell), q = abs(fract(cell) - 0.5); float luck = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453), w = fwidth(cell.x), on = step(0.80, luck) * step(4.0, id.y) * smoothstep(0.26 + w, 0.26 - w, q.x) * smoothstep(0.30 + w, 0.30 - w, q.y);
      add = vec3(1.0, 0.52, 0.17) * on * (0.9 + 1.6 * fract(luck * 77.0)) * (1.0 - dawn); base *= 1.0 - 0.6 * on; }` }));
  return [homes, new Mesh(isle(), skin({ flat: true })), new Mesh(cliff(), skin({ flat: true, thick: 0.4 }))];
}

/** 島の地面：中ほどが高い、円い丘 */
function isle() {
  const [spot, tint, index]: number[][] = [[], [], []], [rings, sides] = [9, 64], c = new Color('#323a49');
  for (let i = 0; i <= rings; i++) for (let j = 0; j < sides; j++) { const a = j / sides * Math.PI * 2, edge = 21.6 + 2.2 * Math.sin(a * 3 + 1) * Math.sin(a * 7) + dice(j, 41) * 0.8, r = i === rings ? edge + 0.7 : edge * i / (rings - 1), y = i === rings ? -4 : i === rings - 1 ? -0.75 : rise(r); spot.push(Math.sin(a) * r, y, Math.cos(a) * r); tint.push(c.r, c.g, c.b); if (i < rings) { const [p, q] = [i * sides + j, i * sides + (j + 1) % sides]; index.push(p, p + sides, q, q, p + sides, q + sides); } }
  return solidOf(spot, tint, index);
}
/** 手前の崖：断ち割ったような岩を、いくつか重ねる */
function cliff() {
  const [spot, tint, index]: number[][] = [[], [], []], c = new Color();
  const rock = (x: number, top: number, z: number, r: number, squash: number, id: number) => {
    const planes = Array.from({ length: 13 }, (_, k): [Vector3, number] => { const a = k * 2.4 + dice(id, k, 51), up = (dice(id, k, 52) - 0.35) * 1.1, n = new Vector3(Math.sin(a) * Math.cos(up), Math.sin(up), Math.cos(a) * Math.cos(up)); return [n, n.x * x + n.y * (top - r * squash) + n.z * z + r * (0.72 + 0.4 * dice(id, k, 53)) * (Math.abs(n.y) > 0.5 ? squash : 1)]; });
    const n = new Vector3((dice(id, 54) - 0.5) * 0.12, 1, (dice(id, 55) - 0.5) * 0.12).normalize(); planes.push([n, n.dot(new Vector3(x, top, z))]);
    // 岩は、原点から遠いので、いちど近くで切り出してから運ぶ
    const near: Solid = carve(planes.map(([m, d]) => [m, d - m.dot(new Vector3(x, top, z))]), r * 3, -r * 4, r);
    for (const face of near) { const from = spot.length / 3, k = 0.8 + 0.4 * dice(id, spot.length, 56); c.set('#3b4150').multiplyScalar(k); for (const one of face.spots) { spot.push(one.x + x, one.y + top, one.z + z); tint.push(c.r, c.g, c.b); } for (let i = 1; i < face.spots.length - 1; i++) index.push(from, from + i, from + i + 1); }
  };
  const { x, y, z } = LEDGE;
  rock(x + 0.3, y, z + 0.4, 2.6, 0.9, 1); rock(x + 3.6, y + 0.30, z + 0.2, 2.8, 0.8, 2); rock(x + 7.2, y + 1.0, z - 0.6, 3.4, 0.9, 3); rock(x - 2.7, y - 0.55, z + 1.4, 2.2, 0.8, 4); rock(x + 11.5, y + 2.4, z - 1.6, 4.4, 1, 5); rock(x + 5.2, y + 0.75, z + 1.9, 1.3, 0.8, 6); rock(x - 4.9, y - 1.3, z + 2.2, 2.4, 0.8, 7);
  return solidOf(spot, tint, index);
}
function solidOf(spot: number[], tint: number[], index: number[]) { const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3)); one.setAttribute('uv', new BufferAttribute(new Float32Array(spot.length / 3 * 2), 2)); one.setIndex(index); one.computeVertexNormals(); return one; }
