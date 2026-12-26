import { BoxGeometry, type BufferGeometry, CylinderGeometry, Group, LatheGeometry, type Material, Mesh, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { clay } from '../clay';
import { grid, loose, part, weld } from '../forge';

const W = '#ffffff', K = '#0c0707', [ARM, FORE, THIGH, SHIN] = [0.20, 0.20, 0.27, 0.27];
export interface Dress { coat: Material; fur: Material; hat: Material; ears: Material; /** 頂点の色のまま刷るもの（目・首巻き・靴） */ bits: Material }

/** 帽子をかぶった、長い耳の兎。腰のつけ根が原点で、前が +z。主役（hero）の耳は、標志と同じ、木活字の「II」 */
export async function gang(rest: () => Promise<void>) {
  const torso = await clay([
    { a: [0, 0.05, 0], r: 0.158, size: [1.06, 1, 0.92], color: W, k: 0.08 }, { a: [0, 0.27, -0.005], r: 0.160, size: [1, 1.05, 0.88], color: W, k: 0.08 }, { a: [0.115, 0.375, 0], r: 0.070, color: W, k: 0.07, twin: true },
    { a: [0, -0.06, -0.075], r: 0.160, size: [1.12, 0.62, 0.95], color: W, k: 0.07 } ], 0.022, rest);
  const skull = await clay([
    { a: [0, 0.165, 0.01], r: 0.202, size: [1.02, 0.93, 0.95], color: W, k: 0.06 }, { a: [0.082, 0.095, 0.115], r: 0.088, color: W, k: 0.06, twin: true }, { a: [0, 0.125, 0.165], r: 0.066, color: W, k: 0.05 } ], 0.022, rest);
  await rest();
  const crown = new LatheGeometry([[0, 0.150], [0.075, 0.156], [0.128, 0.186], [0.146, 0.150], [0.158, 0.06], [0.168, 0]].map(([x, y]) => new Vector2(x, y)), 22); crown.scale(0.98, 1.06, 1.08);
  const brim = grid((u, v) => { const a = u * Math.PI * 2, r = 0.150 + 0.225 * v, [x, z] = [Math.sin(a) * r, Math.cos(a) * r * 1.10], side = Math.abs(x) / 0.375; return [x * (1 - 0.10 * side * v), 0.115 * side ** 2.2 - 0.045 * (z / 0.4) ** 2 * v, z]; }, 36, 5, () => W);
  const hat = weld([loose(part(crown, W)), loose(brim), loose(part(grid((u, v) => { const a = u * Math.PI * 2, r = 0.150 + 0.225 * v, [x, z] = [Math.sin(a) * r, Math.cos(a) * r * 1.10], side = Math.abs(x) / 0.375; return [x * (1 - 0.10 * side * v), 0.115 * side ** 2.2 - 0.045 * (z / 0.4) ** 2 * v - 0.016, z]; }, 36, 5, () => W).toNonIndexed(), W))]), band = part(new CylinderGeometry(0.160, 0.171, 0.036, 22, 1, true), '#c4141b', { at: [0, 0.030, 0], size: [0.99, 1, 1.09] });
  const slab = (w: number, h: number, y: number) => part(new BoxGeometry(w, h, 0.078), W, { at: [0, y, 0] });
  const wood = weld([slab(0.120, 0.050, 0.02), slab(0.074, 0.42, 0.23), slab(0.126, 0.062, 0.455)]), soft = loose(await clay([{ a: [0, 0.02, 0], b: [0, 0.20, 0], r: 0.040, r2: 0.062, color: W }, { a: [0, 0.20, 0], b: [0, 0.43, -0.02], r: 0.062, r2: 0.022, color: W }], 0.018, rest));
  const button = (s: number, x: string) => { const at = [0.088 * s, 0.180, 0.190] as [number, number, number], bar = (a: number) => part(new BoxGeometry(0.012, 0.060, 0.010), x, { at: [at[0] + 0.006 * s, at[1], at[2] + 0.012], turn: [0, 0.42 * s, a] }); return [part(new CylinderGeometry(0.054, 0.054, 0.012, 18), K, { at, turn: [Math.PI / 2, 0, -0.42 * s] }), part(new CylinderGeometry(0.044, 0.044, 0.018, 18), '#f3efe6', { at, turn: [Math.PI / 2, 0, -0.42 * s] }), bar(0.78), bar(-0.78)]; };
  const face = (hero: boolean) => weld([...button(1, K), ...button(-1, hero ? '#dc0a10' : K), part(new SphereGeometry(0.020, 8, 6), K, { at: [0, 0.150, 0.228], size: [1.2, 0.8, 0.8] })]), faces = [face(false), face(true)];
  const knot = weld([part(new TorusGeometry(0.098, 0.040, 7, 18), '#c4141b', { at: [0, 0.445, 0.012], turn: [Math.PI / 2 - 0.10, 0, 0], size: [1, 1, 0.9] }), loose(grid((u, v) => [(u - 0.5) * 0.22 * (1 - v), 0.440 - 0.15 * v, 0.118 + 0.035 * Math.sin(v * 2.4)], 4, 3, () => '#c4141b')), part(new TorusGeometry(0.158, 0.016, 5, 24), K, { at: [0, 0.095, 0], turn: [Math.PI / 2, 0, 0], size: [1.02, 0.90, 1] }), part(new BoxGeometry(0.050, 0.040, 0.02), '#f3efe6', { at: [0, 0.095, 0.150] })]);
  const strip = loose(grid((u, v) => [(u - 0.5) * (0.055 + 0.045 * v) - 0.02 * Math.sin(v * 5), -0.02 - 0.06 * v + 0.03 * Math.sin(v * 7), -0.42 * v], 2, 8, (_, v) => (v > 0.85 ? '#8a1d12' : '#c4141b')));
  const limb = (a: number, b: number, long: number, tint = W) => weld([part(new CylinderGeometry(b, a, long, 9), tint, { at: [0, -long / 2, 0], turn: [Math.PI, 0, 0] }), part(new SphereGeometry(a, 9, 7), tint), part(new SphereGeometry(b, 9, 7), tint, { at: [0, -long, 0] })]);
  const pieces = { torso, skull, hat, band, wood, soft, knot, strip, arm: limb(0.058, 0.050, ARM), fore: limb(0.050, 0.043, FORE), paw: part(new SphereGeometry(0.052, 10, 8), W, { at: [0, -FORE - 0.022, 0.006] }), thigh: limb(0.082, 0.064, THIGH), shin: limb(0.060, 0.050, SHIN), boot: weld([part(new CylinderGeometry(0.066, 0.054, 0.16, 10), K, { at: [0, -SHIN + 0.05, 0] }), part(new SphereGeometry(0.062, 10, 7), K, { at: [0, -SHIN - 0.045, 0.050], size: [0.92, 0.72, 1.75] })]) };

  return ({ coat, fur, hat: felt, ears: earth, bits }: Dress, hero = false) => {
    const root = new Group(), chest = new Group(), head = new Group(), cap = new Group(), flag = new Group(), put = (shape: BufferGeometry, m: Material, to: Group) => { const one = new Mesh(shape, m); to.add(one); return one; };
    root.add(chest); put(pieces.torso, coat, chest); put(pieces.knot, bits, chest); chest.add(head, flag); head.position.set(0, 0.45, 0.01); put(pieces.skull, fur, head); put(faces[+hero], bits, head); flag.position.set(-0.05, 0.45, -0.10); put(pieces.strip, bits, flag);
    // 帽子は、耳ごと持ち上がる。耳は、帽子の天辺を突き抜けている
    head.add(cap); cap.position.set(0, 0.285, -0.015); cap.rotation.x = -0.06; put(pieces.hat, felt, cap); put(pieces.band, bits, cap);
    const ears = [1, -1].map(s => { const g = new Group(); g.position.set(0.070 * s, 0.395, -0.03); g.rotation.set(-0.10, 0, -0.10 * s); put(hero ? pieces.wood : pieces.soft, earth, g); head.add(g); return g; });
    const chain = (s: number, x: number, y: number, z: number, long: number, a: BufferGeometry, b: BufferGeometry, m: Material, ends: [BufferGeometry, Material], to: Group) => { const up = new Group(), low = new Group(); up.position.set(x * s, y, z); low.position.set(0, -long, 0); put(a, m, up); put(b, m, low); put(ends[0], ends[1], low); up.add(low); to.add(up); return { up, low, s }; };
    const arms = [1, -1].map(s => chain(s, 0.160, 0.375, 0, ARM, pieces.arm, pieces.fore, coat, [pieces.paw, fur], chest)), legs = [1, -1].map(s => chain(s, 0.088, -0.01, 0.02, THIGH, pieces.thigh, pieces.shin, coat, [pieces.boot, bits], root));
    /** 手足 1 本の向き。前へ fore、外へ out、先の関節を bend だけ曲げる（前が正） */
    const pose = (one: { up: Group; low: Group; s: number }, fore: number, out: number, bend: number, twist = 0) => { one.up.rotation.set(-fore, twist * one.s, out * one.s); one.low.rotation.x = -bend; };
    return {
      root, chest, head, cap, ears, flag, arms, legs, pose,
      /** 馬の上：手綱を持って、馬の揺れに、少し遅れて付いていく */
      ride(u: number, fast: number) { const sway = Math.sin(u * Math.PI * (fast > 0.5 ? 2 : 4) - 0.7); legs.forEach(one => pose(one, 1.02 + 0.05 * sway * fast, 0.50, -1.10 - 0.25 * fast)); arms.forEach(one => pose(one, 0.42 + 0.30 * fast + 0.05 * sway, 0.10, 1.10 - 0.30 * fast, -0.25)); chest.rotation.x = 0.03 + 0.42 * fast + 0.03 * sway; head.rotation.x = -0.02 - 0.34 * fast - 0.03 * sway; ears.forEach((one, i) => { one.rotation.x = -0.10 - 0.55 * fast - 0.07 * sway * (i ? 1 : 0.7); }); flag.rotation.x = 0.55 - 0.65 * fast + 0.12 * Math.sin(u * 9); flag.rotation.y = 0.16 * Math.sin(u * 7 + 1); },
      /** 腰かける */
      sit() { legs.forEach(one => pose(one, 1.42, 0.12, -1.36)); chest.rotation.x = 0.12; flag.rotation.x = 1.15; },
      /** 立つ */
      stand() { legs.forEach(one => pose(one, 0.02, 0.05, -0.04)); arms.forEach(one => pose(one, 0.08, 0.14, 0.22)); flag.rotation.x = 1.15; },
    };
  };
}
export type Folk = ReturnType<Awaited<ReturnType<typeof gang>>>;
