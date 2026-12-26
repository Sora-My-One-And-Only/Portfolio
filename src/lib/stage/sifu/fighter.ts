import { BoxGeometry, type BufferGeometry, CapsuleGeometry, CylinderGeometry, DoubleSide, Group, LatheGeometry, Mesh, Quaternion, SphereGeometry, TorusGeometry, Vector2, Vector3, type Vector3Tuple } from 'three';
import { clay } from '../clay';
import { limb } from '../limb';
import { clamp, mix, ramp } from '../maths';
import { bit, fuse, lump, solid } from '../parts';
import { strip } from '../strip';
import { painted } from './look';

const [FUR, COAT, TRIM, PANTS, SASH, CREAM, SHOE, WOOD, GOLD] = ['#2b1c19', '#33211f', '#1d1312', '#4a3226', '#c01a1a', '#efe5d3', '#1a1412', '#7a3a22', '#c79a4a'];
const [THIGH, SHIN, UPPER, FORE] = [0.33, 0.33, 0.235, 0.225], UP = new Vector3(0, 1, 0);

/** 姿勢。手と足は、行き先（足もとを原点にした場所。前は -z）を決めると、ひじとひざが、ひとりでに曲がる */
export interface Stance {
  hip: Vector3Tuple; /** 前へ・右へ傾く・右へねじる */ lean: number; roll: number; twist: number;
  /** 左（x が負）・右 */ hands: [Vector3Tuple, Vector3Tuple]; feet: [Vector3Tuple, Vector3Tuple]; /** 足の向き（外へ） */ toes: [number, number]; /** ひじの張り方（下 -1 〜 外 1） */ elbow: [number, number];
  look: number; nod: number; tip: number; /** 棍：真ん中の場所と、刷毛の向き。無ければ、持たない */ stick: [Vector3Tuple, Vector3Tuple] | null; /** 棍の、どこを握るか（真ん中から刷毛の側へ m）。null の手は、hands の所にある */ grip: [number | null, number | null]; /** 毛と帯が、流される向きと強さ */ wind: Vector3Tuple;
}
const v3 = (a: Vector3Tuple, b: Vector3Tuple, t: number) => a.map((one, i) => mix(one, b[i], t)) as Vector3Tuple;
/** 2 つの姿勢の、間 */
export function between(a: Stance, b: Stance, t: number): Stance {
  const n = (x: number, y: number) => mix(x, y, t), two = (x: [Vector3Tuple, Vector3Tuple], y: [Vector3Tuple, Vector3Tuple]): [Vector3Tuple, Vector3Tuple] => [v3(x[0], y[0], t), v3(x[1], y[1], t)];
  return { hip: v3(a.hip, b.hip, t), lean: n(a.lean, b.lean), roll: n(a.roll, b.roll), twist: n(a.twist, b.twist), hands: two(a.hands, b.hands), feet: two(a.feet, b.feet), toes: [n(a.toes[0], b.toes[0]), n(a.toes[1], b.toes[1])], elbow: [n(a.elbow[0], b.elbow[0]), n(a.elbow[1], b.elbow[1])], look: n(a.look, b.look), nod: n(a.nod, b.nod), tip: n(a.tip, b.tip), stick: a.stick && b.stick ? two(a.stick, b.stick) : t < 0.5 ? a.stick : b.stick, grip: [0, 1].map(i => { const [x, y] = [a.grip[i], b.grip[i]]; return x !== null && y !== null ? n(x, y) : t < 0.5 ? x : y; }) as Stance['grip'], wind: v3(a.wind, b.wind, t) };
}
export const STAND: Stance = { hip: [0, 0.70, 0], lean: 0.02, roll: 0, twist: 0, hands: [[-0.30, 0.60, -0.04], [0.30, 0.60, -0.04]], feet: [[-0.13, 0.05, 0], [0.13, 0.05, 0]], toes: [0.35, 0.35], elbow: [0.3, 0.3], look: 0, nod: 0, tip: 0, stick: null, grip: [null, null], wind: [0.1, 0, 0] };

/** みんなで使い回す、粘土の形 */
export async function makings(rest: () => Promise<void>) {
  const W = '#ffffff';
  const skull = lump(await clay([{ a: [0, 0, 0], r: 0.232, size: [1.03, 0.98, 0.96], color: W }, { a: [0, -0.085, -0.115], r: 0.128, size: [1.22, 0.80, 1], color: W, k: 0.10 }, { a: [0.095, 0.19, 0.01], b: [0.115, 0.235, 0.01], r: 0.048, twin: true, color: W, k: 0.06 }], 0.020, rest), 0.10);
  const trunk = lump(await clay([{ a: [0, -0.01, 0.005], r: 0.150, size: [1.04, 0.92, 0.90], color: W }, { a: [0, 0.13, 0], b: [0, 0.29, 0], r: 0.136, r2: 0.150, size: [1.10, 1, 0.92], color: W, k: 0.10 }, { a: [0.135, 0.355, 0], r: 0.072, twin: true, color: W, k: 0.09 }], 0.020, rest), 0.06);
  return { skull, trunk };
}
export type Makings = Awaited<ReturnType<typeof makings>>;

/** 白い毛（眉・ひげ・耳の先）：1 本ずつの筋があり、先は、筆のように割れる */
const HAIR = `float tip = vUv.y, fib = 0.62 * n2(vec2(vUv.x * 9.0 + 3.0, tip * 0.8)) + 0.38 * n2(vec2(vUv.x * 23.0, tip * 1.4 + 7.0)); if (tip > 1.0 - 0.50 * fib) discard; gloss = 0.05; metal = 0.0;`;
/** うさぎの武術家。前は -z、足もとが原点、背は 1.6 m（耳は別）。年をとると、耳の先から白くなり、眉とひげが伸びる */
export function fighter({ skull, trunk }: Makings, long = 2.0) {
  const old = { value: 0 };
  const all = new Group(), body = new Group(), head = new Group(), look = painted(), fur = painted({ paint: 'base *= vec3(0.0296, 0.0137, 0.0116);' }), cloth = painted({ paint: 'base *= vec3(0.0395, 0.0194, 0.0176); base *= 1.0 - 0.25 * smoothstep(0.006, 0.0, abs(vSpot.x)) * step(vSpot.z, 0.0);' }), bright = painted({ paint: 'base *= 1.0;', after: 'c += base * 0.34;' });
  const sheet = (tint: string, extra = '') => painted({ side: DoubleSide, dab: 9, paint: `base = ${tint}; ${extra}` }), white = 'vec3(0.86, 0.79, 0.67)', hair = sheet(white, `${HAIR} base *= 0.72 + 0.42 * fib;`);
  // 上着：腰から下が、少し広がる。前は、ひもの結び目で留める。袖口は、白く折り返す
  const skirt = new LatheGeometry([[0.150, 0.06], [0.164, 0.0], [0.190, -0.08], [0.222, -0.165], [0.216, -0.17]].map(([x, y]) => new Vector2(x, y)), 26);
  body.add(solid(trunk, cloth), solid(fuse([bit(skirt, COAT, { size: [1, 1, 0.90] }, 0.05), bit(new TorusGeometry(0.150, 0.030, 8, 30).rotateX(Math.PI / 2), SASH, { at: [0, 0.045, 0], size: [1.04, 1.25, 0.94] }, 0.12), bit(new CylinderGeometry(0.076, 0.088, 0.075, 18), TRIM, { at: [0, 0.425, 0] }, 0.1), bit(new TorusGeometry(0.078, 0.012, 6, 24).rotateX(Math.PI / 2), CREAM, { at: [0, 0.462, 0] }, 0.1), ...[0.33, 0.25, 0.17].flatMap((y, i) => [bit(new CapsuleGeometry(0.0085, 0.085, 4, 6).rotateZ(Math.PI / 2), TRIM, { at: [0, y, -0.139 - 0.006 * i] }, 0.2), bit(new SphereGeometry(0.014, 8, 6), GOLD, { at: [0, y, -0.147 - 0.006 * i] }, 0.5, 0.8)])]), look));
  // 白い蝶ねくたいと、方孔の銅銭
  const bow = new Group(); bow.position.set(0, 0.436, -0.105); bow.add(solid(fuse([...[-1, 1].map(s => bit(new CylinderGeometry(0.018, 0.058, 0.10, 4).rotateY(Math.PI / 4).rotateZ(s * Math.PI / 2), CREAM, { at: [s * 0.056, 0, 0], size: [1, 1, 0.42] }, 0.1)), bit(new CylinderGeometry(0.030, 0.030, 0.014, 20).rotateX(Math.PI / 2), GOLD, { at: [0, 0, -0.030] }, 0.6, 0.9), bit(new BoxGeometry(0.018, 0.018, 0.018), TRIM, { at: [0, 0, -0.032] })]), look)); body.add(bow);
  // 腰に下げた、赤いひもの銅銭
  const charm = new Group(); charm.position.set(0.105, 0.030, -0.120); charm.add(solid(fuse([bit(new CylinderGeometry(0.006, 0.006, 0.30, 6), SASH, { at: [0, -0.15, 0] }), ...[0.09, 0.155, 0.22].map((y, i) => bit(new CylinderGeometry(0.040, 0.040, 0.012, 20).rotateX(Math.PI / 2), GOLD, { at: [0, -y, -0.012 - 0.004 * i], turn: [0, 0.3 * (i - 1), 0] }, 0.6, 0.9)), ...[0.09, 0.155, 0.22].map((y, i) => bit(new BoxGeometry(0.020, 0.020, 0.018), TRIM, { at: [0, -y, -0.013 - 0.004 * i] })), bit(new CylinderGeometry(0.012, 0.020, 0.10, 8), SASH, { at: [0, -0.33, 0] })]), look)); body.add(charm);
  // 顔：目のまわりは、少し明るい円。目は、筆で描いたような、クリーム色のばってん
  const eye = (s: number) => [-1, 1].map(k => bit(new CapsuleGeometry(0.0150, 0.078, 4, 8), CREAM, { at: [s * 0.096, 0.034, -0.214], turn: [0.10, s * -0.45, k * 0.80], size: [1, 1, 0.75] }));
  head.add(solid(skull, fur), solid(fuse([-1, 1].map(s => bit(new SphereGeometry(0.074, 18, 12), '#4a2b25', { at: [s * 0.094, 0.034, -0.176], turn: [0.10, s * -0.42, 0], size: [1, 1, 0.40] }, 0.1))), look), solid(fuse([...eye(-1), ...eye(1)]), bright), solid(fuse([bit(new BoxGeometry(0.046, 0.046, 0.03), CREAM, { at: [0, -0.112, -0.236], turn: [0.24, 0, 0] }, 0.1), bit(new SphereGeometry(0.024, 12, 9), '#8a2f28', { at: [0, -0.046, -0.246], size: [1.25, 0.8, 0.8] }, 0.3)]), look));
  const skin = (r: number, a: number, tint: string) => bit(new CapsuleGeometry(r, a, 6, 14), tint, { at: [0, -a / 2, 0] }, 0.06), ring = (r: number, h: number, y: number, tint: string) => bit(new CylinderGeometry(r, r * 0.95, h, 16), tint, { at: [0, y, 0] }, 0.08), pipe = (rows: [number, number][], tint: string) => bit(new LatheGeometry(rows.map(([x, y]) => new Vector2(x, y)).reverse(), 18), tint, {}, 0.05);
  const arms = [-1, 1].map(s => limb(UPPER, FORE, pipe([[0.066, 0.03], [0.076, -0.04], [0.072, -0.14], [0.066, -UPPER - 0.03]], COAT), fuse([pipe([[0.066, 0.02], [0.070, -0.05], [0.066, -0.10], [0.064, -0.115]], COAT), bit(new SphereGeometry(0.068, 14, 10), COAT, {}, 0.05), ring(0.070, 0.045, -0.125, CREAM), skin(0.040, FORE, FUR)]), fuse([bit(new SphereGeometry(0.058, 14, 11), FUR, { at: [0, -0.024, 0], size: [0.92, 1.10, 1] }, 0.1), bit(new SphereGeometry(0.024, 9, 7), FUR, { at: [s * -0.030, -0.010, -0.042] }, 0.1)]), look));
  const legs = [-1, 1].map(() => limb(THIGH, SHIN, pipe([[0.098, 0.04], [0.112, -0.05], [0.116, -0.16], [0.098, -THIGH - 0.02]], PANTS), fuse([bit(new SphereGeometry(0.103, 16, 12), PANTS, {}, 0.05), pipe([[0.098, 0.03], [0.108, -0.06], [0.100, -0.16], [0.062, -0.245]], PANTS), ring(0.064, 0.085, -0.272, CREAM), skin(0.045, SHIN, SHOE)]), fuse([bit(new CapsuleGeometry(0.058, 0.115, 6, 14).rotateX(Math.PI / 2), SHOE, { at: [0, -0.006, -0.050], size: [1, 0.80, 1] }, 0.25), bit(new CapsuleGeometry(0.052, 0.115, 4, 14).rotateX(Math.PI / 2), '#b9ab95', { at: [0, -0.040, -0.050], size: [1, 0.22, 1] }, 0.05)]), look));
  // 棍：先が、幅の広い刷毛になっている
  const staff = new Group(), bristle = painted({ dab: 24, paint: 'float wet = smoothstep(0.10, 0.235, vSpot.y + 0.05 * n2(vec2(vSpot.x * 40.0, 3.0))); base = mix(vec3(0.42, 0.28, 0.16), paint, wet) * (0.70 + 0.55 * n2(vec2(vSpot.x * 90.0, vSpot.y * 4.0)));' });
  staff.add(solid(fuse([bit(new CylinderGeometry(0.0175, 0.0195, long, 12), WOOD, {}, 0.35), ...[-1, 1].map(s => bit(new CylinderGeometry(0.0235, 0.0235, 0.06, 12), GOLD, { at: [0, s * (long / 2 - 0.03), 0] }, 0.6, 0.9)), bit(new BoxGeometry(0.30, 0.085, 0.050), '#8d5a34', { at: [0, long / 2 + 0.035, 0] }, 0.3), bit(new BoxGeometry(0.312, 0.034, 0.058), GOLD, { at: [0, long / 2 + 0.075, 0] }, 0.6, 0.9)]), look));
  const tuft = new Mesh(new BoxGeometry(0.296, 0.24, 0.046, 12, 6, 1).translate(0, 0.12, 0), bristle); { const at = tuft.geometry.getAttribute('position'); for (let i = 0; i < at.count; i++) { const y = at.getY(i) / 0.24; at.setX(i, at.getX(i) * (1 + 0.16 * y)); at.setZ(i, at.getZ(i) * (1 - 0.55 * y)); } tuft.geometry.computeVertexNormals(); } tuft.geometry.setAttribute('color', tuft.geometry.getAttribute('position').clone()); tuft.layers.enable(1); tuft.position.y = long / 2 + 0.09; staff.add(tuft);
  // 耳 2 枚・眉 2 本・口ひげ 2 本・あごひげ 3 本・帯の端 2 本
  const ear = painted({ side: DoubleSide, dab: 10, own: { age: old }, paint: `float tip = vUv.y, fib = 0.6 * n2(vec2(vUv.x * 7.0 + 2.0, tip * 0.7)) + 0.4 * n2(vec2(vUv.x * 19.0, tip * 1.2 + 5.0)), grey = smoothstep(0.0, 0.16, age * 1.45 - (1.0 - tip) - 0.30 * fib + 0.08); if (tip > 1.0 - (0.10 + 0.28 * grey) * fib) discard; float mid = smoothstep(0.30, 0.20, abs(vUv.x - 0.5) + 0.05 * fib) * smoothstep(0.06, 0.16, tip) * smoothstep(0.86, 0.66, tip); base = mix(vec3(0.0296, 0.0137, 0.0116) * (0.8 + 0.7 * fib), ${white} * (0.66 + 0.5 * fib), grey); base = mix(base, gl_FrontFacing ? vec3(0.115, 0.045, 0.036) : base, mid * 0.92); gloss = 0.05; metal = 0.0;` });
  const ribbon = (rows: number, cols: number, look_: ReturnType<typeof painted>, home: Group) => { const one = strip(rows, cols), m = solid(one.shape, look_); m.frustumCulled = false; home.add(m); return { ...one, mesh: m }; };
  const ears = [0, 1].map(() => ribbon(20, 7, ear, head)), brows = [0, 1].map(() => ribbon(9, 5, hair, head)), whisk = [0, 1].map(() => ribbon(10, 5, hair, head)), beard = [0, 1, 2].map(() => ribbon(12, 6, hair, head)), tails = [0, 1].map(() => ribbon(12, 4, sheet('vec3(0.52, 0.012, 0.012)', 'if (vUv.y > 0.985 - 0.05 * n2(vec2(vUv.x * 12.0, 1.0))) discard; base *= 0.85 + 0.3 * n2(vec2(vUv.x * 14.0, vUv.y * 1.5)); gloss = 0.1; metal = 0.0;'), body));
  head.position.set(0, 0.655, -0.012); body.add(head); all.add(body, staff, ...arms.map(one => one.root), ...legs.map(one => one.root));
  const [from, to, tmp, W] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()], flat = new Quaternion(), back = new Quaternion();
  return {
    all, body, head, staff, charm,
    /** 右の耳の先の場所（世界の座標）。pose のあとに読む */
    tip(to_: Vector3) { const spot = ears[1].shape.getAttribute('position'), n = 18 * 7 + 3; head.updateWorldMatrix(true, false); return to_.set(spot.getX(n), spot.getY(n), spot.getZ(n)).applyMatrix4(head.matrixWorld); },
    /** age は年（0〜1）。off は、ひげの片側が、はがれた割合。ear は、右の耳を、頭から見たその場所へ伸ばす割合と行き先（彩蛋） */
    pose(p: Stance, time: number, age: number, { off = 0, ear = null }: { off?: number; ear?: { k: number; to: Vector3Tuple } | null } = {}) {
      old.value = age; const breath = Math.sin(time * 1.5); body.position.set(...p.hip); body.position.y += 0.004 * breath; body.rotation.set(-p.lean, -p.twist, -p.roll, 'YXZ'); body.scale.set(1 + 0.006 * breath, 1, 1 + 0.010 * breath); head.rotation.set(-p.nod + 0.012 * breath, -p.look, -p.tip, 'YXZ'); body.updateMatrix();
      arms.forEach((one, i) => { const s = i ? 1 : -1; from.set(s * 0.170, 0.345, 0).applyMatrix4(body.matrix); to.set(...p.hands[i]); const hold = p.grip[i]; if (p.stick && hold !== null) to.set(...p.stick[1]).normalize().multiplyScalar(hold).add(tmp.set(...p.stick[0])); one.reach(from, to, tmp.set(s * (0.35 + 0.75 * Math.max(0, p.elbow[i])), -0.9 + 0.8 * p.elbow[i], 0.55)); });
      legs.forEach((one, i) => { const s = i ? 1 : -1; from.set(s * 0.088, -0.02, 0).applyMatrix4(body.matrix); to.set(...p.feet[i]); one.reach(from, to, tmp.set(s * (0.25 + Math.sin(p.toes[i])), 0.1, -Math.cos(p.toes[i])), flat.setFromAxisAngle(UP, -s * p.toes[i])); });
      staff.visible = !!p.stick; if (p.stick) { staff.position.set(...p.stick[0]); staff.quaternion.setFromUnitVectors(UP, tmp.set(...p.stick[1]).normalize()); }
      // 毛は、頭の向きに関わらず、下へ垂れ、風に流れる
      back.copy(body.quaternion).multiply(head.quaternion).invert(); W.set(...p.wind).applyQuaternion(back); const down = new Vector3(0, -1, 0).applyQuaternion(back), wave = (k: number, t: number) => Math.sin(time * 2.1 + k * 1.9 - t * 2.6) * 0.10;
      ears.forEach((one, i) => { const s = i ? 1 : -1; one.bend([s * 0.104, 0.205, 0.006], 0.42 + 0.26 * age + (ear && i ? 0.30 * ear.k : 0), (t, way) => { way.set(s * (0.42 + 0.5 * t), 1, 0.12 + 0.2 * t); const limp = ramp(0.16, 0.95, t) * (0.62 + 0.55 * age); way.lerp(tmp.copy(down).add(to.set(s * 0.45, 0, 0.1)), clamp(limp, 0, 0.94)); way.addScaledVector(W, t * 1.3); way.x += wave(i, t) * t; if (ear && i) { to.set(ear.to[0] - s * 0.104, ear.to[1] - 0.205, ear.to[2]).multiplyScalar(1.9); to.y += 1.5 * (1 - 2 * t); way.normalize().lerp(to.normalize(), ear.k); } }, (_, side) => side.set(1, 0, 0.35 * s), t => (0.080 + 0.070 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62)) * (1 - 0.35 * ramp(0.7, 1, t)), t => 0.026 * (1 - 0.7 * t)); });
      const grown = (one: ReturnType<typeof ribbon>, size: number) => { one.mesh.visible = size > 0.018; return Math.max(0.02, size); };
      brows.forEach((one, i) => { const s = i ? 1 : -1, size = grown(one, 0.20 * ramp(0.30, 0.95, age)); one.bend([s * 0.040, 0.092, -0.222], size, (t, way) => { way.set(s * 0.95, 0.62 - 1.9 * t, -0.18 + 0.75 * t).addScaledVector(W, t * 0.5); }, (_, side) => side.set(0, 1, -0.25), t => (0.026 + 0.034 * Math.sin(Math.min(1, t * 1.5) * 1.9)) * (0.5 + age * 0.5), () => 0.010); });
      whisk.forEach((one, i) => { const s = i ? 1 : -1, size = grown(one, 0.25 * ramp(0.16, 0.85, age)); one.bend([s * 0.006 + off * 0.05, -0.088 - off * 0.05, -0.246 - off * 0.02], size, (t, way) => { way.set(off * 0.9 + s * 1.0, 0.18 - 2.2 * t, -0.10 + 0.35 * t).addScaledVector(W, t * 0.9); way.x += wave(i + 3, t) * 0.5 * t; }, (_, side) => side.set(0, 1, -0.2), t => 0.052 * (1 - 0.45 * t) * (0.5 + 0.5 * age), () => 0.012); });
      beard.forEach((one, i) => { const s = i - 1, size = grown(one, (0.36 - 0.07 * Math.abs(s)) * ramp(0.42, 1, age)); one.bend([s * 0.052 + off * 0.075, -0.128 - off * (0.055 - 0.05 * s), -0.218 + 0.012 * Math.abs(s) - off * 0.03], size, (t, way) => { way.set(off * 0.75 + s * 0.30 * (1 - t), 0, -0.42 * (1 - t)).add(down).addScaledVector(W, t * 1.1); way.x += wave(i + 6, t) * 0.6 * t; }, (_, side) => side.set(1, 0, s * 0.35), t => (0.098 - 0.02 * Math.abs(s)) * (1 - 0.55 * t), () => 0.022); });
      back.copy(body.quaternion).invert(); W.set(...p.wind).applyQuaternion(back); down.set(0, -1, 0).applyQuaternion(back); tails.forEach((one, i) => one.bend([-0.115 + i * 0.045, 0.03, -0.118], 0.42 - 0.07 * i, (t, way) => { way.copy(down).addScaledVector(W, 0.25 + t * 1.1); way.x += wave(i + 9, t) * 0.7 * t; way.z -= 0.25 * (1 - t); }, (_, side) => side.set(1, 0, 0.12), t => 0.058 + 0.018 * t, () => 0.006));
    },
    drop() { all.traverse(one => { if (one instanceof Mesh && one.geometry !== skull && one.geometry !== trunk) (one.geometry as BufferGeometry).dispose(); }); },
  };
}
export type Fighter = ReturnType<typeof fighter>;
