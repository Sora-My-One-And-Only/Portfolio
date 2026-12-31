import { DoubleSide, Group, Mesh, Quaternion, Vector3, type Vector3Tuple } from 'three';
import { clays, doll, face, type Stance, STAND } from '../doll';
import { limb } from '../limb';
import { clamp, mix } from '../maths';
import { fuse, solid } from '../parts';
import { type Hair, peltOn } from '../pelt';
import { strip } from '../strip';
import { FACE, KIND, type Wear } from '../weave';
import { cape } from './cape';
import { blaze } from './flame';
import { light } from './light';
import { NEAR, skin } from './look';
import { armOf, cowl, FORE, legOf, mantle, pauldron, SHIN, sling, THIGH, UPPER, waist } from './outfit';
import { pelt } from './pelt';
import { sword } from './sword';

export interface Hero { /** 右手を高く上げる・炎をまとう・頭を垂れる・狼のほうへかがむ（0〜1） */ raise: number; prime: number; bow: number; bend: number; /** 首を回す（正で左） */ look: number }
export const calmHero = (): Hero => ({ raise: 0, prime: 0, bow: 0, bend: 0, look: 0 });

/** 体の割れ目からもれる火（うさぎが炎をまとうとき） */
const EMBER = { head: 'uniform float prime;', lib: 'vec3 embers_(vec3 q) { vec3 e = q * 13.0; float crack = abs(sin(e.x + 1.8 * sin(e.y * 0.9 + e.z)) + sin(e.y * 1.3 + 1.6 * sin(e.z * 1.1 - e.x))); return vec3(1.0, 0.36, 0.08) * prime * (2.6 * smoothstep(0.20, 0.02, crack) + 0.10); }' };
/** 毛の色（光の強さに直した値）と、耳の内側の桃色 */
const COAT = 'vec3(0.720, 0.545, 0.350)', INNER = 'vec3(0.40, 0.175, 0.150)', PINK = `mix(${COAT}, ${INNER}, smoothstep(0.36, 0.20, abs(vUv.x - 0.5)) * smoothstep(0.04, 0.16, vUv.y) * smoothstep(0.94, 0.74, vUv.y) * 0.9)`;
/** 崖の上で、結晶を見ている立ち姿。風は、左の手前から */
const WATCH: Stance = { ...STAND, hip: [0, 0.70, 0], lean: 0.03, hands: [[-0.33, 0.66, -0.02], [0.33, 0.64, 0.02]], feet: [[-0.150, 0.06, -0.05], [0.165, 0.06, 0.06]], toes: [0.25, 0.5], elbow: [0.35, 0.35], wind: [0.34, 0.02, 0.20], flare: 0.5, droop: 0.26, spread: 0.92 };
type Pair = [ReturnType<typeof limb>, ReturnType<typeof limb>];
const to3 = (a: Vector3Tuple, b: Vector3Tuple, t: number) => a.map((one, i) => mix(one, b[i], t)) as Vector3Tuple;

/** 崖の上のうさぎ：赤い外とう・革の肩おおい・鋼の肩当て・背中の大きな剣。前は -z、足もとが原点、背は 1.6 m（耳は別） */
export async function hero(rest: () => Promise<void>, wear: Wear, small = false) {
  const { skull, trunk } = await clays(rest), prime = { value: 0 }, own = { uniforms: { prime }, ...EMBER }, near = { ...NEAR, shade: true };
  const gear = skin({ ...near, ...own, parts: true, wear, fine: 'kind == 2 ? 2.0 : kind == 1 ? 1.35 : 1.2', crumple: 'kind == 1 ? 0.35 : kind == 3 ? 0.45 : 0.25', paint: `if (kind == ${KIND.fur / 2}) base *= 0.55; if (kind == 5) much = 0.9; add += embers_(vSpot) * step(metal, 0.5);` });
  const fur = skin({ ...near, ...own, paint: `base = ${COAT} * 0.55; add += embers_(vSpot);` }), ear = skin({ ...near, ...own, side: DoubleSide, paint: `base = (gl_FrontFacing ? ${COAT} : ${PINK}) * 0.62; add += embers_(vec3(vUv * vec2(0.2, 0.7), 0.0)) * 0.7;` });
  const hair = pelt({ ...own, shade: true, long: 0.028, layers: small ? 6 : 12, lie: 1.6, thick: 0.48, streak: 3.4, every: true, grow: 'smoothstep(0.006, 0.115, near) * mix(1.3, 0.75, smoothstep(-0.10, 0.20, position.y))', start: FACE, comb: 'vec3(position.x * 0.9, -1.0, 0.55)', paint: `diffuseColor.rgb = ${COAT} * (0.86 + 0.22 * texture(grain, vSpot * 0.6).r); add += embers_(vSpot) * 0.8;` });
  const paw = pelt({ ...own, shade: true, long: 0.013, layers: small ? 4 : 7, lie: 0.9, thick: 0.44, streak: 3.0, paint: `diffuseColor.rgb = ${COAT} * 0.92; add += embers_(vSpot) * 0.6;` });
  const down = pelt({ ...own, long: 0.012, layers: small ? 4 : 8, lie: 1.6, thick: 0.46, streak: 3.4, root: 0.66, stray: 0.3, sheet: [0.17, 0.62], comb: 'vec3(0.0)', grow: '(0.35 + 0.65 * smoothstep(0.0, 0.16, uv.x) * smoothstep(1.0, 0.84, uv.x)) * mix(1.0, 0.55, vBack)', paint: `diffuseColor.rgb = vBack > 0.5 ? ${PINK} : ${COAT}; add += embers_(vec3(vUv * vec2(0.2, 0.7), 0.0)) * 0.5;` });
  await rest();

  const body = new Group(), head = new Group(), put = (home: Group, ...parts: Parameters<typeof fuse>[0]) => { const one = solid(fuse(parts), gear); home.add(one); return one; };
  const vest = skin({ ...near, ...own, wear, fine: 1.25, crumple: '0.5', paint: 'base = vec3(0.030, 0.017, 0.012); kind = 1; gloss = 0.34; add += embers_(vSpot);' }), cloak = cape(wear);
  body.add(solid(trunk, vest), cloak.one); put(body, ...waist(), ...cowl(), ...mantle(), ...pauldron(), ...sling());
  const skullOn = solid(skull, fur); head.add(skullOn); peltOn(skullOn, hair as Hair); put(head, ...face('#2a1614'));
  const arms = [-1, 1].map(s => limb(UPPER, FORE, ...(armOf(s).map(one => fuse([...one])) as [never, never, never]), gear)), legs = [-1, 1].map(s => limb(THIGH, SHIN, ...(legOf(s).map(one => fuse([...one])) as [never, never, never]), gear));
  arms.forEach(({ tip }) => peltOn(tip.children[0] as Mesh, paw as Hair));
  // 背中の大剣：右の肩から、左の腰へ
  const { steel, stone } = sword(), blade = new Group(); blade.add(solid(steel, gear), new Mesh(stone, skin({ ...NEAR, parts: true, paint: 'add += mix(vec3(0.10, 0.34, 0.62), vec3(1.0, 0.34, 0.08) * 1.6, clamp(prime + hot, 0.0, 1.0)) * (0.8 + 0.3 * sin(time * 1.3));', head: 'uniform float prime;', uniforms: { prime } })));
  blade.position.set(0.200, 0.400, 0.262); blade.rotation.set(-0.10, 0.10, -0.60); body.add(blade);
  // 巻き布の、なびく端
  const wool = skin({ ...near, side: DoubleSide, wear, sheet: ['vec3(vUv * vec2(0.16, 0.62), 0.0)', KIND.wool], crumple: '0.4', paint: 'float left = 1.0 - vUv.y - 0.05 * abs(sin(vUv.x * 40.0)) * abs(sin(vUv.x * 17.0 + 1.0)); if (left < 0.0) discard; base = mix(vec3(0.185, 0.0135, 0.0115), vec3(0.34, 0.10, 0.06), smoothstep(0.05, 0.0, left)); base *= gl_FrontFacing ? 1.0 : 0.7; gloss = 0.0; metal = 0.0;' });
  const tails = [strip(22, 5), strip(18, 5)]; tails.forEach(one => { const m = solid(one.shape, wool); m.frustumCulled = false; body.add(m); });
  const base = doll({ body, head, arms: arms as Pair, legs: legs as Pair, ear, down: down as Hair, fur: [1, 1, 1], long: 0.62 });
  // 耳と手の炎
  const flames = [blaze(0.42, 0.90, 1), blaze(0.42, 0.90, 2), blaze(0.50, 0.72, 3)]; flames.forEach(({ one }, i) => { if (i < 2) { const s = i ? 1 : -1; one.position.set(s * 0.16, 0.34, 0.03); one.rotation.set(0.1, 0, s * -0.34); head.add(one); } else { one.position.set(0, -0.06, 0); one.rotation.x = Math.PI; arms[1].tip.add(one); } });

  const palm = new Vector3(), back = new Quaternion(), wind = new Vector3(), way = new Vector3();
  return {
    all: base.all, head,
    pose({ raise, prime: burn, bow, bend, look }: Hero, time: number) {
      const gust = Math.sin(time * 0.7) * 0.5 + Math.sin(time * 1.63 + 1) * 0.3, blow: Vector3Tuple = [0.34 + 0.12 * gust, 0.02 + 0.10 * burn, 0.20 + 0.05 * gust]; prime.value = burn;
      const low = clamp(bow);
      const p: Stance = { ...WATCH, lean: 0.03 + 0.20 * low + 0.10 * bend - 0.05 * raise, roll: 0.24 * bend, wind: blow, look: -look, nod: 0.02 + 0.62 * low - 0.20 * raise + 0.10 * bend, tip: 0.02 * gust + 0.16 * bend, droop: 0.26 + 0.30 * low + 0.05 * gust - 0.10 * burn,
        hands: [to3(WATCH.hands[0], [-0.055, 0.93, -0.235], low), to3(to3(to3(WATCH.hands[1], [0.055, 0.93, -0.235], low), [0.43, 1.47, -0.06], raise), [0.56, 0.86, 0.02], bend)], elbow: [mix(0.35, 0.1, low), mix(0.35, 0.8, Math.max(raise, low * 0.2))] };
      base.pose(p, time); back.copy(body.quaternion).invert(); wind.set(...blow).applyQuaternion(back); cloak.blow(wind.x * 0.95, wind.y, wind.z * 0.95, 0.8 + 0.5 * burn);
      tails.forEach((one, i) => one.bend(i ? [0.118, 0.436, 0.104] : [0.142, 0.410, 0.070], i ? 0.62 : 0.50, (t, out) => out.set(0.80 + wind.x * 1.5 * t, (i ? -0.10 : -0.42) + 0.10 * t + (0.10 + 0.22 * t) * Math.sin(time * 3.6 - t * 5.5 + i * 2.1), 0.50 - 0.25 * t + 0.16 * t * Math.sin(time * 2.7 - t * 4 + i)), (_, out) => out.copy(way.set(0.10, 1, 0.25)), t => 0.095 + 0.055 * t, () => 0.010));
      flames.forEach(({ own: one }, i) => { one.on.value = i < 2 ? burn : Math.min(1, raise * 1.2) * Math.min(1, burn * 2 + raise * 0.6); });
      // まわりを照らすのは、手の火
      light.torchOn.value = Math.max(flames[2].own.on.value, burn) * (0.85 + 0.10 * Math.sin(time * 11) + 0.05 * Math.sin(time * 17.3)); light.torch.value.copy(arms[1].tip.localToWorld(palm.set(0, -0.28, 0)));
    },
    drop() { base.drop(); [gear, fur, ear, hair, paw, down, vest, wool].forEach(one => one.dispose()); },
  };
}
