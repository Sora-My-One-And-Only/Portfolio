import { Group, type Object3D, type PointLight, type Texture, Vector3, type Vector3Tuple } from 'three';
import { type Egg, link } from '../../fallout/link';
import type { Shot } from '../aim';
import { between, STAND, type Stance } from '../doll';
import { clamp, mix, ramp } from '../maths';
import { hop } from '../reel';
import { butler } from './butler';
import { camp, DOG, SEAT } from './camp';
import { car } from './car';
import { hound } from './dog';
import type { Dresses } from './dress';
import type { Hero } from './hero';
import { kitchen, parlour } from './home';
import type { Kit } from './kit';
import { land } from './land';
import { DUSK, NOON, type Weather } from './outside';
import { plush } from './plush';
import type { Puff, puffs } from './puffs';
import { street } from './street';

/** 1 コマの様子。at は彩蛋の時計（始まっていなければ -1）、look は、指されている強さ、gaze は、マウスの向き（-1〜1。なければ 0） */
export interface Beat { time: number; dt: number; calm: boolean; slim: boolean; at(egg: Egg): number; look(egg: Egg): number; gaze: [number, number] }
/** 破れ目。構えの真ん中（shot.mid）からの場所と、半径（m） */
export interface Tear { x: number; y: number; rx: number; ry: number }
/** 兔の立つ所と姿勢。print があれば、広告の絵にもいる（beat が null のとき、刷る姿勢） */
export interface Me { on: Object3D; print?: Object3D; at: Vector3Tuple; turn: number; size?: number; stance(beat: Beat | null): Stance }
/** 1 章の場面。広告の絵（ad）と、ほんとうの景色（now）は、同じ場所・同じ大きさ */
export interface Place {
  ad: Object3D[]; now: Object3D[]; shot(slim: boolean): Shot; /** 墨の線を引くときの、遠さの目盛り */ far: number; sky: [string, string]; rays?: [x: number, y: number, power: number]; tears(slim: boolean): Tear[];
  weather: Weather; /** 影を落とす所の、真ん中 */ mid: Vector3; /** 点の灯り 2 つ */ lamps?(lamps: PointLight[], beat: Beat): void; /** マウスで、カメラが動く幅（m） */ sway: number; me?: Me; /** 真ん中から、画面の右の端までの幅（m）に合わせて、置き場所を決め直す */ fit?(half: number): void;
  tick(beat: Beat): void; egg: Egg; spot: Vector3; r: number; mouth: Vector3;
}
/** 家の中の明かり */
const INDOORS: Weather = { ...NOON, dome: ['#b4c2c4', '#8d7756', 1.10], fog: [120, 900] }, /** 昼すぎ */ LATE: Weather = { ...NOON, haze: '#dcc6a0', sun: ['#ffd9a2', 3.3, NOON.sun[2]], dome: ['#a9bccb', '#8d7350', 1.05], expo: 0.94 };
const TAU = Math.PI * 2, spring = (t: number, stiff = 24, soft = 6) => (t <= 0 ? 0 : 1 - Math.cos(t * stiff) * Math.exp(-t * soft)), world = (home: Object3D, x: number, y: number, z: number) => { home.updateWorldMatrix(true, false); return home.localToWorld(new Vector3(x, y, z)); };
/** ブラウン管の顔：ときどき、まばたきをして、マウスのほうを見る */
type Face = { look: { value: number[] }; shut: { value: number }; grin: { value: number }; beam: { value: number } };
function lively(face: Face, { time, calm, gaze }: Beat, seed: number) { const k = (time + seed * 2.7) % (4.1 + seed); face.shut.value = !calm && k < 0.13 ? 1 : 0; for (const i of [0, 1]) face.look.value[i] += ((calm ? 0 : gaze[i] * (i ? -0.8 : 0.9)) - face.look.value[i]) * 0.10; face.beam.value = calm ? 1 : 0.97 + 0.03 * Math.sin(time * 9 + seed); }

const COVER: Stance = { ...STAND, hip: [0.02, 0.70, 0], lean: -0.03, roll: 0.05, hands: [[-0.31, 0.60, -0.10], [0.50, 1.56, -0.12]], elbow: [0.5, 0.9], feet: [[-0.15, 0.06, 0.01], [0.15, 0.06, -0.03]], look: -0.10, tip: -0.10, nod: 0.02, droop: 0.32, flop: [0.0, 0.34], wind: [0.12, 0, 0.1] };
/** 爆風を受けて、のけぞる */
const BLOWN: Stance = { ...COVER, hip: [0.05, 0.69, 0.03], lean: -0.10, roll: 0.12, hands: [[-0.40, 0.98, -0.26], [0.50, 1.50, -0.12]], elbow: [0.9, 0.9], look: -0.62, tip: 0.04, nod: -0.04, wind: [1.9, 0.5, 0.2], droop: 0.20 };
const VENDOR: Stance = { ...STAND, hip: [0, 0.68, 0], lean: 0.20, hands: [[-0.33, 0.985, -0.36], [0.30, 0.985, -0.38]], elbow: [0.9, 0.9], look: 0.16, tip: 0.07, nod: 0.02, droop: 0.62, flop: [0.0, 0.22], wind: [0.05, 0, 0.1] };
const CLERK: Stance = { ...STAND, hip: [0, 0.34, 0.06], lean: 0.12, hands: [[-0.13, 0.62, -0.34], [0.14, 0.60, -0.33]], elbow: [0.4, 0.4], feet: [[-0.20, 0.06, -0.42], [0.20, 0.06, -0.40]], toes: [0.6, 0.6], knee: [[-0.7, 0.9, -0.4], [0.7, 0.9, -0.4]], nod: 0.36, droop: 0.80, wind: [0, 0, 0.1] };
const REST: Stance = { ...STAND, hip: [0, 0.50, 0.02], lean: -0.05, hands: [[-0.33, 0.52, -0.30], [0.27, 0.55, -0.30]], elbow: [0.3, 0.5], feet: [[-0.15, 0.06, -0.44], [0.16, 0.06, -0.40]], toes: [0.3, 0.3], look: -0.22, tip: -0.05, droop: 0.42, flop: [0.0, 0.30], wind: [0.1, 0, 0.1] };

/** 機関室から上がる、きのこの形をした煙。s は、破裂してからの時間（秒） */
function mushroom([x, y, z]: Vector3Tuple, s: number): Puff[] {
  if (s <= 0 || s > 4.6) return []; const out: Puff[] = [], rise = 1.75 * (1 - Math.exp(-s * 1.7)), wide = 0.16 + 0.60 * (1 - Math.exp(-s * 1.5)), thin = 1 - ramp(2.4, 4.6, s), put = (a: number, r: number, h: number, size: number, dense: number, soot: number) => out.push({ at: [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r * 0.75], size, dense: dense * thin, soot });
  for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9; put(i * 2.4, 0.05 + 0.05 * (1 - t), rise * t * 0.92, 0.15 + 0.10 * (1 - t) ** 2 + 0.03 * s, 0.86, 0.75); } for (let i = 0; i < 12; i++) put(i / 12 * TAU + s * 0.12, 0.10 + wide * 0.9 * ramp(0, 0.9, s), 0.05 + 0.03 * Math.sin(i * 3), 0.13 + 0.06 * s, 0.55 * Math.exp(-s * 0.7), 0.15);
  for (let i = 0; i < 14; i++) { const roll = s * 1.9 + i * 1.7; put(i / 14 * TAU, wide * (0.80 + 0.14 * Math.sin(roll)), rise + 0.09 * Math.cos(roll) - 0.03, 0.20 + 0.10 * ramp(0, 1.6, s), 0.92, 0.55); } for (let i = 0; i < 9; i++) put(i * 2.4, wide * 0.52 * Math.sqrt((i % 5) / 5), rise + 0.10 + 0.13 * ramp(0, 1.4, s) * (1 - (i % 5) / 6), 0.22 + 0.13 * ramp(0, 1.6, s), 0.94, 0.45); return out;
}

export interface Props { kit: Kit; make: Dresses; me: Hero; small: boolean; rest: () => Promise<void>; smoke: ReturnType<typeof puffs>; /** 刷り上がった広告（最後の章の、壁と屋根になる） */ ads: { value: Texture | null }[] }
/** 6 つの章の場面を、ぜんぶ組み立てる */
export async function places({ kit, make, me, small, rest, smoke, ads }: Props) {
  const hill = land(kit, small); await rest(); const auto = car(kit), town = street(kit, small); await rest(); const cook = kitchen(kit), jeeves = butler(kit), den = parlour(kit), toy = plush(make, small); await rest(); const nest = camp(kit, ads), dog = await hound(rest, make, small); await rest();
  for (const one of [auto.now, auto.ad]) { one.position.set(3.45, 0, -2.7); one.rotation.y = 0.62; } auto.now.position.y = -0.06; for (const one of [jeeves.now, jeeves.ad]) { one.position.set(0.75, 0, 0.35); one.rotation.y = -0.18; } toy.all.position.set(den.top[0] + 0.52, den.top[1] - 0.004, den.top[2] + 0.02); toy.all.rotation.y = -0.18; toy.all.scale.setScalar(1.15); dog.all.position.set(...DOG.at); dog.all.rotation.y = DOG.turn;
  const cover = { ad: new Group(), now: new Group() }, last = new Group(), hood: Vector3Tuple = [0, 0, 0], bonnet = new Vector3();
  /** 車を、狭い窓でも、鼻先が見える所まで寄せる */
  const park = (half: number) => { const x = 0.05 + half * 1.32 * 0.74 + 1.075; for (const one of [auto.now, auto.ad]) one.position.x = Math.min(3.45, x); world(auto.now, -1.32, 1.02, 0).toArray(hood); bonnet.copy(world(auto.now, -1.45, 0.72, 0)); }; park(9); let [which, found, hopped, dug, chosen] = [0, 0, false, false, 0]; const pat = new Vector3();
  const list: Place[] = [
    { ad: [hill.near.ad, hill.far.ad, auto.ad, cover.ad], now: [hill.near.now, hill.far.now, hill.yard, auto.now, cover.now, smoke.one], far: 130, sky: ['#6fb7c1', '#cfe6d4'], rays: [-2.75, 0.95, 0.75], weather: NOON, mid: new Vector3(1.6, 0, -1.4), sway: 0.10, egg: 'car', spot: bonnet, fit: park, r: 0.62, mouth: new Vector3(0, 2.02, 0),
      shot: slim => (slim ? { mid: [0.95, 1.10, 0], tall: 2.55, wide: 3.2, far: 6.4, eye: 0.95 } : { mid: [0.05, 1.16, 0], tall: 2.5, wide: 2.55, far: 6.0, eye: 0.95 }), tears: slim => [slim ? { x: 0.95, y: 0, rx: 1.35, ry: 2.3 } : { x: 1.62, y: 0, rx: 1.75, ry: 2.6 }],
      me: { on: cover.now, print: cover.ad, at: [0, 0, 0], turn: Math.PI - 0.16, stance: beat => {
        if (!beat) return COVER; const t = beat.at('car'), blast = t < 0 ? 0 : ramp(0.95, 1.06, t) * (1 - ramp(2.2, 3.0, t)), wary = t < 0 ? beat.look('car') * 0.5 : Math.max(ramp(0.1, 0.4, t) * (1 - ramp(4.6, 5.4, t)), 0), base: Stance = { ...COVER, look: -0.10 - 0.52 * wary - (t < 0 ? beat.gaze[0] * 0.16 : 0), nod: 0.02 + beat.gaze[1] * 0.06, hands: [COVER.hands[0], [0.50 + (beat.calm ? 0 : 0.05 * Math.sin(beat.time * 3.1)), 1.56, -0.12]] };
        return blast > 0 ? { ...between(base, BLOWN, blast), wind: [1.9 * blast + 0.25 * Math.sin(beat.time * 31) * blast, 0.5 * blast, 0.2] } : base; } },
      tick({ time, at, look, calm }) {
        const t = at('car'), cough = t < 0 ? 0 : [0.05, 0.34, 0.62].reduce((all, k) => all + Math.exp(-Math.max(0, t - k) * 9) * (t > k ? 1 : 0), 0), s = t < 0 ? -1 : t - 0.95; auto.now.rotation.z = 0.012 + (calm ? 0 : 0.016 * cough * Math.sin(time * 60) + 0.004 * look('car') * Math.sin(time * 34)); auto.now.position.y = -0.06 - 0.03 * (s > 0 ? Math.exp(-s * 5) * Math.sin(s * 22) : 0); auto.open(s < 0 ? 0 : (1 + 0.16 * (spring(s, 17, 5) - 1)) * ramp(0, 0.10, s) * (1 - ramp(3.7, 3.9, s)) + 0.10 * hop(s, 3.9, 4.1));
        const early: Puff[] = t < 0 ? [] : [0.05, 0.34, 0.62].flatMap((k, n) => { const a = t - k; return a < 0 || a > 1.4 ? [] : [0, 1, 2].map(i => ({ at: [hood[0] + 0.10 * (i - 1) - a * 0.25, hood[1] + 0.05 + a * (0.42 + 0.12 * i), hood[2] + 0.06 * n] as Vector3Tuple, size: 0.07 + 0.16 * a, dense: 0.6 * (1 - a / 1.4), soot: 1 })); }); smoke.set([...early, ...mushroom(hood, s)]);
      } },
    { ad: [cook.ad, jeeves.ad], now: [cook.now, jeeves.now], far: 16, sky: ['#cfe3d6', '#cfe3d6'], weather: INDOORS, mid: new Vector3(0.8, 0.8, -0.6), sway: 0.16, egg: 'dinner', spot: world(jeeves.now, 0.60, 1.24, 0.30), r: 0.30, mouth: new Vector3(0.75, 1.86, 0.35),
      shot: slim => (slim ? { mid: [1.02, 1.20, 0], tall: 2.45, wide: 2.9, far: 6.6, eye: 1.35 } : { mid: [1.0, 1.42, 0], tall: 2.75, wide: 2.9, far: 7.0, eye: 1.35 }), tears: slim => [slim ? { x: 0.75, y: 0, rx: 1.15, ry: 2.2 } : { x: 1.02, y: 0, rx: 1.62, ry: 2.6 }],
      tick(beat) {
        const t = beat.at('dinner'), up = t < 0 ? 0.05 * beat.look('dinner') : ramp(0.25, 0.75, t) * (1 - ramp(5.0, 5.5, t)); jeeves.lift(up); lively(jeeves.face, beat, 1); const { face, head } = jeeves, gloomy = t > 2.5 && t < 4.7; if (t >= 0) { face.look.value[0] = mix(face.look.value[0], 0.8, 0.2); face.shut.value = gloomy ? 1 : face.shut.value; } face.grin.value += ((gloomy ? 0 : 1) - face.grin.value) * 0.2; const topic = link.topic;
        head.rotation.y = (t >= 0 ? 0.42 * ramp(0.1, 0.5, t) * (1 - ramp(5.0, 5.6, t)) : topic >= 0 ? -0.34 : beat.calm ? 0 : beat.gaze[0] * 0.22) * 0.12 + head.rotation.y * 0.88; head.rotation.z = beat.calm ? 0 : 0.02 * Math.sin(beat.time * 1.3) + (gloomy ? 0.05 : 0); jeeves.now.position.y = beat.calm ? 0 : 0.004 * Math.sin(beat.time * 2.1);
      } },
    { ad: [den.ad], now: [den.now, toy.all], far: 16, sky: ['#cfe3d6', '#cfe3d6'], weather: INDOORS, mid: new Vector3(0, 0.9, -0.6), sway: 0, egg: 'plush', spot: world(toy.all, 0, 0.17, 0.02), r: 0.23, mouth: world(toy.all, 0, 0.52, 0),
      shot: slim => (slim ? { mid: [0, 1.36, -0.34], tall: 1.82, wide: 2.02, far: 7.0, eye: 1.36 } : { mid: [0, 1.30, -0.34], tall: den.tube[1], wide: den.tube[0], far: 7.0, eye: 1.35 }), tears: slim => (slim ? [{ x: 0.10, y: 0.20, rx: 1.02, ry: 0.95 }] : [{ x: 0.02, y: 0.02, rx: 1.22, ry: 0.93 }, { x: 0.56, y: 0.72, rx: 0.50, ry: 0.52 }]),
      tick(beat) { const t = beat.at('plush'); if (beat.dt > 0) { if (t >= 0 && !hopped) which++; hopped = t >= 0; } toy.pose(which, t < 0 ? 1 : clamp(t / 0.62), beat.calm ? 0 : beat.time); toy.all.rotation.z = t < 0 && !beat.calm ? 0.05 * beat.look('plush') * Math.sin(beat.time * 17) : 0; lively(den.face, beat, 2); } },
    { ad: [town.ad, hill.far.ad], now: [town.now, hill.far.now], far: 90, sky: ['#7cbcc2', '#dbe8d0'], weather: NOON, mid: new Vector3(-0.6, 0.8, -0.4), sway: 0.18, egg: 'till', spot: world(town.shop.now, 0.82, 1.17, -0.24), r: 0.30, mouth: new Vector3(-1.14, 1.98, -0.4),
      shot: slim => (slim ? { mid: [-0.75, 1.62, 0], tall: 2.75, wide: 3.1, far: 8.0, eye: 1.45 } : { mid: [-0.96, 1.66, 0], tall: 3.5, wide: 3.05, far: 8.6, eye: 1.45 }), tears: slim => [slim ? { x: 0.75, y: 0, rx: 1.15, ry: 2.3 } : { x: 0.78, y: -0.1, rx: 1.40, ry: 2.5 }],
      me: { on: town.shop.now, print: town.shop.ad, at: [-0.16, 0.02, -0.74], turn: Math.PI, stance: beat => {
        if (!beat) return VENDOR; const t = beat.at('till'), start = t < 0 ? 0 : hop(t, 0.12, 0.5), see = t < 0 ? beat.look('till') : ramp(0.1, 0.4, t) * (1 - ramp(4.4, 5.0, t)), push = t < 0 ? 0 : ramp(3.1, 3.5, t) * (1 - ramp(3.9, 4.4, t)); return { ...VENDOR, hip: [0.02 - 0.10 * push, 0.68 + 0.07 * start, 0], look: 0.16 - 0.75 * see - beat.gaze[0] * 0.20 * (1 - see), nod: 0.02 + 0.20 * see + beat.gaze[1] * 0.08, droop: 0.62 - 0.30 * start, hands: [[-0.33 - 0.42 * push, 0.985 + 0.10 * push, -0.36 - 0.10 * push], VENDOR.hands[1]] }; } },
      tick({ at, look, calm }) { town.show('shop'); const t = at('till'); town.shop.till.pull(t < 0 ? 0.08 * look('till') : calm ? 1 : spring(t - 0.12, 26, 5) * (1 - ramp(3.50, 3.75, t))); town.shop.till.toss(t); } },
    { ad: [town.ad, hill.far.ad], now: [town.now, hill.far.now], far: 90, sky: ['#86c0c0', '#ecdfb8'], weather: LATE, mid: new Vector3(2.4, 0.8, -0.6), sway: 0.20, egg: 'mail', spot: world(town.post.now, ...(town.post.mid as Vector3Tuple)), r: 0.23, mouth: world(town.post.now, 0, 1.78, 0.38),
      shot: slim => (slim ? { mid: [2.35, 1.22, 0.4], tall: 1.75, wide: 2.1, far: 6.0, eye: 1.42 } : { mid: [2.25, 1.10, 0.4], tall: 2.15, wide: 2.0, far: 6.4, eye: 1.42 }), tears: slim => [slim ? { x: 0.42, y: 0, rx: 0.92, ry: 1.5 } : { x: 0.62, y: 0.05, rx: 1.22, ry: 1.75 }],
      lamps: ([one], { at }) => { const t = at('mail'); one.color.set('#ffc583'); one.intensity = 0.05 + 0.5 * (t < 0 ? 0 : ramp(0.2, 0.9, t)); one.distance = 1.4; one.position.copy(world(town.post.now, 0.02, 1.55, 0.26)); },
      me: { on: town.post.now, at: [0, 1.078, 0.17], turn: Math.PI, size: 0.30, stance: beat => { const t = beat ? beat.at('mail') : -1, up = t < 0 ? 0 : ramp(1.0, 1.3, t) * (1 - ramp(3.9, 4.3, t)), k = beat && !beat.calm ? Math.sin(beat.time * 5.2) : 0, busy = 1 - up; return { ...CLERK, nod: mix(0.36, -0.06, up), tip: 0.12 * up, droop: mix(0.80, 0.55, up), hands: [[-0.13 - 0.10 * Math.max(0, k) * busy, 0.62 + 0.06 * k * busy, -0.34], [0.14 + 0.10 * Math.max(0, -k) * busy, 0.60 - 0.06 * k * busy, -0.33]] }; } },
      tick({ at, look, calm, dt }) { town.show('post'); const t = at('mail'); town.post.roll(t < 0 ? 0.07 * look('mail') : ramp(0.15, 1.05, t) * (1 - ramp(4.7, 5.5, t))); chosen += ((link.call ? 1 : 0) - chosen) * (calm ? 1 : 1 - Math.exp(-dt * 9)); town.post.raise(chosen); } },
    { ad: [], now: [hill.near.now, hill.far.now, nest.now, dog.all, last], far: 130, sky: ['#000000', '#000000'], weather: DUSK, mid: new Vector3(0.8, 0, -0.9), sway: 0.14, egg: 'dog', spot: world(dog.all, 0, 0.62, -0.10), r: 0.36, mouth: new Vector3(SEAT.at[0], 1.86, SEAT.at[2]),
      shot: slim => (slim ? { mid: [1.45, 1.22, 0], tall: 2.75, wide: 3.3, far: 7.2, eye: 1.25 } : { mid: [0.62, 1.50, 0], tall: 3.45, wide: 6.6, far: 7.4, eye: 1.25 }), tears: () => [],
      lamps: ([one, two], { time, calm }) => { one.color.set('#7dffc0'); one.intensity = 2.2 * (calm ? 1 : 0.94 + 0.06 * Math.sin(time * 7)); one.distance = 5; one.position.set(2.45, 1.0, 0.1); two.color.set('#ffb060'); two.intensity = 9; two.distance = 9; two.position.set(1.6, 2.35, -0.6); },
      me: { on: last, at: SEAT.at, turn: SEAT.turn, stance: beat => {
        if (!beat) return REST; const t = beat.at('dog'), near = t < 0 ? 0 : ramp(1.5, 2.0, t) * (1 - ramp(4.5, 5.1, t)), see = t < 0 ? beat.look('dog') * 0.5 : ramp(0.1, 0.6, t) * (1 - ramp(4.8, 5.4, t)); me.now.updateWorldMatrix(true, false); me.now.worldToLocal(dog.head.getWorldPosition(pat).add(new Vector3(0.05, 0.155 + (beat.calm ? 0 : 0.018 * Math.sin(t * 9)), 0.02)));
        return { ...REST, lean: -0.05 + 0.34 * near, roll: 0.20 * near, look: mix(-0.22 - beat.gaze[0] * 0.24, 0.55, see), nod: 0.10 * see, hands: [REST.hands[0], near > 0 ? REST.hands[1].map((one, i) => mix(one, pat.getComponent(i), near)) as Vector3Tuple : REST.hands[1]], wind: [0.1 + (beat.calm ? 0 : 0.05 * Math.sin(beat.time * 0.9)), 0, 0.1] }; } },
      tick(beat) { const t = beat.at('dog'); if (beat.dt > 0) { if (t >= 0 && !dug) found++; dug = t >= 0; } const down = t < 0 ? 0 : ramp(0.05, 0.40, t) * (1 - ramp(0.95, 1.30, t)), dig = down > 0.9 && !beat.calm ? 0.04 * Math.sin(beat.time * 26) : 0, glad = t < 0 ? 0 : ramp(1.0, 1.4, t); dog.pose({ nod: down + dig, look: t < 0 ? (beat.calm ? 0.1 : 0.22 * Math.sin(beat.time * 0.42)) : -0.72 * glad * (1 - ramp(4.9, 5.5, t)), tip: t < 0 ? 0.10 * beat.look('dog') : 0.14 * hop(t, 1.4, 4.4), wag: t < 0 ? 0.25 + 0.5 * beat.look('dog') : 0.25 + 0.75 * glad, held: t > 0.72 && t < 5.2 ? (found + dog.finds - 1) % dog.finds : -1 }, beat.calm ? 0 : beat.time); lively(nest.face, beat, 0.6); } },
  ];
  return { list, /** 犬が、次に探し出す物の番号 */ find: () => found % dog.finds, drop() { [hill, town, jeeves, den, toy, nest, dog].forEach(one => one.drop()); } };
}
export type Places = Awaited<ReturnType<typeof places>>;
