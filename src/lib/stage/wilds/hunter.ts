import { Color, DoubleSide, Group, Mesh, type ShaderMaterial, Vector3 } from 'three';
import { clay } from '../clay';
import { face, skullOf } from '../doll';
import { mix, ramp } from '../maths';
import { type Hair, peltOn } from '../pelt';
import { strip } from '../strip';
import { FACE, KIND, SEAM, type Wear } from '../weave';
import type { Clad } from './clad';
import { stuff } from './look';
import { fuse, lump, solid } from './make';
import { apron, armOf, collar, crown, HEM, jerkin, legOf, rig, STITCH } from './outfit';
import { pelt } from './pelt';
import { ARMS } from './weapons';

const [ROWS, COLS] = [34, 7];
/** 服の色：布・耳の裏・毛皮・体 */
export interface Kit { cloth: string; lining: string; ruff: string; coat: string; arm: keyof typeof ARMS }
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

/** みんなで使い回す形と材料（頭と胴は粘土から作るので、1 度だけ）。gear は、革・布・骨・金具・木の、どれも着せられる材料 */
export async function makings(rest: () => Promise<void>, wear: Wear, clad: Clad, small = false) {
  const W = '#ffffff', head = await skullOf(rest), trunk = lump(await clay([{ a: [0, 0.13, 0.005], r: 0.178, size: [1.02, 0.92, 0.94], color: W }, { a: [0, 0.28, 0], b: [0, 0.38, 0], r: 0.132, r2: 0.105, color: W, k: 0.12 }], 0.024, rest), 0.05, KIND.fur); await rest();
  const gear = stuff({ wear, clad, fine: 1.35, dirt: 0.10, crumple: 'kind == 1 ? 0.35 : 0.0', paint: 'if (kind == 6) much = 0.55;' }), vest = jerkin();
  return {
    head, trunk, vest, small, wear, clad, gear, straps: fuse(rig(vest)), jerkin: stuff({ wear, fine: 1.15, dirt: 0.10, crumple: '0.55', lib: SEAM, paint: STITCH }), cloth: stuff({ wear, fine: 1.1, dirt: 0.08, crumple: '0.8', paint: HEM }),
    // 首まわりと、手首・長靴の口の毛皮。長さは、部品の照りの値で決める
    mane: pelt({ every: true, long: 0.060, grow: 'uv.x', layers: small ? 8 : 16, thick: 0.52, streak: 6.0, lie: 1.25, root: 0.40, comb: 'vec3(position.x * 4.0, -0.55, position.z * 4.0)' }),
  };
}
export type Makings = Awaited<ReturnType<typeof makings>>;
/** 毛皮の部品を置く */
export const furry = (root: Group, shape: Parameters<typeof solid>[0], under: ShaderMaterial, hair: Hair) => { const one = solid(shape, under); peltOn(one, hair); root.add(one); return one; };
/** 耳の内側：うすい桃色の肌に、狩りの前に描いた 3 本の山形。q は、耳の幅と長さ */
const LINING = { head: 'uniform vec3 dye, silk;', lib: 'vec3 lining(vec2 q) { float v = abs(q.x - 0.5) * 2.0, e = fwidth(v) + 0.02, y = q.y + 0.055 * v - 0.52, w = fwidth(y) + 0.003, k = 0.0; for (int i = 0; i < 3; i++) k = max(k, 1.0 - smoothstep(0.019 - w, 0.019 + w, abs(y - float(i) * 0.085))); vec3 c = mix(vec3(0.86, 0.47, 0.40), silk * 0.9, k * step(v, 0.56)); return mix(c, dye, smoothstep(0.62 - e, 0.72 + e, v)); }' };

/** うさぎの猟師。前は -z、足もとが原点、背は 1.1 m（耳は別） */
export function hunter(made: Makings, { cloth, lining, ruff, coat, arm }: Kit = HERO) {
  const { head: skull, trunk, small, gear, mane } = made, all = new Group(), body = new Group(), torso = new Group(), head = new Group(), arms = [new Group(), new Group()], legs = [new Group(), new Group()], back = new Group();
  const dye = { value: new Color(coat) }, silk = { value: new Color(lining) }, own = { uniforms: { dye }, head: 'uniform vec3 dye;', paint: 'diffuseColor.rgb *= dye * 0.80;' };
  const skin = stuff({ dirt: 0.10, uniforms: { dye }, head: 'uniform vec3 dye;', paint: 'base *= dye * 0.62; gloss = 0.05; metal = 0.0;' }), under = stuff({ dirt: 0.1, paint: 'base *= 0.40; gloss = 0.05; metal = 0.0;' });
  const hair = pelt({ ...own, long: 0.027, layers: small ? 6 : 12, lie: 1.6, thick: 0.46, streak: 3.6, grow: 'smoothstep(0.006, 0.115, near) * mix(1.25, 0.70, smoothstep(-0.10, 0.20, position.y))', start: FACE, comb: 'vec3(position.x * 0.9, -1.0, 0.55)', every: true }), paw = pelt({ ...own, long: 0.013, layers: small ? 4 : 7, lie: 0.9, thick: 0.42, streak: 3.0, every: true });
  torso.add(solid(trunk, skin), solid(made.vest, made.jerkin), solid(made.straps, gear), solid(fuse(apron(cloth)), made.cloth)); furry(torso, fuse(collar(ruff)), under, mane);
  furry(head, skull, skin, hair); head.add(solid(fuse([...face(), ...crown()]), gear));
  [arms, legs].forEach((pair, k) => pair.forEach((one, i) => { const s = i ? 1 : -1, [bare, worn, fur] = (k ? legOf : armOf)(s, ruff); one.position.set(s * (k ? 0.088 : 0.126), k ? 0.335 : 0.330, 0); furry(one, fuse([...bare]), skin, paw); one.add(solid(fuse([...worn]), gear)); furry(one, fuse([...fur]), under, mane); }));
  const ear = stuff({ side: DoubleSide, dirt: 0.08, uniforms: { dye, silk }, ...LINING, paint: 'gloss = 0.05; metal = 0.0; base = (gl_FrontFacing ? dye : lining(vUv)) * 0.62;' }), down = pelt({ uniforms: { dye, silk }, ...LINING, long: 0.012, layers: small ? 4 : 7, lie: 1.6, thick: 0.45, streak: 3.4, root: 0.66, sheet: [0.18, 0.86], stray: 0.25, comb: 'vec3(0.0)', paint: 'diffuseColor.rgb = (vBack > 0.5 ? lining(vUv) : dye) * 0.84;', grow: '(0.35 + 0.65 * smoothstep(0.0, 0.16, uv.x) * smoothstep(1.0, 0.84, uv.x)) * mix(1.0, 0.45, vBack)' });
  const ears = [strip(ROWS, COLS), strip(ROWS, COLS)], tie = strip(12, 4), flag = strip(16, 5), scarf = stuff({ side: DoubleSide, dirt: 0.1, wear: made.wear, sheet: ['vec3(vUv * vec2(0.16, 0.9), 0.0)', KIND.canvas], crumple: '0.7', uniforms: { silk }, head: 'uniform vec3 silk;', paint: 'gloss = 0.05; metal = 0.0; base = mix(silk, vec3(0.92, 0.82, 0.60), step(0.86, vUv.y) * step(0.35, abs(fract(vUv.x * 3.0) - 0.5) * 2.0));' });
  for (const one of ears) { const m = solid(one.shape, ear); m.frustumCulled = false; peltOn(m, down); head.add(m); } for (const [one, on] of [[tie, head], [flag, torso]] as const) { const m = solid(one.shape, scarf); m.frustumCulled = false; on.add(m); }
  const shape = ARMS[arm]?.(), weapon = shape ? solid(shape, gear) : null; if (weapon) back.add(weapon);
  back.position.set(0, 0.24, 0.215); torso.position.y = 0.27; head.position.y = 0.592; torso.add(...arms, head, back); body.add(torso, ...legs); all.add(body);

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
      torso.rotation.set(-0.12 * p.crouch, 0.10 * p.stride * Math.sin(p.step), 0); torso.scale.y = 1 + 0.012 * breath; head.rotation.set(-p.nod + 0.012 * breath, -p.look, -p.tip); head.position.y = 0.592 - 0.03 * p.crouch;
      legs.forEach((one, i) => { const s = i ? 1 : -1; one.rotation.set(mix(0.60 * p.crouch * (i ? 1 : -0.7), 1.15, p.sit) + p.stride * 0.75 * Math.sin(p.step + (i ? Math.PI : 0)) + 0.07 * p.sit * Math.sin(time * 1.3 + i * 2.1), 0, s * (0.05 + 0.10 * p.sit + 0.12 * p.crouch)); });
      arms.forEach((one, i) => { const s = i ? 1 : -1, [up, out] = p.arms[i]; one.rotation.set(up - p.stride * 0.6 * Math.sin(p.step + (i ? Math.PI : 0)), 0, s * out, 'ZXY'); });
      ears.forEach((one, i) => {
        const s = i ? 1 : -1, wave = (t: number) => Math.sin(time * (2.2 + blow * 2.4) - t * 4.4 + i * 0.8) * (0.10 + 0.16 * blow);
        one.bend([s * 0.104, 0.205, 0.010], 0.86, (t, out) => {
          const k = ramp(0.10, 0.62, t) * (1 - p.perk) * calm; out.set(s * 0.30, 1, 0.14); tmp.set(s * 0.34 + breeze.x * 1.25, -0.85 + blow * 0.62 + wave(t), breeze.z * 1.25 + 0.30); out.lerp(tmp, k); out.x += 0.05 * p.perk * wave(t);
        }, (_, out) => { out.set(1, 0, 0.12 * s).lerp(tmp.set(breeze.z * 0.6 + 0.3, 0.15, -breeze.x), 0.35 * Math.min(1, blow)); }, t => (0.095 + 0.085 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62)) * (t > 0.84 ? Math.sqrt(Math.max(0, 1 - ((t - 0.84) / 0.1602) ** 2)) : 1), t => 0.022 * (1 - t));
      });
      tie.bend([-0.190, 0.110, 0.105], 0.34, (t, out) => { out.set(-0.35 + breeze.x * 1.1, -0.9 + blow * 0.55 + 0.25 * Math.sin(time * 5 - t * 5), breeze.z * 1.1 + 0.2); }, (_, out) => { out.set(breeze.z, 0.5, -breeze.x + 0.2); }, t => 0.050 + 0.018 * t, () => 0.004);
      flag.bend([-0.05, 0.385, 0.135], 0.62, (t, out) => { out.set(-0.10 + breeze.x * 1.2, -0.75 + blow * 0.55 + (0.10 + 0.14 * blow) * Math.sin(time * 4.6 - t * 5), breeze.z * 1.2 + 0.32); }, (_, out) => { way.set(breeze.z, 0.2, -breeze.x); out.set(1, 0.1, 0).lerp(way, Math.min(1, blow) * 0.7); }, t => 0.10 + 0.06 * t, () => 0.008);
    },
    drop() { const keep = [skull, trunk, made.vest, made.straps]; all.traverse(one => { if (one instanceof Mesh && !keep.includes(one.geometry)) one.geometry.dispose(); }); [skin, under, hair, paw, ear, down, scarf].forEach(one => one.dispose()); },
  };
}
export type Hunter = ReturnType<typeof hunter>;
