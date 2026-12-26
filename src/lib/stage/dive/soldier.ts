import { type BufferGeometry, type CanvasTexture, CylinderGeometry, Group, type Matrix4, Mesh, PlaneGeometry, type ShaderMaterial, TorusGeometry } from 'three';
import { clay, type Lump } from '../clay';
import { part, weld } from '../forge';
import { ink, look } from './ink';
import { chip, plain } from './parts';

/** salute：敬礼・raise：もう一方の手を上げる・turn：首の向き・nod：うなずく・knock：手前の窓をたたく（どれも 0〜1、turn だけは左右） */
export interface Stance { salute: number; raise: number; turn: number; nod: number; hop: number }
export const ease = (): Stance => ({ salute: 0, raise: 0, turn: 0, nod: 0, hop: 0 });

const FUR = ink('fur'), SOFT = ink('fur', -0.22), HULL = ink('shell'), SUIT = ink('steel', -0.32), GOLD = ink('mark');
/** 顔をのぞかせる穴 */
const FACE: Lump = { a: [0, 0.070, 0.245], box: [0.128, 0.108, 0.165], r: 0.040, color: HULL, dent: true, k: 0.012 };

/** うさぎの兵士の、どの場面でも同じ形。1 度だけ作る。前は +z、足もとが原点、頭のてっぺんまでが約 0.9 */
export async function barracks(badge: CanvasTexture, rest: () => Promise<void>) {
  const make = async (lumps: Lump[], cell = 0.015) => plain(await clay(lumps, cell, rest));
  const skull = await make([{ a: [0, 0.14, 0], r: 0.206, size: [1.06, 0.96, 1], color: FUR }, { a: [0.082, 0.070, 0.105], r: 0.092, color: FUR, twin: true, k: 0.08 }]);
  const helmet = await make([{ a: [0, 0.158, 0], r: 0.236, size: [1.06, 0.98, 1.03], color: HULL }, { a: [0, 0.205, 0.224], b: [0.170, 0.246, 0.140], r: 0.026, color: HULL, twin: true, k: 0.02 }, { a: [0.236, 0.115, 0.01], r: 0.052, size: [0.6, 1, 1], color: HULL, twin: true, k: 0.02 }, FACE]);
  const crest = await make([{ a: [0, 0.158, 0], r: 0.246, size: [0.17, 0.985, 1.035], color: GOLD }, FACE], 0.012);
  const ear = await make([{ a: [0, 0.27, 0], r: 0.27, size: [0.25, 1, 0.13], color: FUR }, { a: [0, 0.03, 0], r: 0.05, color: FUR }, { a: [0, 0.27, 0.045], r: 0.21, size: [0.17, 1, 0.10], color: SOFT, k: 0.01 }], 0.013);
  const suit = await make([{ a: [0, 0.29, 0], r: 0.150, size: [1, 1.25, 0.86], color: SUIT }, { a: [0.080, 0.21, 0], b: [0.088, 0.06, 0], r: 0.066, color: SUIT, twin: true }]);
  const plate = await make([{ a: [0, 0.365, 0.030], box: [0.098, 0.066, 0.062], r: 0.044, color: HULL }, { a: [0, 0.232, 0.028], box: [0.076, 0.020, 0.062], r: 0.032, color: HULL, k: 0.012 }, { a: [0.086, 0.044, 0.030], r: 0.066, size: [0.95, 0.72, 1.42], color: HULL, twin: true }, { a: [0.088, 0.155, 0.050], r: 0.042, size: [1, 1.15, 0.7], color: HULL, twin: true, k: 0.012 }]);
  const upper = await make([{ a: [0, 0.01, 0], b: [0, -0.10, 0], r: 0.050, r2: 0.044, color: SUIT }], 0.012), pad = await make([{ a: [0, 0.012, 0], r: 0.082, size: [1, 0.86, 1.05], color: HULL }, { a: [0, -0.082, 0], box: [0.2, 0.05, 0.2], r: 0.01, color: HULL, dent: true, k: 0.01 }], 0.012);
  const fore = await make([{ a: [0, -0.012, 0], b: [0, -0.072, 0], r: 0.054, r2: 0.060, color: HULL }], 0.012), paw = await make([{ a: [0, -0.122, 0.004], r: 0.062, size: [0.95, 1.05, 0.86], color: FUR }, { a: [0.040, -0.112, 0.032], r: 0.024, color: FUR, k: 0.02 }], 0.012);
  // 目と口：広報の顔なので、いつも、にっこり笑っている
  const eyes = weld([...[-1, 1].map(s => part(new TorusGeometry(0.046, 0.0115, 10, 28, Math.PI), ink('shell', -1), { at: [s * 0.086, 0.108, 0.196], turn: [-0.10, s * 0.40, 0] })), part(new TorusGeometry(0.030, 0.0065, 8, 20, Math.PI), ink('shell', -1), { at: [0, 0.052, 0.204], turn: [0.34, 0, Math.PI] })]);
  const kit = weld([part(new CylinderGeometry(0.018, 0.018, 0.014, 12).rotateX(Math.PI / 2), ink('shell', -1), { at: [0, 0.070, 0.210], size: [1.25, 0.9, 1] })]);
  const gear = weld([part(chip(0.29, 0.042, 0.23, 0.012), ink('steel'), { at: [0, 0.186, 0.0] }), ...[-0.092, 0, 0.092].map(x => part(chip(0.066, 0.062, 0.05, 0.012), ink('steel', 0.1), { at: [x, 0.180, 0.125] })), ...[0, 1, 2].map(i => part(chip(0.078 - i * 0.020, 0.014, 0.012, 0.004), GOLD, { at: [0.060 + i * 0.010, 0.410 - i * 0.024, 0.140] }))]);
  const collar = weld([-1, 1].map(s => part(new TorusGeometry(0.056, 0.017, 8, 20).rotateX(Math.PI / 2), ink('steel'), { at: [s * 0.088, 0.362, 0], turn: [0, 0, s * -0.30] })));
  const cape = new PlaneGeometry(0.62, 0.66, 16, 14);
  return { skull, helmet, crest, ear, suit, plate, upper, pad, fore, paw, eyes, kit, gear, collar, cape, badge };
}
export type Barracks = Awaited<ReturnType<typeof barracks>>;

/** 肩から流れるマント。真ん中に、うさぎの印 */
function mantle({ cape, badge }: Barracks, wind: { value: number }) {
  const skin = look({ both: true, uniforms: { badge: { value: badge }, wind }, head: 'uniform sampler2D badge; uniform float wind;',
    move: `float v = 1.0 - uv.y, u = uv.x * 2.0 - 1.0, hang = v * v; float w1 = sin(time * 2.3 - v * 4.0 + u * 1.7), w2 = sin(time * 3.7 - v * 6.5 + u * 3.1);
p = vec3(u * (0.150 + 0.150 * v), 0.462 - 0.46 * v, -0.105 - 0.055 * (1.0 - u * u) - 0.10 * v); p += wind * hang * vec3(0.34 + 0.05 * w1, 0.10 + 0.05 * w2, -0.10 + 0.07 * w1) + v * vec3(0.0, 0.0, 0.022 * sin(u * 9.0 + time * 1.3));
n = normalize(vec3(0.30 * cos(u * 9.0 + time * 1.3) + 0.45 * wind * w1 * v, 0.10 + 0.30 * wind * w2 * v, -1.0));`,
    paint: 'vec2 q = (vUv - vec2(0.5, 0.50)) / vec2(0.62, 0.58) + 0.5; if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 && texture2D(badge, q).a > 0.5) c = inks[0]; if (vUv.y < 0.10 || abs(vUv.x - 0.5) > 0.46) c = inks[0];' });
  const one = new Mesh(part(cape, ink('cloth')), skin); one.frustumCulled = false;
  return one;
}

export interface Recruit { all: Group; head: Group; arms: Group[]; pose(stance: Stance, time: number): void }
/** 兵士 1 人。hole を渡すと、その丸い窓からはみ出した分は見えない（ポッドの窓からのぞく 1 羽のため） */
export function recruit(kit: Barracks, { wind = 0.5, hole }: { wind?: number; hole?: { value: Matrix4 } } = {}): Recruit {
  const clip = hole ? { uniforms: { hole }, head: 'uniform mat4 hole;', paint: 'if (length((hole * vec4(vAt, 1.0)).xy) > 0.425) discard;' } : {}, soft = look(clip), hard = look({ ...clip, flat: true }), put = (shape: BufferGeometry, skin: ShaderMaterial = soft) => new Mesh(shape, skin);
  const all = new Group(), body = new Group(), head = new Group(), ears = [new Group(), new Group()], arms = [new Group(), new Group()], elbows = [new Group(), new Group()], air = { value: wind };
  head.add(put(kit.skull), put(kit.helmet), put(kit.crest), put(kit.eyes, hard), put(kit.kit, hard), put(kit.collar)); head.position.y = 0.475;
  ears.forEach((one, i) => { const s = i ? 1 : -1; one.position.set(s * 0.088, 0.335, 0); one.rotation.z = s * -0.24; one.add(put(kit.ear)); head.add(one); });
  arms.forEach((one, i) => { const s = i ? 1 : -1; one.position.set(s * 0.172, 0.418, 0.004); elbows[i].position.y = -0.102; elbows[i].add(put(kit.fore), put(kit.paw)); if (i) elbows[i].children.forEach(mesh => { mesh.scale.x = -1; }); one.add(put(kit.upper), put(kit.pad), elbows[i]); });
  body.add(put(kit.suit), put(kit.plate), put(kit.gear, hard), ...arms, head); if (!hole) body.add(mantle(kit, air)); all.add(body);
  return {
    all, head, arms,
    pose({ salute, raise, turn, nod, hop }, time) {
      const breath = Math.sin(time * 1.9);
      body.position.y = hop * 0.30; body.scale.set(1 - 0.05 * hop, 1 + 0.07 * hop + 0.007 * breath, 1); body.rotation.z = 0.05 * hop;
      head.rotation.set(0.16 * nod - 0.04 * salute, turn, 0.03 * breath * (1 - salute)); ears.forEach((one, i) => { const s = i ? 1 : -1; one.rotation.set(-0.35 * hop + 0.03 * Math.sin(time * 1.3 + i * 2), 0, s * (-0.24 + 0.10 * hop) + 0.02 * breath); });
      // 敬礼：ひじを横へ上げて、手をひさしの端へ
      arms[0].rotation.set(-0.35 * salute, 0, -0.26 - 1.46 * salute - 0.5 * hop); elbows[0].rotation.set(-0.30 * (1 - salute), 0, 0.22 - 2.46 * salute);
      arms[1].rotation.set(-0.30 * raise, 0, 0.26 + 2.30 * raise + 0.5 * hop); elbows[1].rotation.set(-0.30 * (1 - raise), 0, -0.22 + 0.30 * raise);
    },
  };
}
