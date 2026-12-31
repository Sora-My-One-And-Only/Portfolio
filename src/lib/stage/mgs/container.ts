import { BufferAttribute, BufferGeometry, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, PlaneGeometry, type Texture, TorusGeometry, type Vector3Tuple } from 'three';
import { bit, fuse, slab } from '../parts';
import { tint } from '../shades';
import type { Looks } from './looks';
import { sheet } from './picture';
import { rod } from './props';

/** 貨物の箱（m）。絵を掛ける長い面が、z = 0 */
export const BOX = { w: 3.05, h: 2.52, d: 2.30 } as const;
/** 絵：幅と、真ん中の高さ */
export const ART = { w: 2.66, y: 1.20 } as const;
/** 波板。山と谷を、角の立った面で作る。長さは x、高さは y、山が +z */
function ribs(long: number, high: number, pitch = 0.198, deep = 0.034) {
  const line: [number, number][] = [], many = Math.round(long / pitch), p = long / many; for (let i = 0; i < many; i++) { const x = -long / 2 + i * p; line.push([x, 0], [x + p * 0.34, 0], [x + p * 0.5, -deep], [x + p * 0.84, -deep]); } line.push([long / 2, 0]);
  const spot: number[] = [], normal: number[] = [], index: number[] = [], rows = 4; line.slice(1).forEach(([x, z], i) => { const [u, w] = line[i], l = Math.hypot(x - u, z - w), n = [-(z - w) / l, 0, (x - u) / l]; for (let j = 0; j < rows; j++) { const from = spot.length / 3; for (const [a, b, y] of [[u, w, j], [x, z, j], [u, w, j + 1], [x, z, j + 1]]) { spot.push(a, y / rows * high, b); normal.push(...n); } index.push(from, from + 1, from + 2, from + 1, from + 3, from + 2); } });
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3)); one.setIndex(index); return one;
}
/** 箱 1 つ分の形。白い所が、塗りの色になる。真ん中の下が原点、長い面が z = 0 から奥へ */
export function hull(plain = false) {
  const { w: W, h: H, d: D } = BOX, w = '#ffffff', dark = '#20211f', A = 0.62, parts: BufferGeometry[] = [], P = 0.12, on = (shape: BufferGeometry, at: Vector3Tuple, turn: Vector3Tuple = [0, 0, 0], hex = w, gloss = 0.30, age = A) => parts.push(bit(shape, hex, { at, turn }, gloss, age));
  on(ribs(W - P * 2, H - 0.26), [0, 0.18, -0.030]); on(ribs(W - P * 2, H - 0.26), [0, 0.18, -D + 0.030], [0, Math.PI, 0]); on(ribs(D - P * 2, H - 0.26), [W / 2 - 0.030, 0.18, -D / 2], [0, Math.PI / 2, 0]);
  for (const x of [-1, 1]) for (const z of [0, 1]) { on(slab(P, H - 0.24, P, 0.014), [x * (W - P) / 2, H / 2, -P / 2 - z * (D - P)], [0, 0, 0], w, 0.32, 0.75); for (const y of [0, 1]) { const at: Vector3Tuple = [x * (W - 0.168) / 2, 0.06 + y * (H - 0.12), -0.074 - z * (D - 0.148)]; on(slab(0.176, 0.12, 0.156, 0.016), at, [0, 0, 0], w, 0.34, 0.85); on(new CylinderGeometry(0.031, 0.031, 0.004, 18).scale(1.45, 1, 1).rotateX(Math.PI / 2), [at[0], at[1], at[2] + (z ? -0.079 : 0.079)], [0, 0, 0], dark, 0.1, 0); on(new CylinderGeometry(0.031, 0.031, 0.004, 18).scale(1.3, 1, 1).rotateZ(Math.PI / 2), [at[0] + x * 0.089, at[1], at[2]], [0, 0, 0], dark, 0.1, 0); } }
  for (const z of [0, 1]) { on(slab(W - 0.34, 0.10, 0.07, 0.012), [0, H - 0.055, -0.040 - z * (D - 0.08)]); on(slab(W - 0.34, 0.145, 0.08, 0.012), [0, 0.095, -0.046 - z * (D - 0.09)], [0, 0, 0], w, 0.3, 0.8); if (!plain) for (const x of [-1, 1]) on(slab(0.36, 0.088, 0.012, 0.004), [x * 0.52, 0.090, z ? -D + 0.002 : -0.0055], [0, 0, 0], dark, 0.12, 0); }
  for (const y of [0.10, H - 0.055]) on(slab(0.08, 0.12, D - 0.32, 0.012), [W / 2 - 0.045, y, -D / 2]); on(slab(W - 0.16, 0.03, D - 0.16, 0.01), [0, H - 0.012, -D / 2], [0, 0, 0], w, 0.26, 0.9);
  // 左の端は、両開きの扉。縦の棒と、取っ手
  const E = -W / 2; for (const s of [-1, 1]) { const mid = -D / 2 + s * (D / 4 - 0.055); on(slab(0.045, H - 0.30, D / 2 - 0.13, 0.010), [E + 0.045, H / 2, mid]); for (let k = 0; k < 3; k++) on(slab(0.02, 0.46, D / 2 - 0.28, 0.010), [E + 0.016, 0.52 + k * 0.66, mid], [0, 0, 0], w, 0.3, 0.55); for (const t of [-0.30, 0.24]) { const z = mid + t; parts.push(rod([E - 0.026, 0.14, z], [E - 0.026, H - 0.14, z], 0.017, '#b9bdb6', 0.42, 0.7, 12)); for (const y of [0.20, 0.9, 1.6, H - 0.20]) on(slab(0.034, 0.075, 0.075, 0.008), [E - 0.012, y, z], [0, 0, 0], w, 0.34, 0.8); on(slab(0.014, 0.036, 0.30, 0.006), [E - 0.054, 1.02, z + 0.10], [0.06, 0, 0], '#b9bdb6', 0.42, 0.7); } }
  return fuse(parts);
}
/** 札：番号の書かれた、型抜きの文字。row は、何段目か（全部で many 段） */
export function code(art: Texture, row: number, many: number, wide: number, high: number) { const one = new PlaneGeometry(wide, high), uv = one.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - (row + 1 - uv.getY(i)) / many); return new Mesh(one, new MeshStandardMaterial({ map: art, transparent: true, depthWrite: false, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 })); }

/** 絵の掛かった、貨物の箱。ひもで四隅を引いた布に、作品の絵が刷ってある */
export function cargo(shape: BufferGeometry, looks: Looks, codes: Texture, many: number) {
  const all = new Group(), body = new InstancedMesh(shape, looks.steel, 1), print = sheet(ART.w), mark = code(codes, 0, many, 1.16, 0.19), side = code(codes, 0, many, 0.98, 0.16); body.setMatrixAt(0, new Matrix4()); body.setColorAt(0, tint('#fff')); body.castShadow = body.receiveShadow = true; body.frustumCulled = false; print.all.position.set(0, ART.y, 0.016); mark.position.set(-BOX.w / 2 + 0.80, 2.225, 0.001); side.position.set(-BOX.w / 2 - 0.002, 2.21, -BOX.d * 0.27); side.rotation.y = -Math.PI / 2; mark.receiveShadow = true;
  const cords = new Group(), look = looks.kit, line = new CylinderGeometry(0.0062, 0.0062, 1, 7).rotateX(Math.PI / 2), ring = new TorusGeometry(0.020, 0.0052, 8, 20), eyes = [-1, 1].flatMap(x => [-1, 1].map(y => ({ x, y, cord: new Mesh(bit(line.clone(), '#b8a98c'), look), ring: new Mesh(bit(ring.clone(), '#8c8f8c', {}, 0.6, 10.9), looks.metal) }))); eyes.forEach(({ cord, ring: r }) => cords.add(cord, r)); line.dispose(); ring.dispose(); all.add(body, print.all, mark, side, cords);
  const shift = (one: Mesh, row: number) => { const uv = one.geometry.getAttribute('uv'), base = [1, 1, 0, 0]; for (let i = 0; i < 4; i++) uv.setY(i, 1 - (row + 1 - base[i]) / many); uv.needsUpdate = true; };
  return {
    all, print,
    dress(hex: string, row: number) { body.setColorAt(0, tint(hex)); body.instanceColor!.needsUpdate = true; shift(mark, row); shift(side, row); },
    /** 絵の縦横の比が決まったら、布と、ひもの長さを合わせる */
    fit(ratio: number) { print.fit(ratio); const h = ART.w / ratio; eyes.forEach(({ x, y, cord, ring: r }) => { const a: Vector3Tuple = [x * (ART.w / 2 + 0.018), ART.y + y * (h / 2 + 0.018), 0.024], b: Vector3Tuple = [x * (BOX.w / 2 - 0.07), ART.y + y * (h / 2 + 0.16), 0.020]; r.position.set(...a); cord.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.022); cord.scale.z = Math.hypot(a[0] - b[0], a[1] - b[1]); cord.lookAt(cord.position.x + (b[0] - a[0]), cord.position.y + (b[1] - a[1]), cord.position.z); }); },
  };
}
