import { BoxGeometry, type BufferGeometry, CapsuleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, LatheGeometry, Mesh, SphereGeometry, TorusGeometry, Vector2, Vector3 } from 'three';
import { clay } from '../clay';
import { clamp, dice, mix, ramp } from '../maths';
import { strip } from '../strip';
import { stuff } from './look';
import { bit, fuse, lump, solid, taper } from './make';

const [ROWS, COLS] = [16, 5], [BONE, OLD, HIDE, DARK, BRASS] = ['#e9dcc0', '#a98e63', '#7a4a2a', '#3a2418', '#c79a4a'];
/** 服の色：布・耳の裏・毛皮・体 */
export interface Kit { cloth: string; lining: string; ruff: string; coat: string; arm: 'blade' | 'bow' | 'hammer' | 'none' }
export const HERO: Kit = { cloth: '#b3331c', lining: '#c8552b', ruff: '#d8bb8a', coat: '#f1e7d2', arm: 'blade' };

export interface Pose {
  /** すわる（崖の縁に足をたらす）・しゃがむ */
  sit: number; crouch: number;
  /** 腕：前へ上げる角度（ラジアン。0 で下、π で真上）と、外へ開く角度。左・右 */
  arms: [[number, number], [number, number]];
  /** 首：右を向く・うつむく・かしげる */
  look: number; nod: number; tip: number;
  /** 体のかたむき（前・右） */
  bow: number; side: number;
  /** 歩み（時計）と、歩幅 */
  step: number; stride: number;
  /** 耳：上に立てる（0 で風に流れる）・縮こまる */
  perk: number;
  /** ぺたんこになる */
  squash: number;
}
export const relaxed = (): Pose => ({ sit: 0, crouch: 0, arms: [[0.12, 0.22], [0.12, 0.22]], look: 0, nod: 0, tip: 0, bow: 0, side: 0, step: 0, stride: 0, perk: 0, squash: 0 });

/** みんなで使い回す形（頭と胴は粘土から作るので、1 度だけ） */
export async function makings(rest: () => Promise<void>) {
  const W = '#ffffff', head = lump(await clay([{ a: [0, 0, 0], r: 0.255, size: [1.05, 0.94, 0.97], color: W }, { a: [0.105, -0.085, -0.115], r: 0.135, size: [1, 0.84, 1], twin: true, color: W, k: 0.09 }, { a: [0, -0.055, -0.225], r: 0.075, size: [1.15, 0.85, 0.8], color: W, k: 0.06 }, { a: [0.105, 0.20, 0.01], b: [0.125, 0.27, 0.01], r: 0.055, twin: true, color: W, k: 0.07 }], 0.022, rest), 0.05);
  const trunk = lump(await clay([{ a: [0, 0.13, 0.005], r: 0.18, size: [1.02, 0.92, 0.94], color: W }, { a: [0, 0.28, 0], b: [0, 0.38, 0], r: 0.135, r2: 0.105, color: W, k: 0.12 }, { a: [0, 0.06, 0.175], r: 0.075, color: W, k: 0.04 }], 0.024, rest), 0.05);
  return { head, trunk };
}
type Makings = Awaited<ReturnType<typeof makings>>;

/** 骨の大剣：あごの骨を 1 枚に削いだ刃に、歯が並ぶ。柄は、にぎる所が原点で、刃は +y */
export function blade() {
  const edge = (t: number) => 0.125 + 0.075 * Math.sin(t * 2.6) - 0.10 * t ** 5, rows = 22, body = new BoxGeometry(1, 1, 1, 4, rows, 1), spot = body.getAttribute('position');
  for (let i = 0; i < spot.count; i++) { const [x, y, z] = [spot.getX(i), spot.getY(i) + 0.5, spot.getZ(i)], w = edge(y) * (y > 0.97 ? 0.35 : 1), out = x > 0 ? 1.15 + 0.10 * Math.sin(y * 31) : 0.9; spot.setXYZ(i, x * w * 2 * out + 0.10 * y * y, y * 1.72 + 0.16 + 0.10 * x * ramp(0.9, 1, y), z * 0.085 * (1 - Math.abs(x) * 1.5) * (1.1 - 0.5 * y)); }
  body.computeVertexNormals();
  const bone = (x: number, y: number) => new Color(OLD).lerp(new Color(BONE), clamp(0.18 + 0.75 * ramp(-0.13, 0.13, x) + 0.55 * (dice(Math.round(y * 7), Math.round(x * 14)) - 0.5) - 0.5 * (Math.abs(x + 0.02 * Math.sin(y * 9)) < 0.02 ? 1 : 0)));
  return fuse([
    bit(body, bone, {}, 0.42), ...Array.from({ length: 9 }, (_, i) => { const t = 0.10 + i * 0.095; return bit(new ConeGeometry(0.062 - i * 0.003, 0.19, 5), '#f7eed8', { at: [edge(t) * 1.10 + 0.10 * t * t, 0.16 + t * 1.72, 0], turn: [0, 0, -1.15 - 0.12 * (i % 2)], size: [1, 1, 0.62] }, 0.5); }),
    ...Array.from({ length: 4 }, (_, i) => bit(new TorusGeometry(0.105 - i * 0.004, 0.017, 6, 14), HIDE, { at: [0.006, 0.20 + i * 0.045, 0], turn: [Math.PI / 2 + 0.1 * (i % 2 ? 1 : -1), 0, 0], size: [1.25, 0.62, 1] }, 0.2)), bit(new CylinderGeometry(0.026, 0.030, 0.42, 8), DARK, { at: [0, -0.04, 0] }, 0.2), ...Array.from({ length: 6 }, (_, i) => bit(new TorusGeometry(0.031, 0.008, 5, 10), '#8d5a30', { at: [0, -0.20 + i * 0.05, 0], turn: [Math.PI / 2, 0.2, 0] }, 0.2)), bit(new SphereGeometry(0.052, 10, 8), BONE, { at: [0, -0.27, 0], size: [1, 0.8, 1] }, 0.45),
  ]);
}
function bow() { const limb = taper([[0, -0.85, 0.16], [0, -0.55, -0.10], [0, -0.12, 0.02], [0, 0.12, 0.02], [0, 0.55, -0.10], [0, 0.85, 0.16]], t => 0.018 + 0.020 * Math.sin(t * Math.PI), 26, 7); return fuse([bit(limb, '#8a5a34', {}, 0.3), bit(new CylinderGeometry(0.004, 0.004, 1.70, 4), '#efe6d2', { at: [0, 0, 0.16] }), bit(new CylinderGeometry(0.030, 0.030, 0.22, 8), '#b3331c'), ...[-1, 1].map(s => bit(new ConeGeometry(0.035, 0.2, 6), BONE, { at: [0, s * 0.72, -0.02], turn: [0.5 * s, 0, 0] }, 0.4))]); }
function hammer() { return fuse([bit(new CylinderGeometry(0.028, 0.032, 1.15, 8), '#6b4326', { at: [0, 0.35, 0] }, 0.25), bit(new CylinderGeometry(0.24, 0.20, 0.52, 9), '#8c8172', { at: [0, 1.0, 0], turn: [Math.PI / 2, 0, 0] }, 0.35), ...[-1, 1].map(s => bit(new TorusGeometry(0.225, 0.026, 6, 18), BRASS, { at: [0, 1.0, s * 0.17] }, 0.6, 0.9)), ...Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283; return bit(new ConeGeometry(0.035, 0.10, 5), BONE, { at: [Math.cos(a) * 0.15, 1.0 + Math.sin(a) * 0.15, -0.30], turn: [-Math.PI / 2, 0, 0] }, 0.45); })]); }

/** うさぎの猟師。前は -z、足もとが原点、背は 1.1 m（耳は別） */
export function hunter({ head: skull, trunk }: Makings, { cloth, lining, ruff, coat, arm }: Kit = HERO) {
  const all = new Group(), body = new Group(), torso = new Group(), head = new Group(), arms = [new Group(), new Group()], legs = [new Group(), new Group()], back = new Group();
  const gear = stuff({ dirt: 0.22 }), skin = stuff({ dirt: 0.10, uniforms: { dye: { value: new Color(coat) } }, head: 'uniform vec3 dye;', paint: 'base *= dye;' });
  const tufts = (many: number, r: number, y: number, size: number, tint: string) => Array.from({ length: many }, (_, i) => { const a = i / many * 6.283 + 0.13 * (i % 2), k = 0.85 + 0.3 * dice(i, many); return bit(new ConeGeometry(size * 0.42, size * 1.5 * k, 5), (_x, h) => new Color(tint).multiplyScalar(0.62).lerp(new Color(tint), ramp(-0.05, 0.05, h)), { at: [Math.cos(a) * r, y + (i % 2) * size * 0.16, Math.sin(a) * r], turn: [Math.sin(a) * -(Math.PI / 2 + 0.55), 0, Math.cos(a) * -(Math.PI / 2 + 0.55) * -1], size: [1, 1, 1] }, 0.06); });
  const vest = new LatheGeometry([[0.155, 0.075], [0.198, 0.13], [0.192, 0.21], [0.158, 0.31], [0.128, 0.37]].map(([x, y]) => new Vector2(x, y)), 26);
  torso.add(solid(trunk, skin), solid(fuse([
    bit(vest, (_, y) => new Color('#5d3820').lerp(new Color('#85512c'), ramp(0.08, 0.36, y)), { size: [1, 1, 0.94] }, 0.22), ...tufts(20, 0.118, 0.385, 0.085, ruff), ...tufts(16, 0.150, 0.350, 0.085, ruff),
    bit(new TorusGeometry(0.197, 0.019, 6, 28).rotateX(Math.PI / 2), DARK, { at: [0, 0.135, 0], size: [1, 1, 0.95] }, 0.3), bit(new BoxGeometry(0.075, 0.06, 0.02), BRASS, { at: [0, 0.135, -0.196] }, 0.6, 0.95), bit(new TorusGeometry(0.178, 0.013, 5, 26), '#8d5a30', { at: [0, 0.255, 0], turn: [Math.PI / 2 - 0.62, 0.62, 0], size: [1, 0.95, 1.18] }, 0.25),
    // 前掛け：4 枚の革に、赤い縁の布
    ...[0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 + Math.PI / 4; return bit(new BoxGeometry(0.17, 0.155, 0.014, 2, 3, 1), (_, y) => new Color(y < -0.045 ? '#ecdcb6' : cloth), { at: [Math.sin(a) * 0.196, 0.065, Math.cos(a) * 0.186], turn: [0.24, a, 0] }); }),
    bit(new BoxGeometry(0.085, 0.09, 0.06), '#6d4327', { at: [-0.185, 0.115, 0.075], turn: [0, 1.2, 0] }, 0.25), bit(new CylinderGeometry(0.026, 0.030, 0.10, 10), '#3f8a4a', { at: [0.180, 0.10, 0.09], turn: [0.12, 0, -0.1] }, 0.95), bit(new CylinderGeometry(0.014, 0.014, 0.03, 8), '#c9a26a', { at: [0.186, 0.163, 0.082] }),
    // 肩当て：骨
    bit(new SphereGeometry(0.105, 16, 9, 0, 6.283, 0, 1.5), BONE, { at: [0.135, 0.335, 0], turn: [0, 0, -0.62], size: [1, 0.82, 1.05] }, 0.42), ...[0, 1, 2].map(i => bit(new ConeGeometry(0.020, 0.085 - i * 0.012, 6), '#f4ead2', { at: [0.165 + i * 0.026, 0.418 - i * 0.034, (i - 1) * 0.02], turn: [0, 0, -0.5 - i * 0.34] }, 0.5)),
  ]), gear));
  const eyes = [-1, 1].flatMap(s => [bit(new CylinderGeometry(0.047, 0.047, 0.020, 18).rotateX(Math.PI / 2), '#17110d', { at: [s * 0.110, 0.030, -0.222], turn: [0, s * -0.46, 0] }, 0.85), ...[-1, 1].map(k => bit(new BoxGeometry(0.060, 0.010, 0.010), '#f3e9d2', { at: [s * 0.1145, 0.030, -0.2335], turn: [0, s * -0.46, k * 0.785] }))]);
  head.add(solid(skull, skin), solid(fuse([
    ...eyes, bit(new SphereGeometry(0.026, 10, 8), '#6a3b2c', { at: [0, -0.030, -0.292], size: [1.3, 0.85, 0.7] }, 0.5), bit(new BoxGeometry(0.034, 0.036, 0.012), '#fffaf0', { at: [0, -0.112, -0.262], turn: [0.25, 0, 0] }, 0.4),
    // 額当てと、羽根
    bit(new TorusGeometry(0.247, 0.022, 6, 34).rotateX(Math.PI / 2 - 0.16), HIDE, { at: [0, 0.095, 0.004], size: [1.03, 1, 0.95] }, 0.25), bit(new ConeGeometry(0.038, 0.10, 4), BONE, { at: [0, 0.150, -0.238], turn: [0.25, 0.785, 0], size: [1, 1, 0.5] }, 0.45), ...[0, 1, 2].map(i => bit(new ConeGeometry(0.030, 0.30 - i * 0.05, 4), (_, y) => new Color(y > 0.06 ? '#2f3a52' : i ? '#c9833a' : '#5f8a9c'), { at: [0.225 + i * 0.008, 0.215 - i * 0.015, 0.09 + i * 0.045], turn: [0.55 + i * 0.28, 0, -0.42], size: [1, 1, 0.16] })),
  ]), gear));
  arms.forEach((one, i) => { const s = i ? 1 : -1; one.position.set(s * 0.122, 0.335, 0); one.add(solid(bit(new CapsuleGeometry(0.043, 0.16, 6, 12), '#ffffff', { at: [0, -0.105, 0] }, 0.05), skin), solid(fuse([bit(new CylinderGeometry(0.052, 0.046, 0.10, 12), HIDE, { at: [0, -0.165, 0] }, 0.25), bit(new SphereGeometry(0.056, 12, 10), '#5b3620', { at: [0, -0.245, 0], size: [1, 1.05, 1] }, 0.2), bit(new BoxGeometry(0.052, 0.105, 0.024), BONE, { at: [s * 0.046, -0.165, 0], turn: [0, Math.PI / 2, 0] }, 0.42), ...Array.from({ length: 9 }, (_, k) => { const a = k / 9 * 6.283; return bit(new ConeGeometry(0.018, 0.055, 4), ruff, { at: [Math.cos(a) * 0.050, -0.108, Math.sin(a) * 0.050], turn: [Math.PI, 0, 0] }); })]), gear)); });
  legs.forEach((one, i) => { const s = i ? 1 : -1; one.position.set(s * 0.088, 0.335, 0); one.add(solid(bit(new CapsuleGeometry(0.056, 0.13, 6, 12), '#ffffff', { at: [0, -0.10, 0] }, 0.05), skin), solid(fuse([bit(new CylinderGeometry(0.066, 0.060, 0.13, 14), '#6a4024', { at: [0, -0.215, 0] }, 0.22), bit(new SphereGeometry(0.070, 14, 10), '#54321d', { at: [0, -0.285, -0.032], size: [0.95, 0.74, 1.5] }, 0.22), bit(new TorusGeometry(0.063, 0.012, 5, 14).rotateX(Math.PI / 2), BRASS, { at: [0, -0.225, 0] }, 0.6, 0.9), ...Array.from({ length: 11 }, (_, k) => { const a = k / 11 * 6.283; return bit(new ConeGeometry(0.022, 0.065, 4), ruff, { at: [Math.cos(a) * 0.064, -0.150, Math.sin(a) * 0.064], turn: [Math.PI, 0, 0] }); })]), gear)); });
  const ear = stuff({ side: DoubleSide, dirt: 0.08, uniforms: { dye: { value: new Color(coat) }, silk: { value: new Color(lining) } }, head: 'uniform vec3 dye, silk;', paint: `
    gloss = 0.05; metal = 0.0; float v = abs(vUv.x - 0.5) * 2.0, e = fwidth(v) + 0.004, zig = abs(fract(vUv.y * 7.0) * 2.0 - 1.0); base = dye;
    if (!gl_FrontFacing) { base = mix(silk, dye, smoothstep(0.70 - e, 0.70 + e, v)); base = mix(base, vec3(0.90, 0.80, 0.58), (1.0 - smoothstep(0.05, 0.05 + e * 2.0, abs(v - 0.22 - 0.26 * zig))) * smoothstep(0.12, 0.2, vUv.y)); }` });
  const ears = [strip(ROWS, COLS), strip(ROWS, COLS)], tie = strip(10, 3), flag = strip(12, 3), scarf = stuff({ side: DoubleSide, dirt: 0.1, uniforms: { silk: { value: new Color(cloth) } }, head: 'uniform vec3 silk;', paint: 'gloss = 0.05; metal = 0.0; base = mix(silk, vec3(0.92, 0.82, 0.60), step(0.86, vUv.y) * step(0.35, abs(fract(vUv.x * 3.0) - 0.5) * 2.0));' });
  for (const one of ears) { const m = solid(one.shape, ear); m.frustumCulled = false; head.add(m); } for (const [one, on] of [[tie, head], [flag, torso]] as const) { const m = solid(one.shape, scarf); m.frustumCulled = false; on.add(m); }
  const arms_: Record<Kit['arm'], (() => BufferGeometry) | null> = { blade, bow, hammer, none: null }, made = arms_[arm]?.(), weapon = made ? solid(made, gear) : null; if (weapon) back.add(weapon);
  back.position.set(0, 0.24, 0.215); torso.position.y = 0.27; head.position.y = 0.60; torso.add(...arms, head, back); body.add(torso, ...legs); all.add(body);

  const [way, tmp, breeze] = [new Vector3(), new Vector3(), new Vector3()];
  return {
    all, head, torso, arms, back, weapon,
    /** 武器を背負う（刃を、右肩の上から、左の腰へ） */
    sling() { back.position.set(0.10, 0.20, 0.225); back.rotation.set(0.05, arm === 'bow' ? Math.PI / 2 : 0, -0.62); weapon?.position.set(0, -0.66, 0); },
    /** 姿勢を決める。wind は、世界の向きの風（右・手前が正） */
    pose(p: Pose, time: number, wind: { x: number; y: number }) {
      const calm = 1 - p.squash, breath = Math.sin(time * 1.9); const turn = -all.rotation.y;
      breeze.set(Math.cos(turn) * wind.x + Math.sin(turn) * wind.y, 0, -Math.sin(turn) * wind.x + Math.cos(turn) * wind.y); const blow = Math.min(1.6, breeze.length());
      body.position.y = -0.235 * p.sit - 0.13 * p.crouch + 0.030 * p.stride * Math.abs(Math.sin(p.step)); body.scale.set(1 + 0.45 * p.squash, 1 - 0.80 * p.squash, 1 + 0.45 * p.squash); body.rotation.set(-p.bow, 0, -p.side);
      torso.rotation.set(-0.12 * p.crouch, 0.10 * p.stride * Math.sin(p.step), 0); torso.scale.y = 1 + 0.012 * breath; head.rotation.set(-p.nod + 0.012 * breath, -p.look, -p.tip); head.position.y = 0.60 - 0.03 * p.crouch;
      legs.forEach((one, i) => { const s = i ? 1 : -1; one.rotation.set(mix(0.60 * p.crouch * (i ? 1 : -0.7), 1.15, p.sit) + p.stride * 0.75 * Math.sin(p.step + (i ? Math.PI : 0)) + 0.07 * p.sit * Math.sin(time * 1.3 + i * 2.1), 0, s * (0.05 + 0.10 * p.sit + 0.12 * p.crouch)); });
      arms.forEach((one, i) => { const s = i ? 1 : -1, [up, out] = p.arms[i]; one.rotation.set(up - p.stride * 0.6 * Math.sin(p.step + (i ? Math.PI : 0)), 0, s * out, 'ZXY'); });
      ears.forEach((one, i) => {
        const s = i ? 1 : -1, wave = (t: number) => Math.sin(time * (2.2 + blow * 2.4) - t * 4.4 + i * 0.8) * (0.10 + 0.16 * blow);
        one.bend([s * 0.120, 0.235, 0.012], 0.86, (t, out) => {
          const k = ramp(0.10, 0.62, t) * (1 - p.perk) * calm; out.set(s * 0.30, 1, 0.14); tmp.set(s * 0.34 + breeze.x * 1.25, -0.85 + blow * 0.62 + wave(t), breeze.z * 1.25 + 0.30); out.lerp(tmp, k); out.x += 0.05 * p.perk * wave(t);
        }, (_, out) => { out.set(1, 0, 0.12 * s).lerp(tmp.set(breeze.z * 0.6 + 0.3, 0.15, -breeze.x), 0.35 * Math.min(1, blow)); }, t => (0.095 + 0.085 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62)) * (t > 0.84 ? Math.sqrt(Math.max(0, 1 - ((t - 0.84) / 0.162) ** 2)) : 1), t => 0.022 * (1 - t));
      });
      tie.bend([-0.150, 0.265, 0.03], 0.34, (t, out) => { out.set(-0.35 + breeze.x * 1.1, -0.9 + blow * 0.55 + 0.25 * Math.sin(time * 5 - t * 5), breeze.z * 1.1 + 0.2); }, (_, out) => { out.set(breeze.z, 0.5, -breeze.x + 0.2); }, t => 0.050 + 0.018 * t, () => 0.004);
      flag.bend([-0.05, 0.385, 0.135], 0.62, (t, out) => { out.set(-0.10 + breeze.x * 1.2, -0.75 + blow * 0.55 + (0.10 + 0.14 * blow) * Math.sin(time * 4.6 - t * 5), breeze.z * 1.2 + 0.32); }, (_, out) => { way.set(breeze.z, 0.2, -breeze.x); out.set(1, 0.1, 0).lerp(way, Math.min(1, blow) * 0.7); }, t => 0.10 + 0.06 * t, () => 0.008);
    },
    drop() { all.traverse(one => { if (one instanceof Mesh && one.geometry !== skull && one.geometry !== trunk) one.geometry.dispose(); }); },
  };
}
export type Hunter = ReturnType<typeof hunter>;
