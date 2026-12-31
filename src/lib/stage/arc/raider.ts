import { Group, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { doll, face, skullOf, type Stance } from '../doll';
import { limb } from '../limb';
import { mix } from '../maths';
import { bit, fuse, lathe } from '../parts';
import { peltOn } from '../pelt';
import { goggles, headset, helmet } from './helm';
import { type Dye, HERO, type Looks } from './looks';
import { pack } from './pack';
import { BRASS, CREAM, INK, METAL, PAINT, WOOD } from './stock';
import { armOf, harness, legOf, ruff, scarf, torso } from './suit';
import { type Print, solid } from './tone';

/** 体の動き（どれも 0〜1。turn だけは左右）。up：見上げる・hands：両手を上げる・wave：手をふる・hold：ヘルメットを抱える・flute：笛を吹く・mug：湯のみを持つ・sit：床に座る・perch：台に腰かける・crouch：かがむ・droop：耳を伏せる */
export interface Act { up: number; turn: number; tilt: number; hands: number; wave: number; hold: number; flute: number; mug: number; sit: number; perch: number; crouch: number; droop: number }
export const idle = (some: Partial<Act> = {}): Act => ({ up: 0, turn: 0, tilt: 0, hands: 0, wave: 0, hold: 0, flute: 0, mug: 0, sit: 0, perch: 0, crouch: 0, droop: 0, ...some });

const [UPPER, FORE, THIGH, SHIN] = [0.195, 0.190, 0.180, 0.165];
/** 背の高さ（耳は別）。頭の大きい、2 頭身半 */
export const TALL = 1.28;

/** 拾いに行くうさぎの、どの場面でも同じ形。1 度だけ作って、みんなで使い回す */
export async function closet(looks: Looks, rest: () => Promise<void>) {
  const skull = await skullOf(rest); await rest(); const body = torso(); await rest(); const hat = helmet(); await rest(); const arms = [armOf(-1, true), armOf(1, false)], legs = [legOf(-1), legOf(1)]; await rest();
  // 木の笛：指の穴と、真鍮の口
  const pipe = fuse([bit(lathe([[0.001, -0.150], [0.0150, -0.150], [0.0180, -0.142], [0.0150, -0.128], [0.0135, 0.090], [0.0155, 0.112], [0.0120, 0.140], [0.0080, 0.152], [0.001, 0.152]], 22), '#a8622c', {}, 0.38, WOOD.up), ...[0, 1, 2, 3, 4].map(i => bit(new SphereGeometry(0.0052, 10, 8), INK, { at: [0, -0.085 + i * 0.032, -0.0125] }, 0.2)), ...[-0.128, 0.100].map(y => bit(lathe([[0.0140, -0.006], [0.0178, -0.004], [0.0178, 0.004], [0.0140, 0.006]], 22), BRASS, { at: [0, y, 0] }, 0.7, METAL))]);
  const mug = fuse([bit(lathe([[0.001, -0.040], [0.036, -0.040], [0.041, -0.034], [0.043, 0.040], [0.046, 0.044], [0.041, 0.046], [0.037, 0.028], [0.001, 0.026]], 32), CREAM, {}, 0.5, PAINT), bit(lathe([[0.001, 0.029], [0.0375, 0.029]], 26), '#4a2412', {}, 0.85), bit(new TorusGeometry(0.024, 0.0052, 8, 22), CREAM, { at: [0.046, 0, 0] }, 0.5, PAINT)]);
  const trim = harness(body); await rest();
  return { looks, skull, vest: body.vest, belt: fuse(body.kit), straps: fuse(trim), ruff: ruff(), scarf: scarf(body), pack: pack(), face: fuse(face('#2a1512')), goggles: fuse(goggles()), headset: fuse(headset()), hat, arms, legs, pipe, mug };
}
export type Closet = Awaited<ReturnType<typeof closet>>;

interface Wears { helmet?: 'none' | 'hand' | 'head'; pack?: boolean; goggles?: boolean; headset?: boolean; scarf?: boolean; flute?: boolean; mug?: boolean; /** 先の折れている耳：見る人の左・右・なし */ fold?: 'left' | 'right' | 'none'; dye?: Dye }
const lerp = (a: Vector3Tuple, b: Vector3Tuple, t: number) => a.map((one, i) => mix(one, b[i], t)) as Vector3Tuple;

/** 1 羽。前は +z、足もとが原点。helmet は、手に抱えるか、かぶるか */
export function raider(kit: Closet, print: Print, { helmet: hat = 'none', pack: packed = true, goggles: specs = true, headset: talks = false, scarf: warm = false, flute = false, mug = false, fold = 'left', dye = HERO }: Wears = {}) {
  const wear = kit.looks.clothe(print, dye), all = new Group(), body = new Group(), head = new Group(), held = new Group();
  const cap = () => { const one = new Group(); one.add(solid(kit.hat.kit, wear.gear), solid(kit.hat.lit, wear.lit)); return one; };
  body.add(solid(kit.vest, wear.vest), solid(kit.belt, wear.gear)); if (packed) body.add(solid(kit.straps, wear.gear), solid(kit.pack, wear.gear));
  if (warm) body.add(solid(kit.scarf, wear.gear)); else { const one = solid(kit.ruff, wear.fur); body.add(one); peltOn(one, wear.paw); }
  if (hat === 'head') { const one = cap(); one.position.set(0, 0.004, -0.010); head.add(one); } else { const one = solid(kit.skull, wear.fur); head.add(one, solid(kit.face, wear.gear)); peltOn(one, wear.hair); if (specs) head.add(solid(kit.goggles, wear.gear)); if (talks) head.add(solid(kit.headset, wear.gear)); }
  const arms = kit.arms.map(({ upper, fore, hand }) => limb(UPPER, FORE, upper, fore, hand, wear.sleeve as never)), legs = kit.legs.map(({ thigh, shin, boot }) => limb(THIGH, SHIN, thigh, shin, boot, wear.sleeve as never));
  if (hat === 'hand') { held.add(cap()); held.scale.setScalar(0.72); body.add(held); }
  const pipe = flute ? solid(kit.pipe, wear.gear) : null; if (pipe) body.add(pipe);
  if (mug) { const one = solid(kit.mug, wear.gear); one.position.set(0.034, 0.352, -0.318); one.rotation.set(0.14, 0.5, 0.05); body.add(one); }
  const me = doll({ body, head, arms: arms as never, legs: legs as never, ear: wear.ear, down: wear.down, fur: [0.74, 0.70, 0.62], long: 0.64, hip: [0.088, -0.020, 0] }); me.all.rotation.y = Math.PI; all.add(me.all);
  const STAY: Stance = { hip: [0, 0.385, 0], lean: 0, roll: 0, twist: 0, hands: [[0, 0, 0], [0, 0, 0]], feet: [[0, 0, 0], [0, 0, 0]], toes: [0.30, 0.30], heel: [0, 0], elbow: [0.4, 0.4], knee: [[0, 0.1, -1], [0, 0.1, -1]], look: 0, nod: 0, tip: 0, wind: [0, 0, 0.05], flare: 0 };
  return {
    all, head, body, held,
    pose({ up, turn, tilt, hands, wave, hold, flute: play, mug: sip, sit, perch, crouch, droop }: Act, time: number) {
      const breath = Math.sin(time * 1.8), sway = Math.sin(time * 2.6) * play, low = Math.max(sit, perch), hip = mix(mix(0.385, 0.140, low), 0.262, crouch), p = STAY;
      p.hip = [0, hip, 0]; p.lean = 0.10 * low * (1 - play) + 0.26 * crouch - 0.05 * hands; p.roll = 0.025 * sway; p.look = -turn * 0.8; p.twist = -turn * 0.2; p.nod = -0.42 * up + 0.10 * play - 0.10 * crouch; p.tip = tilt + 0.02 * breath + 0.05 * sway; p.droop = mix(0.03, 0.86, droop); p.spread = 0.42; const over = 0.82 * (1 - droop); p.flop = [0.02 * breath + (fold === 'right' ? over : 0), fold === 'left' ? over : 0]; p.wind = [0.04 * Math.sin(time * 1.1), 0, 0.05];
      // 手：下ろす → 座って膝に置く → 上げる・ふる・抱える・笛・湯のみ。どれも、腰からの場所。左（i = 0）は、見る人の右
      p.hands = [0, 1].map(i => {
        const s = i ? 1 : -1, w = i ? wave : 0, k = i ? 0 : hold; let one = lerp([s * 0.252, 0.010 + 0.004 * breath, -0.050], [s * 0.150, 0.070, -0.250], low);
        one = lerp(one, [s * 0.185, 0.060, -0.200], crouch); one = lerp(one, [s * 0.300, 0.105, -0.215], k * (1 - hands)); one = lerp(one, [s * 0.392 + 0.055 * Math.sin(time * 7) * w, 0.545, -0.060], w); one = lerp(one, [s * 0.372, 0.560 + 0.006 * breath, -0.050], hands);
        one = lerp(one, i ? [0.196, 0.478, -0.276] : [0.022, 0.486, -0.296], play); one = lerp(one, [s * 0.096, 0.318 + 0.008 * breath, -0.262], sip); one[1] += hip; return one;
      }) as Stance['hands'];
      const out = Math.max(hands, wave), bend = (i: number) => mix(mix(0.35, 0.9, Math.max(hands, i ? out : hold)), -0.15, Math.max(play, sip)); p.elbow = [bend(0), bend(1)];
      p.feet = [-1, 1].map(s => lerp(lerp([s * 0.098, 0.056, 0], [s * 0.140, 0.082, -0.318], sit), [s * 0.104, -0.150, -0.205], perch)) as Stance['feet']; const toe = 1.22 * sit + 0.10 * perch; p.heel = [toe, toe]; p.toes = [mix(0.30, 0.42, sit), mix(0.30, 0.42, sit)]; p.knee = [-1, 1].map(s => lerp([s * 0.25 * crouch, 0.1, -1], [s * 0.4, 1, -0.4], low)) as Stance['knee'];
      me.pose(p, time);
      // 笛：ふだんは膝の上。吹くときだけ、口もとへ上げる
      if (pipe) { pipe.position.set(mix(0.010, 0.108, play), mix(0.098, 0.552, play), mix(-0.292, -0.302, play)); pipe.rotation.set(0, 0.10 * play, mix(-1.50, -1.66, play)); }
      // 抱えたヘルメット。両手を上げると、落としてしまう
      held.position.set(-0.345, 0.215 - 0.62 * hands * hands, -0.075); held.rotation.set(0.10 + 0.9 * hands, 0.16, 0.16 + 0.5 * hands);
    },
  };
}
export type Raider = ReturnType<typeof raider>;
