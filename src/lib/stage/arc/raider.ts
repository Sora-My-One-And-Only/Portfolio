import { BoxGeometry, type BufferGeometry, CylinderGeometry, Group, SphereGeometry, TorusGeometry } from 'three';
import { clay, type Lump } from '../clay';
import { part, weld } from '../forge';
import { mix } from '../maths';
import { LANES } from '../../arc/deck';
import { gel, type Print, solid } from './tone';

/** 体の動き（どれも 0〜1。turn だけは左右）。up：見上げる・hands：両手を上げる・wave：手をふる・hold：ヘルメットを抱える・flute：笛を吹く・sit：座る・crouch：かがむ・droop：耳を伏せる */
export interface Act { up: number; turn: number; tilt: number; hands: number; wave: number; hold: number; flute: number; sit: number; crouch: number; droop: number }
export const idle = (some: Partial<Act> = {}): Act => ({ up: 0, turn: 0, tilt: 0, hands: 0, wave: 0, hold: 0, flute: 0, sit: 0, crouch: 0, droop: 0, ...some });

const [FUR, PINK, SUIT, NIGHT, JACKET, HEM, FLEECE, GLOVE, BOOT, STRAP, PACK, POCKET, ROLL, SHELL, RUST, GLASS, BRASS, INK] = ['#f6eee0', '#e8a68c', '#f0a51c', '#2c2036', '#75824c', '#4e5a36', '#e6d2a6', '#5b3423', '#efe4cd', '#8c4a26', '#c5542a', '#a4421f', '#3f7f86', '#f3ead6', '#d1481f', '#1c1226', '#d9a441', '#1a1022'];
const deep = Math.PI / 2;

/** 拾いに行くうさぎの、どの場面でも同じ部品。1 度だけ作る。前は +z、足もとが原点、頭のてっぺんまでが約 0.85 */
export async function closet(rest: () => Promise<void>) {
  const make = (lumps: Lump[], cell = 0.015) => clay(lumps, cell, rest);
  const skull = await make([{ a: [0, 0.14, 0], r: 0.206, size: [1.06, 0.96, 1], color: FUR }, { a: [0.082, 0.070, 0.105], r: 0.092, color: FUR, twin: true, k: 0.08 }]);
  const ear = await make([{ a: [0, 0.27, 0], r: 0.27, size: [0.25, 1, 0.13], color: FUR }, { a: [0, 0.03, 0], r: 0.05, color: FUR }, { a: [0, 0.27, 0.045], r: 0.21, size: [0.17, 1, 0.10], color: PINK, k: 0.01 }], 0.013);
  const torso = await make([{ a: [0, 0.245, 0], r: 0.138, size: [1, 1.05, 0.90], color: SUIT }, { a: [0, 0.352, 0], r: 0.160, size: [1.06, 0.84, 0.95], color: JACKET, k: 0.008 }, { a: [0, 0.268, 0], box: [0.110, 0.012, 0.092], r: 0.040, color: HEM, k: 0.010 }, { a: [0, 0.330, 0.172], box: [0.026, 0.100, 0.050], r: 0.016, color: SUIT, dent: true, k: 0.010 }], 0.013);
  const leg = await make([{ a: [0, 0, 0], b: [0, -0.10, 0], r: 0.066, r2: 0.060, color: SUIT }, { a: [0.050, -0.01, 0], b: [0.052, -0.10, 0], r: 0.022, color: NIGHT, k: 0.006 }, { a: [0, -0.152, 0.024], r: 0.066, size: [0.96, 0.74, 1.42], color: BOOT, k: 0.008 }, { a: [0, -0.112, 0], box: [0.040, 0.010, 0.040], r: 0.026, color: BOOT, k: 0.008 }], 0.012);
  const upper = await make([{ a: [0, 0.01, 0], b: [0, -0.10, 0], r: 0.058, r2: 0.053, color: JACKET }], 0.013);
  const fore = await make([{ a: [0, -0.005, 0], b: [0, -0.060, 0], r: 0.054, r2: 0.056, color: JACKET }, { a: [0, -0.078, 0], box: [0.026, 0.008, 0.026], r: 0.028, color: HEM, k: 0.008 }, { a: [0, -0.126, 0.004], r: 0.056, size: [0.95, 1.05, 0.86], color: GLOVE, k: 0.01 }, { a: [0.036, -0.112, 0.030], r: 0.022, color: GLOVE, k: 0.02 }], 0.012);
  const pack = await make([{ a: [0, 0.345, -0.232], box: [0.130, 0.150, 0.060], r: 0.046, color: PACK }, { a: [0, 0.275, -0.330], box: [0.080, 0.062, 0.016], r: 0.030, color: POCKET, k: 0.010 }, { a: [0.186, 0.300, -0.226], box: [0.010, 0.072, 0.034], r: 0.030, color: POCKET, twin: true, k: 0.010 }, { a: [-0.155, 0.580, -0.232], b: [0.155, 0.580, -0.232], r: 0.060, color: ROLL, k: 0.008 }, { a: [0.090, 0.455, 0.050], b: [0.098, 0.275, 0.138], r: 0.020, color: STRAP, twin: true, k: 0.004 }], 0.014);
  const shell = await make([{ a: [0, 0, 0], r: 0.172, size: [1, 0.98, 1.02], color: SHELL }, { a: [0, -0.150, 0], box: [0.2, 0.026, 0.2], r: 0.01, color: NIGHT, dent: true, k: 0.01 }, { a: [0.166, -0.012, 0], r: 0.050, size: [0.5, 1, 1], color: RUST, twin: true, k: 0.012 }, { a: [0, -0.010, 0.155], box: [0.078, 0.040, 0.070], r: 0.048, color: RUST, dent: true, k: 0.014 }], 0.012);
  const face = weld([...[-1, 1].flatMap(s => [part(new SphereGeometry(1, 18, 14), INK, { at: [s * 0.080, 0.118, 0.188], turn: [0, s * 0.42, 0], size: [0.026, 0.038, 0.016] })]), part(new SphereGeometry(1, 12, 10), INK, { at: [0, 0.074, 0.205], size: [0.017, 0.011, 0.010] }), ...[-1, 1].map(s => part(new TorusGeometry(0.018, 0.0045, 6, 14, Math.PI), INK, { at: [s * 0.018, 0.052, 0.202], turn: [0.3, 0, Math.PI] }))]);
  const spark = weld([-1, 1].map(s => part(new SphereGeometry(1, 10, 8), '#ffffff', { at: [s * 0.080 + 0.010, 0.133, 0.203], size: [0.0085, 0.0085, 0.005] })));
  // 風よけの眼鏡：額に上げているときと、下ろしているとき
  const goggles = weld([part(new TorusGeometry(0.206, 0.013, 8, 40).rotateX(deep), NIGHT, { at: [0, 0, 0] }), ...[-1, 1].flatMap(s => [part(new CylinderGeometry(0.058, 0.062, 0.040, 26).rotateX(deep), BRASS, { at: [s * 0.068, 0, 0.196], turn: [0, s * 0.30, 0] }), part(new SphereGeometry(1, 18, 12), '#ff8a1e', { at: [s * 0.072, 0, 0.214], turn: [0, s * 0.30, 0], size: [0.047, 0.047, 0.016] })])]);
  const gear = weld([part(new TorusGeometry(0.100, 0.038, 10, 28).rotateX(deep), FLEECE, { at: [0, 0.458, -0.004], size: [1.02, 0.9, 0.92] }), part(new CylinderGeometry(0.136, 0.136, 0.032, 30), GLOVE, { at: [0, 0.206, 0], size: [1, 1, 0.90] }), part(new BoxGeometry(0.044, 0.036, 0.016), BRASS, { at: [0, 0.206, 0.124] }), ...[-1, 1].map(s => part(new BoxGeometry(0.056, 0.058, 0.036), STRAP, { at: [s * 0.088, 0.196, 0.106], turn: [0, s * 0.50, 0] })), ...LANES.map((lane, i) => part(new BoxGeometry(0.0085, 0.046, 0.008), lane, { at: [0.074 + i * 0.0115, 0.376, 0.143 - i * 0.0052], turn: [-0.10, 0.42, 0.45] }))]);
  // 背中の旗竿と、4 色の小旗、丸めた毛布の留め具
  const mast = weld([part(new CylinderGeometry(0.005, 0.006, 0.52, 8), NIGHT, { at: [0.150, 0.80, -0.262] }), ...LANES.map((lane, i) => part(new BoxGeometry(0.030, 0.076, 0.006), lane, { at: [0.170 + i * 0.030, 1.012 - i * 0.004, -0.262 - 0.010 * Math.sin(i * 1.4)], turn: [0, 0.22 * Math.cos(i * 1.4), 0] })), ...[-0.085, 0.085].map(x => part(new TorusGeometry(0.063, 0.008, 8, 24).rotateY(deep), STRAP, { at: [x, 0.580, -0.232] }))]);
  const stripes = weld([part(new SphereGeometry(0.156, 30, 20), GLASS), ...LANES.map((lane, i) => { const x = (i - 1.5) * 0.019, r = Math.sqrt(0.1745 ** 2 - x * x); return part(new TorusGeometry(r, 0.0078, 6, 40, Math.PI * 0.92).rotateY(deep), lane, { at: [x, 0, 0], turn: [-0.36, 0, 0] }); })]);
  const eyes = weld([-1, 1].map(s => part(new SphereGeometry(1, 14, 10), '#fff3d6', { at: [s * 0.040, -0.002, 0.150], size: [0.015, 0.027, 0.008] })));
  const pipe = weld([part(new CylinderGeometry(0.0125, 0.0125, 0.36, 12).rotateZ(deep), '#d08a44'), ...[0, 1, 2, 3, 4].map(i => part(new CylinderGeometry(0.0042, 0.0042, 0.027, 8).rotateX(deep), INK, { at: [-0.13 + i * 0.034, 0, 0.002] })), ...[-0.18, 0.18].map(x => part(new CylinderGeometry(0.0145, 0.0145, 0.016, 12).rotateZ(deep), BRASS, { at: [x, 0, 0] }))]);
  return { skull, ear, torso, leg, upper, fore, pack, shell, face, spark, goggles, gear, mast, stripes, eyes, pipe };
}
export type Closet = Awaited<ReturnType<typeof closet>>;

/** 1 羽。helmet：手に抱えるか、かぶるか */
export function raider(kit: Closet, print: Print, { helmet = 'none', pack = true, goggles = true, flute = false }: { helmet?: 'none' | 'hand' | 'head'; pack?: boolean; goggles?: boolean; flute?: boolean } = {}) {
  const skin = gel(print), lit = gel({ ...print, lamp: true }), gloss = gel({ ...print, rough: 0.28 }), put = (shape: BufferGeometry, m = skin) => solid(shape, m);
  const all = new Group(), body = new Group(), head = new Group(), ears = [0, 1].map(() => new Group()), arms = [0, 1].map(() => new Group()), elbows = [0, 1].map(() => new Group()), legs = [0, 1].map(() => new Group()), hat = new Group(), pipe = put(kit.pipe);
  hat.add(put(kit.shell), put(kit.stripes, gloss), put(kit.eyes, lit));
  head.add(put(kit.skull)); head.position.y = 0.475;
  if (helmet === 'head') { hat.position.set(0, 0.146, 0); hat.scale.setScalar(1.44); head.add(hat); } else { head.add(put(kit.face, gloss), put(kit.spark, lit)); if (goggles) { const one = put(kit.goggles, gloss); one.position.set(0, 0.228, -0.012); one.rotation.x = -0.30; head.add(one); } }
  ears.forEach((one, i) => { one.position.set((i ? 1 : -1) * 0.088, 0.325, 0); one.add(put(kit.ear)); head.add(one); });
  arms.forEach((one, i) => { one.position.set((i ? 1 : -1) * 0.170, 0.416, 0.004); elbows[i].position.y = -0.102; elbows[i].add(put(kit.fore)); if (i) elbows[i].children[0].scale.x = -1; one.add(put(kit.upper), elbows[i]); });
  legs.forEach((one, i) => { one.position.set((i ? 1 : -1) * 0.076, 0.200, 0); const mesh = put(kit.leg); if (!i) mesh.scale.x = -1; one.add(mesh); });
  body.add(put(kit.torso), put(kit.gear), ...arms, head); if (pack) body.add(put(kit.pack), put(kit.mast));
  if (helmet === 'hand') { hat.position.set(0.285, 0.262, 0.075); hat.rotation.set(-0.16, 0.42, -0.10); body.add(hat); }
  if (flute) { pipe.position.set(-0.120, 0.040, 0.222); pipe.rotation.set(0, 0.30, 0.10); head.add(pipe); }
  all.add(body, ...legs);
  return {
    all, head, body,
    pose({ up, turn, tilt, hands, wave, hold, flute: play, sit, crouch, droop }: Act, time: number) {
      const breath = Math.sin(time * 1.8), sway = Math.sin(time * 2.6) * play;
      body.position.y = -0.115 * sit - 0.110 * crouch + 0.004 * breath; body.rotation.set(0.10 * crouch, 0, 0.025 * sway); body.scale.set(1, 1 + 0.006 * breath, 1);
      head.rotation.set(-0.42 * up + 0.24 * crouch + 0.05 * play, turn, tilt + 0.02 * breath + 0.05 * sway);
      ears.forEach((one, i) => { const s = i ? 1 : -1; one.rotation.set(-0.10 + 0.05 * Math.sin(time * 1.3 + i * 2) - 1.25 * droop, 0, s * (-0.20 - 0.30 * droop) + 0.02 * breath); });
      legs.forEach((one, i) => { one.rotation.set(-1.38 * sit, (i ? 1 : -1) * 0.22 * sit, 0); one.position.y = 0.200 - 0.115 * sit; one.scale.y = 1 - 0.46 * crouch; });
      // 腕：下ろす → 上げる。抱える手と、笛の手は、それが勝つ
      const lift = [Math.max(hands, wave), hands];
      arms.forEach((one, i) => { const s = i ? 1 : -1, h = lift[i], keep = i ? hold : 0, waving = i ? 0 : wave * (1 - hands) * Math.sin(time * 7) * 0.26; one.rotation.set(mix(mix(0.04, -0.12, h), -1.05, play) - 0.32 * keep, 0, s * mix(mix(0.24, 2.02, h), i ? 0.34 : 0.62, play) + s * 0.34 * keep + waving); elbows[i].rotation.set(mix(-0.16 * (1 - h), -1.10, play) - 0.62 * keep, 0, s * mix(mix(-0.20, 0.62, h), i ? -1.05 : -0.40, play) - s * 0.50 * keep + waving * 1.3); });
    },
  };
}
export type Raider = ReturnType<typeof raider>;
