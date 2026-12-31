import { Group, type Object3D, type PerspectiveCamera, type Texture, Vector3, type Vector3Tuple } from 'three';
import { type Egg, link } from '../../mgs/link';
import type { Shot } from '../aim';
import { between as pose, STAND, type Stance } from '../doll';
import type { gallery } from '../gallery';
import { clamp, mix, noise, ramp } from '../maths';
import { puffs } from '../puffs';
import { type Hour, MOODS, type Mood } from './air';
import { balloon } from './balloon';
import { goat, pup } from './beasts';
import { carton } from './carton';
import { ART, cargo, hull } from './container';
import { deck } from './deck';
import { between, near, plume, thump, turned } from './dress';
import { chute, cigar, decoy, flare, letter } from './gadgets';
import { hero } from './hero';
import type { Looks } from './looks';
import { ridge } from './ridge';
import { tent } from './tent';
import { CARTON, PAINTS, SCREEN, SLOT } from './tones';
import { wall } from './wall';
import { yard } from './yard';

/** 1 コマの様子。at は彩蛋の時計（始まっていなければ -1）、look は、指されている強さ、gaze は、マウスの向き（-1〜1。なければ 0） */
export interface Beat { time: number; dt: number; calm: boolean; slim: boolean; at(egg: Egg): number; look(egg: Egg): number; gaze: [number, number] }
export interface Spot { at: Vector3; r: number }
/** 1 章の場面 */
export interface Place {
  hour: Hour; now: Object3D[]; /** 影の真ん中と、影の届く広さ（m） */ sun: [Vector3Tuple, number]; shot(slim: boolean): Shot; /** マウスで、カメラが動く幅（m） */ sway: number; reach: number;
  /** 画面の部品（data-hold）の大きさに合わせて見せる絵：真ん中と幅（m） */ hold?: { at: Vector3Tuple; wide: number }; /** 出来事に合わせた、カメラのふり（m） */ pan: [number, number]; /** 星のめぐりと、引く弧の長さ（ラジアン） */ spin?: number; trail?: number;
  eggs: Egg[]; spots: Partial<Record<Egg, Spot | null>>; mouth(egg: Egg): Vector3; /** この章に入ったとき */ enter?(): void; tick(beat: Beat): Mood; /** カメラが決まってから、描く直前に */ late?(eye: PerspectiveCamera, aspect: number): void;
}
export interface Props { looks: Looks; small: boolean; rest: () => Promise<void>; smoke: ReturnType<typeof puffs>; works: ReturnType<typeof gallery>; tales: ReturnType<typeof gallery>; codes: { art: Texture; rows: number } }
const TAU = Math.PI * 2, thud = (s: number, k = 9, w = 22) => (s <= 0 ? 0 : Math.abs(Math.sin(s * w)) * Math.exp(-s * k)), at3 = (x: number, y: number, z: number) => new Vector3(x, y, z), DAY: Mood = { ...MOODS.shelf, sky: ['#2c5f92', '#6d9dbb', '#c9b79c', '#5a6a72'], glow: ['#ffe2b8', 0.4, [0.18, 0.0, -1], 0.5], cloud: ['#c9d3da', 0.8], stars: 0, fill: ['#8fb2d0', '#6b5c48', 0.95], fog: ['#93a0a6', 40, 900] }, RISE: Mood = { ...MOODS.shelf, sky: ['#1d3f60', '#6f8c9c', '#f0b27c', '#3c4a52'], glow: ['#ffbe7e', 1.0, [0.18, 0.02, -1], 0.6], cloud: ['#c79a80', 0.7], stars: 0.15 };
/** 朝の甲板の兔 */
const HERO: Stance = { ...STAND, hip: [0, 0.70, 0], lean: -0.02, roll: 0.03, hands: [[-0.30, 0.66, -0.06], [0.30, 0.66, -0.06]], elbow: [0.35, 0.35], feet: [[-0.16, 0.06, 0.02], [0.16, 0.06, -0.03]], look: 0.06, tip: 0.03, droop: 0.30, flop: [0.0, 0.30], wind: [0.5, 0.05, 0.1] };
const SALUTE: Stance = { ...HERO, lean: 0.03, roll: 0, hands: [[-0.28, 0.62, -0.03], [0.27, 1.40, -0.17]], elbow: [0.2, 1], look: -0.02, tip: -0.03, nod: 0.05 };
const DUCK: Stance = { ...HERO, hip: [0, 0.36, 0.06], lean: 0.22, hands: [[-0.20, 0.46, -0.22], [0.20, 0.46, -0.22]], elbow: [0, 0], feet: [[-0.15, 0.06, -0.02], [0.15, 0.06, -0.06]], nod: 0.30, droop: 0.85, wind: [0, 0, 0] };

/** 6 つの章の場面を、ぜんぶ組み立てる */
export async function places({ looks, small, rest, smoke, works, tales, codes }: Props) {
  const valley = await ridge(looks, rest); await rest(); const home = await wall(looks, rest), dock = await yard(looks, rest); await rest(); const film = await tent(looks, rest), sea = await deck(looks, rest); await rest();
  const me = carton(looks); await rest(); const man = await hero(looks, rest), dog = await pup(looks, rest, small), billy = await goat(looks, rest, small); await rest();
  // 風船：貨物の箱を運ぶ 2 つ、小さなものを運ぶ 2 つ（箱と、やぎ）、手紙を下げている 1 つ
  const shape = hull(), crates = [0, 1].map(() => { const box = cargo(shape, looks, codes.art, codes.rows), tie = balloon(looks, [-1, 1].flatMap(x => [-0.12, -2.18].map(z => [x * 1.44, 2.50, z] as Vector3Tuple))), all = new Group(); all.add(box.all, tie.all); return { all, box, tie, row: -1, ratio: 0 }; }), buoy = balloon(looks, [-1, 1].flatMap(x => [-1, 1].map(z => [x * 0.29, 0.47, z * 0.26] as Vector3Tuple)), 0.34), saddle = balloon(looks, [[-0.09, 0.70, -0.14], [0.09, 0.70, -0.14], [0, 0.72, 0.20]], 0.40), kite = balloon(looks, [[0, 0, 0], [0.03, -0.93, -0.02]], 0.21); await rest();
  const toy = decoy(looks), smokeStick = cigar(looks), mail = letter(looks), signal = flare(looks), canopy = chute(looks), post = new Group(), spare = me.box.clone(); post.add(kite.all, mail); toy.all.position.set(-0.20, 0, 0.34); toy.all.rotation.y = 0.16; signal.position.set(-0.22, 0, 0.62); signal.rotation.y = 0.5; spare.position.set(1.72, 0.004, 0.10); spare.rotation.y = Math.PI - 0.45; me.all.add(buoy.all, canopy.all, smokeStick.all); billy.all.add(saddle.all);
  smokeStick.all.position.set(-0.030, SLOT.y - 0.016, -CARTON.d / 2 + 0.010); smokeStick.all.rotation.set(0.10, 0.92, 0); smokeStick.all.scale.setScalar(1.7);
  /** 兔の箱を、その章の所へ連れていく。小道具は、使う章でだけ見せる */
  const seat = (home_: Object3D, [x, y, z]: Vector3Tuple, turn: number, size = 1) => { if (me.all.parent !== home_) home_.add(me.all); me.all.visible = true; me.all.position.set(x, y, z); me.all.rotation.set(0, turn, 0); me.all.scale.setScalar(size); buoy.all.visible = canopy.all.visible = smokeStick.all.visible = false; }, hold = (home_: Object3D, one: Object3D) => { if (one.parent !== home_) home_.add(one); one.visible = true; };
  const blink = (time: number, calm: boolean) => (!calm && time % 4.7 < 0.13 ? 0.05 : 1), eyes = ({ gaze, calm }: Beat): [number, number] => (calm ? [0, 0] : [gaze[0], -gaze[1]]), wait = (x: number, y: number, z: number) => at3(x, y, z);

  /** 表紙：探照灯が来ると、耳を引っこめて、ただの箱になる。暗い間に、少しずつ動いている */
  const step = { hide: 0, x: 0, goal: 0.10, dark: 9 };
  const cover: Place = { hour: 'ridge', now: [valley.all], sun: [[1, 0, 0], 4], sway: 0.10, reach: 1400, pan: [0, 0], eggs: ['box'], spots: { box: { at: wait(1.34, 0.30, 0), r: 0.42 } }, mouth: () => wait(1.34 + step.x, 1.10, 0), enter() { step.hide = 0; },
    shot: slim => (slim ? { mid: [1.16, 0.56, 0], tall: 1.62, wide: 2.25, far: 5.4, eye: 1.10 } : { mid: [0, 1.12, 0], tall: 3.1, wide: 4.9, far: 5.4, eye: 1.42 }),
    tick(beat) {
      const { time, dt, calm } = beat, t = beat.at('box'), s = Math.cos(time * TAU / 24), idle = 1.2 * Math.sign(s) * Math.abs(s) ** 1.6, yaw = calm ? 0.66 : t < 0 ? idle : mix(idle, 0, ramp(0, 0.8, t) * ramp(4.0, 2.4, t)), face = Math.exp(-((yaw / 0.13) ** 2)), lit = ramp(0.30, 0.80, face), dusk = 1 - ramp(0.02, 0.28, face);
      const goal = t >= 0 ? 1 - 0.5 * ramp(3.4, 3.8, t) - 0.5 * ramp(4.6, 5.1, t) : face > 0.14 ? 1 : 0; step.hide = calm ? goal : near(step.hide, goal, goal > step.hide ? 15 : 3.4, dt); step.dark = face > 0.04 || t >= 0 ? 0 : step.dark + dt; if (face > 0.9 && t < 0) step.goal = step.x > 0 ? -0.15 : 0.12; const walk = !calm && step.dark > 1.8 && Math.abs(step.goal - step.x) > 0.004; if (walk) step.x += Math.sign(step.goal - step.x) * dt * 0.115;
      const k = Math.sin(time * 10), up = walk ? 0.030 : 0; seat(valley.all, [1.34 + step.x, 0, 0], Math.PI + 0.42 - (walk ? 0.12 * Math.sign(step.goal - step.x) : 0)); cover.spots.box!.at.x = 1.34 + step.x; const wary = 0.35 * beat.look('box');
      me.pose({ ears: [clamp(1 - step.hide * 1.1), clamp(1 - step.hide * 1.05 - wary * 0.6)], tip: [0.05, 0.12 + 0.25 * noise(time * 0.4, 3)], eyes: step.hide > 0.55 ? 0 : blink(time, calm), look: eyes(beat), lift: 0.012 * (1 - step.hide) + up + (walk ? 0.010 * Math.abs(k) : 0) + (t >= 0 && !calm ? 0.02 * thud(t - 0.12, 14) : 0), roll: walk ? 0.022 * k : 0, step: walk ? [Math.max(0, k) * 0.030, Math.max(0, -k) * 0.030] : [0, 0], wind: calm ? [0.4, 0, 0.1] : [0.42 + 0.16 * Math.sin(time * 0.9), 0, 0.12] }, time);
      if (billy.all.parent === valley.all) billy.all.visible = false; valley.dawn(false); valley.set(yaw, face, calm ? 0.3 : (time % 46) / 46); cover.late = (eye, aspect) => { const p = at3(...valley.light).project(eye); valley.shine.set((p.x + 1) / 2, (1 - p.y) / 2, 0.95 * lit, aspect); };
      const m: Mood = MOODS.ridge; return { ...m, key: lit > 0.001 ? ['#e4eeff', 4.4 * lit, [0.43 + yaw * 1.4, 0.115, -1]] : [m.key[0], m.key[1] * dusk, m.key[2]] };
    } };

  /** プロフィール：指した項目の面を、こちらへ向ける */
  const turn = { spin: 0, topic: -1, hop: 9 };
  const about: Place = { hour: 'wall', now: [home.all, toy.all], sun: [[-0.4, 0.6, -0.4], 3], sway: 0.08, reach: 60, pan: [0, 0], eggs: ['decoy'], spots: { decoy: { at: wait(-0.20, 0.07, 0.34), r: 0.17 } }, mouth: () => wait(-0.74, 1.10, 0), enter() { turn.spin = turn.topic = 0; turn.topic = -1; turn.hop = 9; },
    shot: slim => (slim ? { mid: [-0.60, 0.60, 0], tall: 1.42, wide: 2.15, far: 4.4, eye: 0.95 } : { mid: [0.05, 0.80, 0], tall: 1.72, wide: 2.85, far: 4.4, eye: 0.95 }),
    tick(beat) {
      const { time, dt, calm } = beat, topic = link.topic, t = beat.at('decoy'); if (topic !== turn.topic) { turn.topic = topic; turn.hop = 0; } turn.hop += dt; const goal = topic < 0 ? 0 : -topic * TAU / 4; turn.spin = calm ? goal : turn.spin + turned(goal - turn.spin) * (1 - Math.exp(-dt * 10));
      const fly = t < 0 ? 0 : ramp(2.4, 3.0, t) * ramp(5.8, 5.2, t), leap = calm ? 0 : 0.085 * Math.max(0, Math.sin(clamp(turn.hop / 0.32) * Math.PI)) + (t < 0 ? 0 : 0.10 * Math.max(0, Math.sin(clamp((t - 3.3) / 0.34) * Math.PI)) + 0.07 * Math.max(0, Math.sin(clamp((t - 3.75) / 0.30) * Math.PI))), look = eyes(beat); seat(home.all, [-0.74, 0, 0], Math.PI + 0.30);
      me.pose({ ears: [1, 1], tip: topic >= 0 ? [0.20, 0.34] : [0.04 + 0.2 * noise(time * 0.5, 5), 0.10 + 0.2 * noise(time * 0.45, 9)], eyes: blink(time + 1.3, calm), look: t >= 0 ? [0.95, fly] : topic >= 0 ? [0.95, 0.1] : look, lift: 0.012 + leap, spin: turn.spin, pitch: -0.10 * fly, step: [leap * 0.5, leap * 0.4], wind: [0.14, 0, 0.05] }, time);
      toy.set(t, beat.look('decoy'), time); const k = calm ? 1 : 0.90 + 0.10 * noise(time * 4.2, 1) + 0.05 * noise(time * 11, 4); home.glow(k); looks.fade.value = beat.slim ? [0.2, 2.2, 0.5] : [-0.5, 1.6, 0.72]; const m: Mood = MOODS.wall; return { ...m, lamps: [[m.lamps[0][0], m.lamps[0][1] * k, m.lamps[0][2], m.lamps[0][3]], ...m.lamps.slice(1)] };
    } };

  /** 作品：風船が、いまの箱を引き上げ、次の箱が空から降りてくる */
  const LONG = 1.62, LAND = 1.24, haul = { on: -1, next: -1, k: 0, front: 0 }, small_ = { x: 0.965, z: 0.56, size: 0.62 };
  const paint = (i: number, row: number) => { const one = crates[i]; if (one.row === row) return; one.row = row; one.ratio = 0; one.box.dress(PAINTS[row], row); one.box.print.own.shown.value = 0; }, show = (i: number, y: number, dt: number, calm: boolean) => { const one = crates[i], map = one.row < 0 ? null : works.get(one.row), own = one.box.print.own; one.all.visible = y < 8.6 && one.row >= 0; one.box.all.position.y = y; one.tie.all.position.y = y; if (map) { own.art.value = map; const { width, height } = map.image as { width: number; height: number }; if (one.ratio !== width / height) { one.ratio = width / height; one.box.fit(one.ratio); } } own.shown.value = map ? (calm ? 1 : Math.min(1, own.shown.value + dt * 5)) : 0; };
  const goods: Place = { hour: 'yard', now: [dock.all, ...crates.map(one => one.all), smoke.one], sun: [[0.2, 1.1, -0.6], 4.4], sway: 0.05, reach: 90, pan: [0, 0], hold: { at: [0, ART.y, 0.016], wide: ART.w }, eggs: ['lift'], spots: { lift: { at: wait(small_.x, 0.30, small_.z), r: 0.21 } }, mouth: () => wait(small_.x - 0.35, 0.98, small_.z), enter() { haul.on = haul.next = -1; haul.k = 0; },
    shot: slim => (slim ? { mid: [-0.35, 1.30, 0.016], tall: 3, wide: 3, far: 6.4, eye: 1.25 } : { mid: [-2.3, 1.40, 0.016], tall: 3, wide: 3, far: 6.4, eye: 1.35 }),
    tick(beat) {
      const { time, dt, calm } = beat, goal = link.work, t = beat.at('lift'); if (haul.on < 0 || calm) { if (haul.on !== goal) { haul.on = goal; haul.next = -1; paint(haul.front, goal); } } else if (haul.next < 0 && goal !== haul.on) { haul.next = goal; haul.k = 0; paint(1 - haul.front, goal); }
      if (haul.next >= 0) { haul.k += dt * (goal === haul.next ? 1 : 2.1); if (haul.k >= LONG) { haul.front = 1 - haul.front; haul.on = haul.next; haul.next = -1; } } const k = haul.next < 0 ? -1 : haul.k, old = crates[haul.front], fresh = crates[1 - haul.front];
      if (k < 0) { show(haul.front, 0, dt, calm); old.tie.set(0, [0, 2.6, -1.15]); fresh.all.visible = false; }
      else {
        const pull = Math.max(0, k - 0.44), rise = 0.045 * ramp(0.26, 0.42, k) + 16 * (pull / 0.46) ** 2.3, wob = 0.8 * Math.exp(-Math.max(0, k - 0.20) * 6) * Math.sin(k * 34), fall = clamp((k - 0.72) / (LAND - 0.72)), down = 8.2 * (1 - fall) ** 1.15 + 0.055 * thud(k - LAND, 10, 20); show(haul.front, rise, dt, calm); old.tie.set(ramp(0, 0.30, k), [0, 2.60 + 0.72 * ramp(0, 0.36, k), -1.15], 0.05 * Math.sin(k * 9), wob); if (k > 0.70) { show(1 - haul.front, down, dt, calm); fresh.tie.set(ramp(LAND + 0.24, LAND, k), [0, 3.32, -1.15]); } else { fresh.all.visible = false; works.get(haul.next); }
      }
      goods.pan[1] = k < 0 ? 0 : 0.92 * ramp(0.36, 0.72, k) * ramp(LAND + 0.02, 0.86, k) - 0.030 * thud(k - LAND, 11, 26);
      // 押された小さな箱は、荷物とまちがえられて、連れていかれる
      const yank = Math.max(0, t - 0.95), back = clamp((t - 2.6) / 1.75), away = t >= 1.55 && t < 2.6, high = t < 0 ? 0 : t < 2.6 ? 0.03 * ramp(0.4, 0.8, t) + 11 * (yank / 0.55) ** 2.3 : 3.3 * (1 - back) ** 1.12 + 0.05 * thud(t - 4.35, 9), swing = t > 2.6 && t < 4.35 ? Math.sin((t - 2.6) * 3.4) * (1 - back) : 0, seen = k < 0 ? 0 : ramp(0.34, 0.52, k) * ramp(LONG, LAND + 0.1, k), aloft = t < 0 ? 0 : t < 4.4 ? ramp(0.30, 0.42, t) : ramp(4.6, 4.9, t) * ramp(6.5, 6.1, t);
      seat(dock.all, [small_.x + 0.16 * swing, calm && t >= 0 ? 0.42 : high, small_.z], Math.PI + 0.36, small_.size); me.all.visible = calm || !away; me.all.rotation.z = -0.10 * swing; const wide = Math.max(seen, aloft, 0.5 * beat.look('lift')); me.pose({ ears: [wide, wide * 0.94], tip: [0, 0.1], eyes: blink(time + 2.1, calm), look: seen > 0.2 || (t >= 0 && t < 1.6) ? [-0.3, 1] : eyes(beat), lift: 0.008, wind: t > 2.6 && t < 4.35 ? [0.1, 0.9, 0] : [0.10, 0, 0.05] }, time);
      if (t >= 0) { buoy.set(calm ? 1 : ramp(0, 0.42, t) * (t < 2.6 ? 1 : 0), [0, 0.52 + 0.30 * ramp(0, 0.45, t), 0], 0.06 * Math.sin(t * 8), 0.8 * Math.exp(-t * 5) * Math.sin(t * 32)); canopy.all.visible = !calm && t >= 2.6 && t < 4.95; canopy.all.position.set(0, 0.62 - 0.30 * ramp(4.35, 4.9, t), 0); canopy.set(ramp(2.55, 2.75, t)); canopy.all.scale.y *= ramp(4.95, 4.35, t); }
      looks.fade.value = [0, 1, 0]; smoke.own.dust.value.set('#8d8678'); smoke.own.tint.value.set('#cfdcec'); smoke.sun.value.set(0.45, 0.62, 0.64); smoke.set(calm ? [] : [...(k < 0 ? [] : [...thump([0, 0, 0.30], k - 0.44, 1.45, 0.34), ...thump([0, 0, 0.34], k - LAND, 1.55, 0.62, 16)]), ...(t < 0 ? [] : [...thump([small_.x, 0, small_.z + 0.1], t - 0.95, 0.42, 0.4, 8), ...thump([small_.x, 0, small_.z + 0.1], t - 4.35, 0.46, 0.5, 9)])]); return MOODS.yard;
    } };

  /** 記事：子犬と並んで、映画を見ている */
  const reel_ = { on: -1, k: 0 }, own = film.film.own;
  const theatre: Place = { hour: 'tent', now: [film.all], sun: [[0, 1, -0.5], 4.2], sway: 0.05, reach: 40, pan: [0, 0], hold: { at: [SCREEN.x, SCREEN.y + 0.02, SCREEN.z + 0.045], wide: SCREEN.art }, eggs: ['pup'], spots: { pup: { at: wait(-0.72, 0.24, 0.66), r: 0.26 } }, mouth: () => wait(dog.all.position.x - 0.09, 0.70, 0.66), enter() { reel_.on = -1; },
    shot: slim => ({ mid: [slim ? 0 : -0.55, 1.05, SCREEN.z + 0.045], tall: 3, wide: 3, far: 6.6, eye: 1.15 }),
    tick(beat) {
      const { time, dt, calm } = beat, t = beat.at('pup'), goal = link.tale; if (reel_.on < 0 || calm) { reel_.on = goal; reel_.k = 1; } if (reel_.on !== goal) { reel_.k -= dt * 9; if (reel_.k <= 0) { reel_.k = 0; reel_.on = goal; } } else reel_.k = Math.min(1, reel_.k + dt * 6); const map = tales.get(reel_.on); tales.get(goal); if (map) own.art.value = map; own.shown.value = map ? (calm ? 1 : Math.min(own.shown.value + dt * 6, reel_.k)) : 0; own.light.value = calm ? 1 : 0.985 + 0.015 * Math.sin(time * 13); film.set(1);
      const howl = t < 0 ? 0 : ramp(0.8, 1.2, t) * ramp(2.8, 2.4, t), wake = t < 0 ? 0 : ramp(0, 0.4, t) * ramp(5.5, 5.0, t), glad = t < 0 ? 0 : ramp(2.9, 3.3, t) * ramp(5.6, 5.0, t), quake = calm ? 0 : howl * Math.sin(time * 40) * 0.012; hold(film.all, dog.all); dog.all.position.set(beat.slim ? -0.42 : -0.72, 0, 0.66); theatre.spots.pup!.at.x = dog.all.position.x; dog.all.rotation.y = -0.30 + 0.5 * wake * (1 - howl);
      dog.pose(0.25 * noise(time * 0.3, 2) - 0.10 + 1.45 * glad, -0.85 * howl + 0.03 * Math.sin(time * 1.4) * (calm ? 0 : 1), 0.12 * Math.sin(time * 0.5) * (calm ? 0 : 1) + quake + 0.2 * glad, calm ? 0 : Math.max(0.10, glad, 0.4 * beat.look('pup')), time, glad); seat(film.all, [beat.slim ? -1.06 : -1.36, 0, 0.62], -0.52, 0.88);
      me.pose({ ears: [1 - 0.45 * howl, 1 - 0.55 * howl], tip: [-0.30 * howl + 0.12 * noise(time * 0.5, 2), 0.05 - 0.5 * howl], spread: 1 - 0.5 * howl, eyes: 1, look: [0, 0], lift: 0.012 + (calm ? 0 : 0.030 * thud(t - 0.95, 8, 12)), roll: t >= 0 ? -0.06 * glad : 0, wind: [0.03, 0, 0] }, time); looks.fade.value = beat.slim ? [0, 1, 0] : [-0.4, 0.9, 0.55]; return MOODS.tent;
    } };

  /** 連絡先：夜明け前の、反対の岸。手紙を下げた風船が、発つのを待っている */
  const mail_ = { taken: false, tug: 0, gone: 0 }, P: Vector3Tuple = [-1.22, 0.98, 0.26];
  const cliff: Place = { hour: 'shelf', now: [valley.all, post, smoke.one], sun: [[-1, 0, 0], 4], sway: 0.10, reach: 1400, pan: [0, 0], eggs: ['cigar', 'goat'], spots: { cigar: { at: wait(-0.68, 0.33, 0.36), r: 0.17 }, goat: { at: wait(-1.95, 0.66, 0.02), r: 0.42 } }, mouth: egg => (egg === 'goat' ? wait(-1.54, 1.52, 0) : wait(-0.78, 1.12, 0)), enter() { mail_.taken = false; },
    shot: slim => (slim ? { mid: [-1.24, 0.82, 0], tall: 1.95, wide: 2.05, far: 5.4, eye: 1.15 } : { mid: [0, 1.12, 0], tall: 3.1, wide: 4.9, far: 5.4, eye: 1.42 }),
    tick(beat) {
      const { time, dt, calm } = beat, t = beat.at('cigar'), g = beat.at('goat'); valley.dawn(true); valley.set(1.3, 0, calm ? 0.7 : (time % 60) / 60); valley.shine.one.visible = false; cliff.late = undefined;
      // 一服の間に、丸一日が過ぎる
      const day = t < 0 ? 0 : clamp((t - 1.0) / 4.6), run = t < 0 ? 0 : ramp(1.0, 1.9, t) * ramp(5.6, 4.6, t), sun = Math.sin(day * Math.PI) ** 1.4, rise = t < 0 ? 0 : ramp(4.9, 5.9, t) * ramp(8.6, 7.8, t), base = between(between(MOODS.shelf, DAY, sun * 0.82), RISE, rise * 0.75), m: Mood = { ...base, moon: [[day <= 0 || day >= 1 ? -0.30 : day < 0.5 ? -0.30 + 3.0 * day : -0.30 - 3.0 * (1 - day), 0.42 - 0.5 * Math.min(day, 1 - day), -1], MOODS.shelf.moon[1] * (1 - 0.6 * sun)] };
      if (sun > 0.02) m.key = [m.key[0], 1.25 + 1.3 * sun, [mix(-1.1, 1.1, day), 0.35 + 0.9 * sun, 0.45]]; cliff.spin = -TAU * day * 0.55; cliff.trail = 0.62 * run;
      const smug = t < 0 ? 0.35 * beat.look('cigar') : Math.max(ramp(0.1, 0.5, t) * ramp(1.6, 1.0, t), 0.55 * ramp(5.6, 6.2, t) * ramp(8.4, 7.6, t)), gust = run * 0.7; mail_.tug = near(mail_.tug, link.call ? 1 : 0, 6, dt);
      // やぎが、手紙を食べてしまう。食べたら、やぎのほうが連れていかれる
      const bite = g < 0 ? 0 : clamp((g - 0.55) / 1.25), eaten = g >= 1.80, up = g < 0 ? 0 : Math.max(0, g - 4.1), sky = 0.02 * ramp(3.4, 3.9, g) + 10 * (up / 0.55) ** 2.3, off = !calm && (mail_.taken || (g >= 0 && sky > 5)); if (g > 4.7) mail_.taken = true; if (calm) mail_.taken = false;
      billy.all.visible = !off; if (!off || g >= 0) hold(valley.all, billy.all); if (billy.all.visible) { billy.all.position.set(1.96, sky, 0.02); billy.all.rotation.y = 1.95; const chew = g >= 0.4 && g < 3.2 ? Math.sin(g * 15) : 0, cry = g < 0 ? 0 : ramp(3.6, 3.75, g) * ramp(4.7, 4.4, g); billy.pose(0.10 * noise(time * 0.35, 6) - 0.05 - (g > 2 && g < 3.4 ? 0.5 * ramp(2.0, 2.3, g) : 0), (calm ? 0 : 0.03 * Math.sin(time * 1.1)) + 0.05 * chew - 0.12 * cry, Math.max(cry, 0.25 * Math.max(0, chew)), calm ? 0 : Math.max(0, Math.sin(time * 1.9) * 6 - 5) + 0.6 * beat.look('goat')); } saddle.set(g < 0 || calm ? 0 : ramp(3.0, 3.45, g), [0, 0.86 + 0.34 * ramp(3.0, 3.5, g), 0.02], 0.05 * Math.sin(g * 7), g < 0 ? 0 : 0.8 * Math.exp(-Math.max(0, g - 3) * 5) * Math.sin(g * 30));
      cliff.spots.goat = off ? null : { at: wait(-1.95, 0.66, 0.02), r: 0.42 }; const lost = eaten && !calm ? (g < 0 ? 0 : (g - 1.80)) : 0, fresh = g >= 0 && !calm ? clamp((g - 4.9) / 1.5) : 1, float = lost > 0 && g < 4.9 ? 2.6 * lost * lost : g >= 4.9 ? 3.2 * (1 - fresh) ** 2 : 0, sway = calm ? 0 : 0.05 * Math.sin(time * 1.1) + 0.10 * gust * Math.sin(time * 9); mail.visible = !(eaten && g < 4.9 && !calm); mail.scale.setScalar(1); mail.rotation.set(0.03 * Math.sin(time * 1.7) * (calm ? 0 : 1), 0.30 + 0.35 * Math.sin(time * 0.7) * (calm ? 0 : 1) + (g >= 0 && g < 1.8 ? 0.25 * Math.sin(g * 15) : 0), sway * 1.4 + 0.10 * bite * (eaten ? 0 : 1)); mail.position.set(sway * 0.5, 0, 0); post.position.set(P[0] + (eaten ? 0 : -0.05 * bite), P[1] + float + (calm ? 0 : 0.018 * Math.sin(time * 1.4) + 0.05 * mail_.tug * Math.abs(Math.sin(time * 6.5))), P[2]); post.visible = float < 4; kite.set(1, [sway + 0.02, 0.40 + 0.05 * mail_.tug, 0], sway * 2, 0.35 * mail_.tug * Math.sin(time * 13));
      seat(valley.all, [0.82, 0, 0.02], Math.PI + 0.20); smokeStick.all.visible = true; smokeStick.glow(0.35 + 0.15 * Math.sin(time * 0.9) + 0.9 * smug); const startled = g < 0 ? 0 : ramp(0.9, 1.2, g) * ramp(5.0, 4.4, g);
      me.pose({ ears: [1, 1], tip: [0.14 + 0.1 * noise(time * 0.4, 1) - 0.3 * startled, 0.22 - 0.25 * startled], eyes: t >= 0.3 && t < 5.7 ? 0.32 : blink(time + 0.6, calm), look: g >= 0 ? [0.95, g > 4 ? 1 : 0.2] : eyes(beat), lift: 0.012 + 0.05 * mail_.tug * (calm ? 0 : Math.abs(Math.sin(time * 6.5))) * 0.4 + (calm ? 0 : 0.02 * thud(g - 1.0, 9, 14)), pitch: -0.05 * smug, wind: [0.24 + 0.10 * Math.sin(time) + gust * (1 + 0.6 * Math.sin(time * 11)), 0, 0.10] }, time);
      const tip = smokeStick.all.localToWorld(smokeStick.tip.clone()); cliff.spots.cigar!.at.set(-0.66, 0.32, 0.38); smoke.own.soot.value.set('#8f96a0'); smoke.own.tint.value.set('#c6d3e6'); smoke.sun.value.set(-0.4, 0.6, 0.6); smoke.set(calm ? [] : plume([tip.x, tip.y, tip.z], time, 0.11 + 0.16 * smug, { high: 0.62, size: 0.011, many: 14, lean: 0.28 + 1.6 * gust })); return m;
    } };

  /** お礼：朝。箱から出てきた兔と、いっしょに運ばれてきた仲間 */
  const day = { since: 0, nested: false };
  const last: Place = { hour: 'deck', now: [sea.all, smoke.one], sun: [[0.8, 0.8, 0], 4.2], sway: 0.10, reach: 2600, pan: [0, 0], eggs: ['drop'], spots: { drop: { at: wait(-0.22, 0.12, 0.62), r: 0.24 } }, mouth: () => wait(day.nested ? 0.95 : 0.95, day.nested ? 1.12 : 1.98, 0), enter() { day.since = 0; day.nested = false; },
    /* 縦に長い窓では、上の 3 割を、題名とボタンに空ける */ shot: slim => (slim ? { mid: [innerWidth > innerHeight * 0.62 ? 0.72 : 0.92, 1.25, 0], tall: 3.35, wide: 2.55, far: 6.4, eye: 1.25 } : { mid: [0, 1.15, 0], tall: 3.0, wide: 4.4, far: 6.4, eye: 1.5 }),
    tick(beat) {
      const { time, dt, calm, gaze } = beat, t = beat.at('drop'); day.since += dt; if (t > 3.6) day.nested = true; const [x, z] = [0.95, 0], hit = 2.55, inside = day.nested || (calm && t >= 0), falling = !calm && t >= 1.0 && !day.nested; sea.set(time); hold(sea.all, spare); hold(sea.all, signal);
      hold(sea.all, dog.all); dog.all.position.set(0.40, 0, 0.36); dog.all.rotation.y = Math.PI + 0.45; const glad = calm ? 0 : 0.55 + 0.45 * Math.sin(time * 0.6), look = t >= 1 && t < 3 ? 1 : 0; dog.pose(-0.25 + 0.2 * noise(time * 0.3, 7), -0.35 * look * ramp(1, 1.3, t), 0.10 + 0.08 * Math.sin(time * 0.7), Math.max(0, glad), time, 1); if (mail_.taken) { hold(sea.all, billy.all); billy.all.position.set(2.30, 0, -0.42); billy.all.rotation.y = Math.PI - 0.72; billy.pose(0.15 + 0.15 * noise(time * 0.3, 4), 0.04 * Math.sin(time), 0, calm ? 0 : Math.max(0, Math.sin(time * 1.7) * 6 - 5)); saddle.set(0, [0, 1, 0]); } else if (billy.all.parent === sea.all) billy.all.visible = false;
      const greet = calm ? 0 : ramp(0.7, 1.15, day.since) * ramp(3.6, 3.0, day.since), worry = falling ? ramp(0.9, 1.3, t) * ramp(hit, hit - 0.1, t) : 0, squash = t >= hit ? Math.exp(-(t - hit) * 6) : 0, sink = ramp(hit + 0.42, hit + 0.80, t), base: Stance = { ...pose(HERO, SALUTE, greet), look: HERO.look - (calm ? 0 : gaze[0] * 0.22) * (1 - worry), nod: HERO.nod + (calm ? 0 : gaze[1] * 0.08) - 0.42 * worry, wind: [0.5 + (calm ? 0 : 0.22 * Math.sin(time * 1.3)), 0.05, 0.12] };
      man.all.visible = !inside; hold(sea.all, man.all); man.all.visible = !inside; man.all.position.set(x, 0, z); man.all.rotation.y = Math.PI + 0.12; if (!inside) man.pose(squash > 0.01 || sink > 0 ? pose({ ...base, hip: [0, 0.70 - 0.07 * squash, 0] }, DUCK, sink) : base, time);
      const top = 1.40, y = !falling ? 0 : t < hit ? top + 4.6 * (1 - clamp((t - 1.0) / (hit - 1.0))) ** 1.05 : mix(top + 0.06 * thud(t - hit, 9, 20), 0, sink), seat_: Vector3Tuple = [x, inside ? 0 : y, z]; seat(sea.all, seat_, Math.PI + 0.12); me.all.visible = inside || falling; const out = inside ? (calm ? 1 : ramp(3.95, 4.25, t < 0 ? 9 : t)) : 0;
      canopy.all.visible = falling && t < hit + 0.75; canopy.all.position.set(0, 0.56, 0); canopy.set(ramp(0.9, 1.2, t)); canopy.all.scale.y *= ramp(hit + 0.7, hit + 0.05, t); me.pose({ ears: [out, out * 0.96] , tip: [0.05, 0.15], eyes: out > 0.5 ? blink(time, calm) : 0, look: eyes(beat), lift: inside ? 0.012 : 0, roll: falling && t < hit ? 0.05 * Math.sin(t * 5) : 0, wind: [0.42, 0, 0.12] }, time); last.spots.drop = inside ? null : { at: wait(-0.22, 0.12, 0.62), r: 0.24 };
      const puffing = 0.34 + 0.30 * (t < 0 ? 0.5 * beat.look('drop') : ramp(0, 0.4, t)); smoke.own.soot.value.set('#4f9a5c'); smoke.own.dust.value.set('#b9ad97'); smoke.own.tint.value.set('#ffe9cc'); smoke.sun.value.set(-0.75, 0.5, 0.42); smoke.set([...plume([-0.32, 0.06, 0.62], calm ? 4 : time, puffing, { high: 1.05, size: 0.045, many: 15, lean: 0.34 }), ...(calm ? [] : thump([x, 0, 0.24], t - hit - 0.78, 0.46, 0.4, 9))]); looks.fade.value = [0, 1, 0]; return MOODS.deck;
    } };
  return { list: [cover, about, goods, theatre, cliff, last] as Place[], shine: valley.shine.one, drop() { me.drop(); man.drop(); } };
}
