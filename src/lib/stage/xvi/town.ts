import { BufferAttribute, BufferGeometry, Color, Mesh, Vector3 } from 'three';
import { dice, fbm, mix } from '../maths';
import { type Dress, per, worn } from '../skins';
import { TRIPLANAR } from '../triplanar';
import { ALONG } from '../weave';
import { FEET } from './crystal';
import { skin } from './look';

/** 街のある島の、地面の高さ */
const rise = (r: number) => 2.4 - 2.9 * Math.min(1, Math.max(0, (r - 6) / 15)) ** 1.5;
/** 壁と屋根の種類：木組みの家・石の塔・屋根・街を囲む壁。シェーダーで、描くものを分ける */
const [HOUSE, STONE, ROOF, WALL] = [0, 1, 2, 3];
/** 壁の下は、地面にこれだけ埋める */
const LOW = 1.4;

/** 結晶の足もとの、小さな街。家が小さいほど、結晶の大きさが分かる。slate は屋根、ashlar は石の壁、rock は島の地面 */
export function town(slate: Dress, ashlar: Dress, rock: Dress) {
  const [spot, normal, tint, uv, about]: number[][] = [[], [], [], [], []], c = new Color(), [e, f, n] = [new Vector3(), new Vector3(), new Vector3()];
  const face = (spots: Vector3[], tone: string, k: number, cells: [number, number][], kind: number, top: number) => {
    n.crossVectors(e.subVectors(spots[1], spots[0]), f.subVectors(spots[2], spots[0])).normalize(); c.set(tone).multiplyScalar(k);
    for (let i = 1; i < spots.length - 1; i++) for (const j of [0, i, i + 1]) { const one = spots[j]; spot.push(one.x, one.y, one.z); normal.push(n.x, n.y, n.z); tint.push(c.r, c.g, c.b); uv.push(...cells[j]); about.push(kind, top); }
  };
  interface House { x: number; y: number; z: number; /** 幅と奥行きの半分 */ w: number; l: number; h: number; turn: number; /** 屋根の高さ */ roof: number; /** とがった屋根 */ point?: boolean; id: number; kind?: number; wall?: string; tile?: string }
  /** 家か塔を 1 つ */
  function house({ x, y, z, w, l, h, turn, roof, point = false, id, kind = HOUSE, wall = '#a39c8f', tile = '#59657c' }: House) {
    const [a, b] = [Math.cos(turn), Math.sin(turn)], at = (u: number, up: number, v: number) => new Vector3(x + u * a + v * b, y + up, z - u * b + v * a), k = 0.72 + 0.5 * dice(id, 31), top = h + LOW, tone = kind === ROOF ? tile : wall;
    const ring = [[-w, l], [w, l], [w, -l], [-w, -l]] as const, seed = Math.floor(dice(id, 32) * 90) * 10, o = roof > 0.1 ? 1.14 : 1, low = kind === HOUSE || kind === WALL || y < 3 ? -LOW : 0;
    ring.forEach(([u, v], i) => { const [p, q] = ring[(i + 1) % 4], long = Math.hypot(p - u, q - v), s = seed + i * 100; face([at(u, low, v), at(p, low, q), at(p, h, q), at(u, h, v)], tone, k, [[s, low + LOW], [s + long, low + LOW], [s + long, top], [s, top]], kind, top); });
    if (point) ring.forEach(([u, v], i) => { const [p, q] = ring[(i + 1) % 4], long = Math.hypot(p - u, q - v) * o, s = seed + i * 9; face([at(u * o, h, v * o), at(p * o, h, q * o), at(0, h + roof, 0)], tile, k, [[s, 0], [s + long, 0], [s + long / 2, roof]], ROOF, top); });
    else {
      const [s, t] = [at(0, h + roof, l * o), at(0, h + roof, -l * o)], long = Math.hypot(w * o, roof), deep = l * 2 * o;
      face([at(w * o, h, l * o), at(w * o, h, -l * o), t, s], tile, k, [[seed, 0], [seed + deep, 0], [seed + deep, long], [seed, long]], ROOF, top); face([at(-w * o, h, -l * o), at(-w * o, h, l * o), s, t], tile, k, [[seed + 5, 0], [seed + 5 + deep, 0], [seed + 5 + deep, long], [seed + 5, long]], ROOF, top);
      if (roof > 0.1) { const m = [at(0, h + roof / o, l), at(0, h + roof / o, -l)]; face([at(-w, h, l), at(w, h, l), m[0]], tone, k, [[seed, top], [seed + w * 2, top], [seed + w, top + roof]], kind, top + 9); face([at(w, h, -l), at(-w, h, -l), m[1]], tone, k, [[seed + 200, top], [seed + 200 + w * 2, top], [seed + 200 + w, top + roof]], kind, top + 9); }
      // 煙突
      if (kind === HOUSE && dice(id, 33) > 0.45) { const s_ = dice(id, 34) > 0.5 ? 1 : -1, up = h + roof * 0.45, r = 0.026 + 0.012 * dice(id, 35), v = l * (dice(id, 36) - 0.5), p = at(w * 0.5 * s_, up, v); house({ x: p.x, y: p.y, z: p.z, w: r, l: r * 1.3, h: roof * 0.62 + 0.05, turn, roof: 0.004, id: id + 7000, kind: STONE, wall: '#6d625a', tile: '#2a2624' }); }
    }
  }
  /** 段のある石の塔：胴・張り出した帯・ひと回り細い鐘楼・とがった屋根。角には、小さな尖塔が立つ */
  function tower(x: number, y: number, z: number, w: number, h: number, turn: number, id: number, tall = 0.44, wall = '#8d909a') {
    const [a, b] = [Math.cos(turn), Math.sin(turn)], one = { x, z, turn, kind: STONE, wall }, belfry = h * 0.24;
    house({ ...one, y, w, l: w, h: h - belfry, roof: 0.01, id }); house({ ...one, y: y + h - belfry, w: w * 1.12, l: w * 1.12, h: 0.07, roof: 0.01, id: id + 1 }); house({ ...one, y: y + h - belfry + 0.07, w: w * 0.84, l: w * 0.84, h: belfry - 0.07, roof: h * tall, point: true, id: id + 2 });
    for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const [u, v] = [s * w * 0.96, t * w * 0.96]; house({ ...one, x: x + u * a + v * b, z: z - u * b + v * a, y: y + h - belfry, w: w * 0.13, l: w * 0.13, h: belfry * 0.52, roof: belfry * 0.75, point: true, id: id + 3 }); }
  }
  const clear = (x: number, z: number, r: number) => FEET.every(foot => Math.hypot(foot.x - x, foot.z - z) > foot.r * 1.2 + r), plaster = ['#a39c8f', '#a08f7a', '#9c9a98', '#94867c', '#a8a08c'], slates = ['#59657c', '#4d586e', '#645f6c', '#55606a'];
  let id = 0;
  for (let i = 0; i < 1500; i++) {
    const a = i * 2.39996, r = 7.6 + 12 * Math.sqrt((i + 0.5) / 1500), x = Math.sin(a) * r + (dice(i, 21) - 0.5) * 0.5, z = Math.cos(a) * r + (dice(i, 22) - 0.5) * 0.5, w = 0.20 + 0.20 * dice(i, 23), l = w * (1.1 + 0.9 * dice(i, 24));
    if (dice(i, 25) < 0.36 || !clear(x, z, l)) continue;
    const turn = a + (dice(i, 28) > 0.5 ? 0 : Math.PI / 2) + (dice(i, 29) - 0.5) * 0.3;
    if (dice(i, 26) > 0.95) { tower(x, rise(r), z, w * 0.72, 1.5 + 1.8 * dice(i, 27), turn, id, 0.5 + 0.2 * dice(i, 30)); id += 4; } else house({ x, y: rise(r), z, w, l, h: 0.32 + 0.5 * dice(i, 27), turn, roof: w * 1.25, id: id++, wall: plaster[Math.floor(dice(i, 40) * 5)], tile: slates[Math.floor(dice(i, 39) * 4)] });
  }
  // 結晶に寄りそう大聖堂：身廊・控え壁・塔
  const grey = '#9396a0'; house({ x: 0.6, y: rise(8), z: 8.7, w: 0.62, l: 2.3, h: 1.9, turn: Math.PI / 2 + 0.04, roof: 1.15, id: 900, kind: STONE, wall: grey });
  for (let i = 0; i < 7; i++) house({ x: -1.5 + i * 0.7, y: rise(8), z: 9.42, w: 0.07, l: 0.16, h: 1.55, turn: 0.04, roof: 0.42, point: true, id: 910 + i, kind: STONE, wall: grey });
  [[-3.4, 8.6, 5.6, 0.55], [-2.2, 8.9, 7.4, 0.62], [-1.0, 8.7, 5.2, 0.5], [2.8, 8.4, 4.4, 0.5], [4.2, 8.0, 6.0, 0.55], [6.6, 7.4, 3.8, 0.5]].forEach(([x, z, h, w], i) => tower(x, rise(8), z, w, h, 0.1 * dice(i, 1), 920 + i * 4, 0.42, grey));
  // 街を囲む壁と、のこぎりの歯のような胸壁
  for (let i = 0; i < 44; i++) {
    const a = i / 44 * Math.PI * 2, r = 20.6, x = Math.sin(a) * r, z = Math.cos(a) * r, y = rise(r); house({ x, y, z, w: 1.50, l: 0.16, h: 0.75, turn: a, roof: 0.004, id: 960 + i, kind: WALL, wall: '#767b86', tile: '#6a6f7a' });
    for (let k = 0; k < 9; k++) { const u = (k - 4) * 0.33; house({ x: x + u * Math.cos(a), y: y + 0.75, z: z - u * Math.sin(a), w: 0.095, l: 0.16, h: 0.13, turn: a, roof: 0.004, id: 960 + i, kind: WALL, wall: '#767b86', tile: '#6a6f7a' }); }
    if (i % 4 === 0) tower(x, y, z, 0.40, 1.9, a, 1100 + i, 0.5, '#7f8490');
  }
  const shape = new BufferGeometry();
  for (const [name, list, k] of [['position', spot, 3], ['normal', normal, 3], ['color', tint, 3], ['uv', uv, 2], ['about', about, 2]] as const) shape.setAttribute(name, new BufferAttribute(new Float32Array(list), k));
  const [tile, block] = [`vec2(${(1 / 0.46).toFixed(3)})`, `vec2(${(1 / 0.62).toFixed(3)}, ${(1 / 0.50).toFixed(3)})`];
  // 窓の明かりは、朝が来ると消える
  const homes = new Mesh(shape, skin({
    rim: 1.6, fill: 0.45, before: 'attribute vec2 about;', head: 'varying vec2 vAbout;', move: 'vAbout = about;', uniforms: { ...worn('slate', slate), ...worn('ash', ashlar) },
    lib: `uniform sampler2D slateArt, slateNor, ashArt, ashNor; ${ALONG}
/** 上の丸い窓の、縁までの距離（中が負） */
float arch(vec2 q, vec2 big) { q = vec2(abs(q.x), q.y - big.y + big.x); return q.y > 0.0 ? length(q) - big.x : max(q.x - big.x, -q.y - 2.0 * big.y + big.x); }
float near0(float d, float w, float px) { return 1.0 - smoothstep(w, w + px, d); }`,
    paint: `int kind = int(vAbout.x + 0.5); vec2 q = vUv; float px = max(fwidth(q.x), fwidth(q.y)) + 1e-4, up = q.y - ${LOW.toFixed(1)}, under = vAbout.y - q.y;
      vec3 roof = texture(slateArt, q * ${tile}).rgb * ${slate.gain.toFixed(3)}, wall = texture(ashArt, q * ${block}).rgb * ${ashlar.gain.toFixed(3)}; vec2 bendRoof = texture(slateNor, q * ${tile}).xy - 0.5, bendWall = texture(ashNor, q * ${block}).xy - 0.5; float l = dot(kind == 2 ? roof : wall, vec3(0.30, 0.55, 0.15)); vec2 bend = (kind == 2 ? bendRoof : bendWall) * 1.6;
      if (kind == 2) { base *= mix(vec3(l), roof, 0.4) * (0.80 + 0.35 * smoothstep(0.0, 0.22, q.y)); gloss = 0.34; }
      else {
        vec2 room = kind == 0 ? vec2(0.22, 0.30) : vec2(0.27, 0.66), at_ = vec2(q.x, up - (kind == 0 ? 0.14 : 0.10)) / room, id = floor(at_), p = (fract(at_) - 0.5) * room, big = kind == 0 ? vec2(0.046, 0.075) : vec2(0.042, 0.17); float luck = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453);
        if (kind == 0) {
          // 木組みの家：下は石、上はしっくい。柱・横木・すじかい
          float high = smoothstep(0.12, 0.12 + px, up), post = near0(room.x * 0.5 - abs(p.x), 0.012, px), rail = near0(room.y * 0.5 - abs(p.y), 0.014, px), brace = step(0.62, luck) * near0(abs(p.x * room.y - p.y * room.x * (luck > 0.8 ? 1.0 : -1.0)) / length(room), 0.010, px);
          base = mix(base * mix(vec3(l), wall, 0.5) * 0.62, mix(base * (0.86 + 0.16 * l), vec3(0.026, 0.018, 0.013), max(max(post, rail), brace)), high); bend *= mix(1.0, 0.25, high);
        } else base *= mix(vec3(l), wall, 0.45);
        // 地面ぎわと、軒の下は、陰る
        base *= mix(0.42, 1.0, smoothstep(-0.02, 0.30, up)) * mix(0.45, 1.0, smoothstep(0.0, 0.13, under));
        float room_ = step(room.y * 0.5, under + p.y) * step(under, 9.0) * step(0.0, id.y) * float(kind < 3) * (kind == 0 ? step(luck, 0.62) : step(fract(id.x * 0.5), 0.25)), d = arch(p, big), in_ = near0(d, 0.0, px) * room_, frame = near0(abs(d - 0.007), 0.007, px) * room_, bar = max(near0(abs(p.x), 0.0035, px), near0(abs(p.y + big.y * 0.1), 0.0035, px)), on = step(0.36, fract(luck * 91.7 + id.x * 0.37)) * (1.0 - dawn);
        base = mix(base, kind == 0 ? vec3(0.030, 0.021, 0.015) : base * 1.7, frame); base = mix(base, vec3(0.010, 0.013, 0.018), in_); gloss = in_ * 0.8; bend *= 1.0 - in_;
        add = mix(vec3(1.0, 0.46, 0.13), vec3(1.0, 0.68, 0.32), fract(luck * 7.0)) * in_ * (1.0 - bar * 0.85) * on * (1.0 + 2.4 * fract(luck * 77.0)) * mix(1.25, 0.6, smoothstep(-big.y, big.y, p.y));
        // 通りの明かりが、壁の下を照らす
        add += base * vec3(1.0, 0.44, 0.15) * (1.0 - dawn) * exp(-max(0.0, up) * 5.0) * 1.7 * smoothstep(0.44, 0.62, texture(grain, vSpot * 0.043).r);
      }
      n = normalize(n + along(n, vAt, q, bend));`,
  }));
  return [homes, isle(rock)];
}

/** 島の地面：中ほどが高い、円い丘。水ぎわは、岩になる */
function isle(rock: Dress) {
  const [spot, tint, index]: number[][] = [[], [], []], [rings, sides] = [26, 160], c = new Color('#3f4438');
  for (let i = 0; i <= rings; i++) for (let j = 0; j < sides; j++) {
    const a = j / sides * Math.PI * 2, [s, k] = [Math.sin(a), Math.cos(a)], edge = 21.8 + 2.2 * Math.sin(a * 3 + 1) * Math.sin(a * 7) + 1.6 * (fbm(s * 6 + 9, k * 6 + 9, 3, 41) - 0.5), t = i / (rings - 5), r = i > rings - 5 ? edge + (i - rings + 5) * 0.30 : edge * t, y = (i > rings - 5 ? mix(rise(edge), -3.2, ((i - rings + 5) / 5) ** 0.8) : rise(r)) + 0.55 * (fbm(s * r * 0.9 + 40, k * r * 0.9 + 40, 3, 42) - 0.5) * (i > rings - 9 ? 1.6 : 0.4);
    spot.push(s * r, y, k * r); tint.push(c.r, c.g, c.b); if (i < rings) { const [p, q] = [i * sides + j, i * sides + (j + 1) % sides]; index.push(p, p + sides, q, q, p + sides, q + sides); }
  }
  const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); shape.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3)); shape.setAttribute('uv', new BufferAttribute(new Float32Array(spot.length / 3 * 2), 2)); shape.setIndex(index); shape.computeVertexNormals();
  return new Mesh(shape, skin({ rim: 1, uniforms: worn('rock', rock), lib: `uniform sampler2D rockArt, rockNor; ${TRIPLANAR}`, paint: `vec3 rest = normalize(vRest), w = weigh(rest, 4.0), dx = dFdx(vSpot), dy = dFdy(vSpot), a = around(rockArt, vSpot, dx, dy, w, ${per(rock)} * 1.4) * ${(rock.gain / 0.105).toFixed(3)}; float l = dot(a, vec3(0.30, 0.55, 0.15)); base = mix(vec3(0.085, 0.092, 0.105), base, smoothstep(0.62, 0.86, rest.y)) * mix(vec3(l), a, 0.5); base *= mix(0.45, 1.0, smoothstep(-1.2, -0.5, vSpot.y)); n = normalize(n + aroundBend(rockNor, vSpot, dx, dy, w, ${per(rock)} * 1.4)); gloss = 0.3 * smoothstep(-0.5, -1.1, vSpot.y);
    // 家の間の、通りの明かり
    add = base * vec3(1.0, 0.44, 0.15) * (1.0 - dawn) * 1.5 * smoothstep(0.44, 0.62, texture(grain, vSpot * 0.043).r) * smoothstep(20.5, 19.0, length(vSpot.xz));` }));
}
