import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Quaternion, Shape, SphereGeometry, Vector2, Vector3, type Vector3Tuple } from 'three';
import { shadowed } from '../doll';
import { dice, fbm, mix, ramp } from '../maths';
import { bit, fuse, lump } from '../parts';
import { cone, flare, glows } from './beam';
import type { Looks } from './looks';
import { FLOOR, LIT, POST, TOWER } from './tones';

/** 高さの式から、でこぼこの地面を作る。us・vs は、横と奥の場所（手前ほど細かく）。at は、高さと、岩の出ている量（0 で砂）。重いので、休みをはさむ */
export async function field(us: number[], vs: number[], at: (x: number, z: number) => [high: number, bare: number], rest: () => Promise<void>) {
  const c = us.length, spot = new Float32Array(c * vs.length * 3), info = new Float32Array(c * vs.length * 2), index: number[] = []; for (let j = 0; j < vs.length; j++) { us.forEach((x, i) => { const [y, bare] = at(x, vs[j]), a = j * c + i; spot.set([x, y, vs[j]], a * 3); info.set([bare, 1], a * 2); if (i < c - 1 && j < vs.length - 1) index.push(a, a + 1, a + c, a + 1, a + c + 1, a + c); }); if (j % 24 === 23) await rest(); }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(spot, 3)); one.setAttribute('uv', new BufferAttribute(info, 2)); one.setAttribute('color', new BufferAttribute(new Float32Array(spot.length).fill(1), 3)); one.setIndex(index); one.computeVertexNormals(); await rest(); return one;
}
export const steps = (from: number, to: number, many: number, bow = 1) => Array.from({ length: many + 1 }, (_, i) => { const k = i / many; return from + (to - from) * (bow === 1 ? k : k ** bow); });
/** 割れ目で区切られた、平たい岩：[その岩の高さと傾き（m）, 割れ目からの遠さ（0 が、割れ目）] */
function slabs(x: number, z: number, size: number, salt: number): [number, number] {
  const u = x / size + (fbm(x * 1.7 + salt, z * 1.7, 2, salt) - 0.5) * 0.7, v = z / size * 1.35 + (fbm(x * 1.7, z * 1.7 + salt, 2, salt + 1) - 0.5) * 0.7, iu = Math.floor(u), iv = Math.floor(v); let near = 9, next = 9, high = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const p = iu + i, q = iv + j, du = u - p - 0.12 - 0.76 * dice(p, q, salt), dv = v - q - 0.12 - 0.76 * dice(p, q, salt + 1), d = Math.hypot(du, dv); if (d < near) { next = near; near = d; high = dice(p, q, salt + 2) - 0.5 + (dice(p, q, salt + 3) - 0.5) * du * 0.9 + (dice(p, q, salt + 4) - 0.4) * dv * 0.9; } else if (d < next) next = d; }
  return [high * size * 0.30, next - near];
}
/** 兔のいる、崖の縁。ここから先は、すとんと落ちる */
const brink = (x: number) => -0.80 - 0.42 * fbm(x * 0.8 + 2, 1, 3, 4) + 0.30 * ramp(2.6, 4.2, x);
/** 尾根の地面：割れた岩が、吹き寄せられた砂から顔を出している */
export function crag(x: number, z: number): [number, number] {
  const past = Math.max(0, brink(x) - z), calm = ramp(1.10, 0.50, Math.hypot((x - 1.34) / 1.25, z * 1.05)), base = ramp(2.4, 5.4, x) * 1.15 - ramp(-0.8, -5.5, x) * 0.85 - past ** 1.25 * 3.4 - Math.max(0, z - 2.2) * 0.30, [a, ea] = slabs(x, z, 0.92, 3), [b, eb] = slabs(x + 5, z, 0.33, 11);
  const out = ramp(0.40, 0.62, fbm(x * 0.55 + 1.5, z * 0.75 + 2, 3, 2)) * 0.9 + ramp(0.5, 0.05, z - brink(x)) * 0.55 + ramp(2.2, 3.6, x) * 0.5, rock = a + b * 0.42 - 0.055 * ramp(0.10, 0.0, ea) - 0.018 * ramp(0.09, 0.0, eb) - 0.20 + 0.24 * out + (fbm(x * 9, z * 9, 2, 6) - 0.5) * 0.014, sand = (fbm(x * 0.8 + 4, z * 0.8, 3, 9) - 0.5) * 0.16 + (fbm(x * 5, z * 6, 2, 8) - 0.5) * 0.012, up = rock - sand;
  return [base + mix(sand + (up > 0.03 ? up : up < -0.03 ? 0 : (up + 0.03) ** 2 / 0.12), -0.004, calm), ramp(-0.012, 0.016, up) * (1 - calm)];
}
export const ledge = (x: number, z: number) => crag(x, z)[0];
/** 乾いた草の株。1 枚ずつ、曲がった葉の面でできている */
export function tufts(places: Vector3Tuple[], size = 1) {
  const blades: number[] = [], tint: number[] = [], index: number[] = []; for (let b = 0; b < 15; b++) { const a = b * 2.4, r = 0.03 * dice(b, 1), h = 0.16 + 0.26 * dice(b, 2), out = 0.05 + 0.20 * dice(b, 3), n = blades.length / 3; for (let j = 0; j <= 5; j++) { const t = j / 5, w = 0.0048 * (1 - t) ** 0.6, [cx, cz] = [Math.cos(a) * (r + out * t * t), Math.sin(a) * (r + out * t * t)]; for (const s of [-1, 1]) { blades.push(cx - Math.sin(a) * w * s, h * t * (1 - 0.22 * t), cz + Math.cos(a) * w * s); const k = 0.45 + 0.6 * t; tint.push(0.40 * k, 0.34 * k, 0.20 * k); } if (j) index.push(n + j * 2 - 2, n + j * 2 - 1, n + j * 2, n + j * 2 - 1, n + j * 2 + 1, n + j * 2); } }
  const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(new Float32Array(blades), 3)); shape.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3)); shape.setIndex(index); shape.computeVertexNormals();
  const one = new InstancedMesh(shape, new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.95 }), places.length), m = new Matrix4(), up = new Vector3(0, 1, 0), at = new Vector3(), q = new Quaternion(), s = new Vector3(); one.castShadow = one.receiveShadow = true; one.frustumCulled = false; places.forEach((p, i) => one.setMatrixAt(i, m.compose(at.set(...p), q.setFromAxisAngle(up, dice(i, 4) * 6.28), s.setScalar(size * (0.7 + 0.6 * dice(i, 5)))))); return one;
}
/** 割れた石 1 つ：玉を、いくつもの面で切り落とす */
export function stone(seed: number, fine = 1) {
  const one = new SphereGeometry(1, Math.round(26 * fine), Math.round(17 * fine)), at = one.getAttribute('position'), v = new Vector3(), cuts = Array.from({ length: 11 }, (_, i) => { const a = dice(seed, i, 1) * 6.28, y = dice(seed, i, 2) * 1.9 - 0.9, r = Math.sqrt(1 - y * y); return { n: new Vector3(Math.cos(a) * r, y, Math.sin(a) * r), d: 0.62 + 0.26 * dice(seed, i, 3) }; });
  for (let i = 0; i < at.count; i++) { v.fromBufferAttribute(at, i); for (const { n, d } of cuts) { const over = v.dot(n) - d; if (over > 0) v.addScaledVector(n, -over * 0.94); } const k = 1 + (fbm(v.x * 2.3 + seed, v.y * 2.3 + v.z * 1.7, 3, seed) - 0.5) * 0.17; at.setXYZ(i, v.x * k, v.y * k * 0.74, v.z * k); }
  one.computeVertexNormals(); return one;
}
/** 転がっている石 */
export const stones = (list: [Vector3Tuple, number][]) => fuse(list.map(([at, r], i) => lump(stone(i + 3, r > 0.08 ? 1 : 0.45).scale(r * (0.9 + 0.4 * dice(i, 6)), r, r).rotateY(dice(i, 2) * 6.28).translate(...at), 0.06)));
const white = (one: BufferGeometry) => { one.setAttribute('color', new BufferAttribute(new Float32Array(one.getAttribute('position').count * 3).fill(1), 3)); return one; };

/** 段になった岩の層 */
function strata(y: number, x: number, z: number, step: number) { const wob = (fbm(x * 0.03 + 3, z * 0.03, 3, 7) - 0.5) * step * 2.4, n = (y + wob) / step, k = Math.floor(n); return (k + ramp(0.45, 0.92, n - k)) * step - wob; }
function valley(x: number, z: number) {
  const pad = ramp(95, 50, Math.hypot(x - POST[0], (z - POST[2]) * 1.2)), hump = 24 * ramp(34, 5, Math.hypot((x - TOWER[0]) * 0.8, (z - TOWER[2]) * 0.62)) + 20 * ramp(26, 78, x - TOWER[0] * 0.6) * ramp(-190, -60, z), spur = hump * (0.80 + 0.40 * fbm(x * 0.07, z * 0.07, 4, 5)), far = ramp(170, 520, -z), side = ramp(70, 240, Math.abs(x + 10)), big = fbm(x * 0.0062 + 4, z * 0.0062, 4, 3), rib = Math.abs(fbm(x * 0.018 + 9, z * 0.018, 4, 6) - 0.5) * 2;
  const high = mix((fbm(x * 0.03, z * 0.03, 3, 1) - 0.5) * 7 * (1 - pad), (big - 0.26) * 172 * (1 - 0.42 * rib), Math.max(far, side * 0.55)) + spur; return FLOOR + mix(high, strata(high, x, z, hump > 2 ? 2.6 : 9), hump > 2 ? 0.85 : 0.55 * Math.max(far, side));
}
/** 谷の基地：天幕・見張り台・貨物の箱・灯り。遠くなので、形は大きな塊だけ */
function outpost(looks: Looks) {
  const parts: BufferGeometry[] = [], [ox, oy, oz] = POST, CLOTH = '#6d6a50', WOOD = '#4c4437', put = (shape: BufferGeometry, hex: string, x: number, y: number, z: number, turn = 0) => parts.push(bit(shape, hex, { at: [ox + x, oy + y, oz + z], turn: [0, turn, 0] }));
  const roof = new Shape([new Vector2(-2.9, 0), new Vector2(-2.7, 1.1), new Vector2(0, 3.3), new Vector2(2.7, 1.1), new Vector2(2.9, 0)]), tent = (x: number, z: number, long: number, turn: number) => { put(new ExtrudeGeometry(roof, { depth: long, bevelEnabled: false }).translate(0, 0, -long / 2), CLOTH, x, 0, z, turn); put(new BoxGeometry(1.5, 1.9, 0.06), '#ffca82', x + Math.sin(turn) * long / 2, 0.95, z + Math.cos(turn) * long / 2 + 0.03, turn); }, tower = (x: number, y: number, z: number, h: number) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) put(new BoxGeometry(0.28, h, 0.28), WOOD, x + a * 1.3, y + h / 2, z + b * 1.3); for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { put(new BoxGeometry(3.3, 0.16, 0.16).rotateZ(s * 0.72), WOOD, x, y + h * (k + 0.5) / 3, z + 1.3); put(new BoxGeometry(0.16, 0.16, 3.3).rotateX(s * 0.72), WOOD, x + 1.3 * s, y + h * (k + 0.5) / 3, z); } put(new BoxGeometry(3.8, 0.22, 3.8), WOOD, x, y + h, z); put(new BoxGeometry(3.8, 0.9, 0.12), WOOD, x, y + h + 0.6, z + 1.85); put(new BoxGeometry(0.12, 0.9, 3.8), WOOD, x - 1.85, y + h + 0.6, z); put(new BoxGeometry(0.12, 0.9, 3.8), WOOD, x + 1.85, y + h + 0.6, z); for (const s of [-1, 1]) put(new BoxGeometry(0.2, 2.1, 0.2), WOOD, x + s * 1.7, y + h + 1.2, z); put(new BoxGeometry(4.6, 0.16, 4.4).rotateX(0.10), '#57503f', x, y + h + 2.4, z); };
  tent(-26, 9, 8, 0.7); tent(-13, -2, 9, 0.5); tent(4, 8, 8, -0.55); tent(21, 3, 9, -0.8); tent(33, 14, 7, -0.4); tower(-36, 0, 8, 8); tower(TOWER[0] - ox, TOWER[1] - oy, TOWER[2] - oz, 6.4); for (const [x, y, z, t, hex] of [[14, 1.3, -12, 0.1, '#6b4531'], [14.6, 3.9, -12, 0.16, '#4d5a48'], [21, 1.3, -14, -0.2, '#54616a'], [-3, 1.3, -14, 0.6, '#7a4a2c']] as const) put(new BoxGeometry(6, 2.6, 2.4), hex, x, y, z, t);
  for (let i = 0; i < 17; i++) put(new BoxGeometry(2.3, 1.5 + 0.2 * dice(i, 1), 1.5), '#6a6250', -42 + i * 2.5 + (i > 8 ? 9 : 0), 0.7, 20 + 2.2 * Math.sin(i * 0.4), 0.05 * Math.sin(i * 3)); for (const [x, y, z] of LIT.slice(0, 4)) put(new CylinderGeometry(0.10, 0.16, 9, 6), '#3a3a38', x - ox, y - FLOOR - 4.5, z - oz);
  return new Mesh(fuse(parts), looks.hills);
}
/** 表紙の景色 */
export async function ridge(looks: Looks, rest: () => Promise<void>) {
  const all = new Group(), near = shadowed(await field([...steps(-7.5, -3.95, 34), ...steps(-3.92, 4.1, 290), ...steps(4.15, 7.5, 34)], [...steps(3.4, 2.5, 12), ...steps(2.46, -2.9, 188)], crag, rest), looks.land), far = new Mesh(await field([...steps(-430, -60, 44, 0.8), ...steps(-57, 100, 104), ...steps(104, 470, 44, 1.25)], [...steps(-9, -190, 118), ...steps(-196, -760, 64, 1.3)], (x, z) => [valley(x, z), 0], rest), looks.hills), at = (x: number, z: number): Vector3Tuple => [x, ledge(x, z), z]; far.receiveShadow = false;
  const big: [Vector3Tuple, number][] = [[[2.36, 0, -0.40], 0.26], [[2.72, 0, 0.12], 0.17], [[-1.62, 0, 0.16], 0.22], [[-2.05, 0, 0.42], 0.13], [[0.18, 0, -0.62], 0.12], [[3.35, 0, 0.9], 0.20], [[-3.2, 0, 1.15], 0.19]], small = Array.from({ length: 190 }, (_, i): [Vector3Tuple, number] => { const k = i % 7 < 3 ? big[i % big.length][0] : null, x = k ? k[0] + (dice(i, 3, 9) - 0.5) * 1.3 : -5 + 10 * dice(i, 3, 9), z = k ? k[2] + (dice(i, 4, 9) - 0.4) * 0.9 : -0.7 + 3.0 * dice(i, 4, 9); return [[x, 0, z], 0.007 + 0.040 * dice(i, 5, 9) ** 3]; }).filter(([[x, , z]]) => Math.hypot(x - 1.34, z) > 0.48);
  const loose = shadowed(white(stones([...big, ...small].map(([[x, , z], r]) => [[x, ledge(x, z) + r * 0.22, z], r]))), looks.land), grass = tufts([[0.44, -0.42], [0.36, -0.16], [2.16, -0.02], [2.34, 0.34], [-1.18, 0.30], [-1.30, 0.02], [-2.4, 0.9], [3.1, 0.7], [0.1, 1.1], [-0.4, -0.5]].map(([x, z]) => at(x, z)), 0.92);
  // 灯りのにじみ・探照灯・レンズの光。探照灯は、右の尾根の見張り台から、谷をゆっくり掃いていて、ときどき、こちらを向く
  const halos = glows([...LIT.slice(0, 6).map(([x, y, z, hex], i): [Vector3Tuple, string, number, number] => [[x, y, z], hex, i < 4 ? 5 : 3, i < 4 ? 7 : 4]), [[0, 0, 0], '#ffd9a0', 0, 2], [[0, 0, 0], '#ffd9a0', 0, 2]]), light: Vector3Tuple = [TOWER[0], TOWER[1] + 8.0, TOWER[2] + 1.6], beam = cone(120, 11, 0.5), shine = flare(); beam.one.position.set(...light); all.add(near, far, loose, grass, outpost(looks), halos.one, beam.one);
  return {
    all, grass, shine, light,
    /** 夜明け前の章では、同じ谷を、左右に裏返して、反対の岸から見る */
    dawn(on: boolean) { all.scale.x = on ? -1 : 1; looks.hour.flip.value = all.scale.x; looks.hour.sunset.value.set(on ? '#ff9f74' : '#ff9a5c').multiplyScalar(on ? 0.34 : 0.5); looks.hour.sunside.value.set(on ? 0.30 : 0.92, on ? 0.20 : 0.36, on ? -1 : -0.42).normalize(); },
    /** face は、探照灯がこちらを向いている量（0〜1）、yaw は光の向き（0 で、まっすぐこちら）、truck は、谷を走る車の道のり（0〜1） */
    set(yaw: number, face: number, truck: number) { beam.one.rotation.set(0.10 + 0.12 * Math.abs(yaw), Math.atan2(1.3 - light[0], -light[2]) + yaw, 0, 'YXZ'); beam.own.much.value = 0.34 + 0.25 * face; const x = mix(-150, -8, truck), z = -170 + 40 * truck + 14 * Math.sin(truck * 7); [0, 1].forEach(i => halos.put(6 + i, [x + i * 1.6, valley(x, z) + 1.4, z + i * 0.5], 2.4, '#ffe2b4', 2.6 * ramp(0, 0.05, truck) * ramp(1, 0.94, truck))); },
  };
}
