import { Euler, Group, type Object3D, Quaternion, Vector3, type Vector3Tuple } from 'three';
import type { Egg } from '../../mario/link';
import type { Frame } from '../../mario/plan';
import { spot } from '../../mario/plan';
import { STAND } from '../doll';
import { clamp, mix, ramp } from '../maths';
import { board } from './board';
import { cab } from './cab';
import type { Seat } from './cap';
import { bones, hare } from './hare';
import { bow } from './bow';
import type { Press } from './ink';
import type { Looks } from './looks';
import { post } from './post';
import { rack } from './rack';
import { trunk } from './trunk';

/** 毎コマ、物に渡すもの。at・look は、彩蛋の時計（始まっていなければ -1）と、指されている強さ */
export interface Beat { time: number; dt: number; calm: boolean; at: (egg: Egg) => number; look: (egg: Egg) => number; /** 選んでいる絵はがき */ tale: number; /** 話しかけられている */ call: boolean; /** 作品を替えてからの秒 */ rolled: number; way: number; /** マウスの場所（-1〜1） */ gaze: [number, number] }
/** 部品の中での場所（真ん中からの px と、広さ） */
export interface Place { x: number; y: number; w: number; h: number }
/** 紙の上の物 1 つ */
export interface Host {
  /** ある章と、場所を示す部品の名前（data-place） */ chapter: number; place: string; press: Press; /** 置き場所の枠。中に、物が入る */ frame: Group;
  /** 帽子を載せてからの秒（載っていなければ -1）と、離れてからの秒 */ worn: number; bare: number; /** 起き上がりぐあいと、その勢い */ rise: number; speed: number;
  /** 部品の広さから、物の大きさを決める */ fit(place: Place, unit: number): number;
  /** 動かして、帽子の載る所を書きこむ */ tick(beat: Beat): void; seat: { on: Object3D; at: Vector3Tuple; turn: Vector3Tuple; size: number };
  /** 帽子の耳を出さない（自分の耳があるもの） */ mute?: boolean; /** 何かが出てくる所（写真機） */ mouth?: Object3D; /** ページの部品（data-glue）を、ぴったり貼る面の、四隅 */ glue?: { on: Object3D; at: () => Vector3Tuple[] };
  drop?(): void;
}
/** 彩蛋で、物が枠ごと動く分（1 あたりの、枠の中の長さ） */
export interface Shift { x: number; y: number; turn: number; size: number; rise: number }

/** 黄色い車が、ひとこと言ってから、走りだすまで（秒） */
export const SAY = 0.9;
/** かばんの前の、札を貼る所 */
const LABELS: Vector3Tuple[] = [[-0.72, 0.800, 0.272], [0.72, 0.800, 0.272], [0.72, 0.050, 0.272], [-0.72, 0.050, 0.272]];
const blink = (time: number, seed: number) => { const t = (time + seed) % 4.3, u = t < 0.15 ? t / 0.15 : t > 0.32 && t < 0.45 && seed > 2 ? (t - 0.32) / 0.13 : -1; return u < 0 ? 0 : Math.sin(u * Math.PI); };
const local = new Quaternion(), sizeOf = new Vector3(), angle = new Euler(), euler = ([x, y, z]: Vector3Tuple) => angle.set(x, y, z);

/** 帽子を待っている、紙の上の仲間たち。章に 1 つずつ。載られると起き上がり、離れると、また絵に戻る */
export async function troupe(make: Looks, cast: (root: Object3D, press: Press) => void, scene: Object3D, small: boolean, rest: () => Promise<void>) {
  const press = (): Press => ({ rise: { value: 0.001 }, from: { value: new Vector3() }, reach: { value: -1 } });
  const base = (chapter: number, place: string, wear: Press) => ({ chapter, place, press: wear, frame: new Group(), worn: -1, bare: 9, rise: 0.001, speed: 0 }), awake = (host: { worn: number; rise: number }) => (host.worn < 0 ? 0 : clamp((host.rise - 0.35) / 0.55, 0, 1.12));
  const by = (w: number, h: number) => (place: Place, unit: number) => Math.min(place.w / w, place.h / h) / unit, hosts: Host[] = [];
  const add = (host: Host, root: Object3D) => { host.frame.add(root); scene.add(host.frame); cast(host.frame, host.press); hosts.push(host); return host; };

  // 黄色い車：エンジンの震えと、ときどきの身じろぎ
  { const wear = press(), one = cab(make.dressed(wear)), me: Host = { ...base(0, 'cab', wear), fit: by(2.42, 1.24), seat: { on: one.body, at: one.seat.at, turn: [one.seat.lean, 0, 0], size: 1.02 },
    tick({ time, at, look, calm }) { const up = awake(me), t = at('cab') - SAY, go = t > 0.35 && t < 4.2, hum = calm ? 0 : up * (0.0045 + 0.004 * look('cab')) * Math.sin(time * 47), hop = me.worn >= 0 && me.worn < 0.6 ? Math.abs(Math.sin(me.worn * 10.5)) * 0.10 * (1 - me.worn / 0.6) : 0, back = t >= 0 && t < 0.42 ? Math.sin(clamp(t / 0.42) * Math.PI) : 0;
      one.all.rotation.set(0.13, t > 1.8 && t < 4.3 ? mix(-0.10, -0.66, ramp(3.1, 4.2, t)) : -0.66, 0); one.body.position.y = hum + hop + 0.02 * look('cab'); one.body.rotation.x = -0.10 * back + (go ? 0.02 * Math.sin(time * 11) : 0); one.body.rotation.z = calm ? 0 : up * 0.010 * Math.sin(time * 2.1); one.wheels.forEach(wheel => { wheel.rotation.x += go ? 0.42 : 0; }); one.look.show(up, blink(time, 1.1)); } };
    add(me, one.all); await rest(); }
  // 旅行かばん：ふたを、かたかた鳴らして、しゃべる
  { const wear = press(), one = trunk(make.dressed(wear)), me: Host = { ...base(1, 'case', wear), fit: by(1.98, 1.32), seat: { on: one.body, at: one.seat.at, turn: [one.seat.lean, 0, 0.05], size: 0.94 }, glue: { on: one.base, at: () => LABELS },
    tick({ time, at, look, calm }) { const up = awake(me), t = at('case'), chat = calm ? 0 : Math.max(0, Math.sin(time * 0.62 + 1)) ** 14 * Math.abs(Math.sin(time * 9)) * 0.055, wide = t < 0 ? 0 : 1.05 * ramp(0.15, 0.42, t) * (1 - ramp(5.6, 5.85, t)) + 0.05 * Math.sin(t * 20) * (t > 0.4 && t < 2 ? 1 : 0); one.open(up * (chat + 0.07 * look('case')) + wide); one.all.rotation.set(0.015, 0, calm ? 0 : up * 0.008 * Math.sin(time * 1.3)); one.look.show(up, blink(time, 2.6)); } };
    add(me, one.all); await rest(); }
  // 電球のついた広告箱：足踏みをして、作品が替わると、ぐっと踏んばる
  { const wear = press(), one = board(make.dressed(wear), small ? 0.7 : 1), me: Host = { ...base(2, 'hold', wear), fit: (place, unit) => { const s = clamp(place.w / unit / 3.25, 0.42, 1.0); one.fit(place.w / unit / s, place.h / unit / s); return s; }, seat: { on: one.body, at: one.seat.at, turn: [one.seat.lean, 0, 0], size: 0.98 }, glue: { on: one.body, at: () => one.corners },
    tick({ time, at, look, calm, rolled, way }) { const up = awake(me), t = at('dance'), hop = rolled < 0.7 ? Math.sin(clamp(rolled / 0.7) * Math.PI * 2) * Math.exp(-rolled * 3) * way : 0; me.seat.at = one.seat.at; one.head.rotation.z = calm ? 0 : up * 0.02 * Math.sin(time * 1.7) + hop * 0.03; one.run(calm ? 0 : time * (t >= 0 ? 2.2 : 1), 0.35 + up * (t >= 0 ? 1.2 : 0.85) + 0.3 * look('dance')); one.step(t >= 0 ? t * 2.4 : calm ? 0 : rolled < 0.8 ? rolled * 2.5 : 0); one.look.show(up, blink(time, 0.4)); } };
    add(me, one.all); await rest(); }
  // 絵はがきの棚：選んだ 1 枚のある面を前に向けて、それを抜き出す
  { const wear = press(), one = rack(make.dressed(wear)); let [turn, was, pulled] = [one.facing(0), 0, 0]; const TAU = Math.PI * 2, me: Host = { ...base(3, 'rack', wear), fit: by(1.22, 2.96), seat: { on: one.sign, at: [0, 0.275, 0], turn: [one.seat.lean, 0, 0], size: 0.86 },
    tick({ time, dt, at, look, calm, tale }) { const up = awake(me), t = at('spin'), goal = one.facing(tale) + 0.12, near = goal + Math.round((turn - goal) / TAU) * TAU; if (tale !== was) { one.pull(was, 0); was = tale; pulled = 0; } turn = calm ? near : mix(turn, near, 1 - Math.exp(-dt * 7)); const whirl = t >= 0 && t < 3 ? (1 - (1 - t / 3) ** 3) * TAU * 6 : 0, fling = t >= 0 ? Math.sin(clamp(t / 3) * Math.PI) ** 0.6 : 0, reel = t > 2.4 ? Math.sin((t - 2.4) * 5.2) * Math.exp(-(t - 2.4) * 0.75) : 0;
      pulled = mix(pulled, Math.abs(turn - near) < 0.5 ? 1 : 0, 1 - Math.exp(-dt * 8)); one.cards.forEach((_, i) => { if (i === was || fling > 0) one.pull(i, (i === was ? pulled : 0) * (1 - fling) + fling * 0.55); else if (t < 0 && i !== was) one.pull(i, 0); }); one.drum.rotation.y = turn + whirl + (calm ? 0 : 0.02 * Math.sin(time * 0.9)) + 0.25 * look('spin') * (t < 0 ? 1 : 0); one.sign.rotation.set(0, calm ? 0 : 0.10 * Math.sin(time * 0.7) + reel * 0.5, reel * 0.32); one.body.rotation.z = reel * 0.07; one.look.show(up, t > 2.4 ? 0.35 + 0.3 * Math.sin(t * 9) : blink(time, 3.0)); one.all.rotation.set(0.075, -0.05, 0); } };
    add(me, one.all); await rest(); }
  // 郵便箱：ふたが口。話しかけられると、ぱくぱくする
  { const wear = press(), one = post(make.dressed(wear)), me: Host = { ...base(4, 'post', wear), fit: by(1.02, 1.66), seat: { on: one.body, at: one.seat.at, turn: [one.seat.lean, 0, -0.03], size: 0.80 },
    tick({ time, at, look, calm, call }) { const up = awake(me), t = at('post'), hello = me.worn >= 0.15 && me.worn < 1.9 ? Math.abs(Math.sin(me.worn * 8.5)) * 0.62 : 0, talk = calm ? 0.25 : call ? Math.abs(Math.sin(time * 7.5)) * 0.66 : hello, gulp = t < 0 ? talk : t < 1.35 ? Math.abs(Math.sin(t * 9.3)) * 0.35 : t < 1.8 ? 1.0 : 0.24 + 0.14 * Math.sin(t * 9), full = t < 0 ? 0 : t < 1.35 ? ramp(0, 1.3, t) : 1 - ramp(1.35, 1.5, t);
      one.speak(up * Math.max(gulp, 0.35 * look('post'))); one.body.scale.set(1 + full * 0.10, 1 - full * 0.06, 1 + full * 0.08); one.body.rotation.x = t > 1.3 && t < 1.8 ? 0.10 * Math.sin((t - 1.3) / 0.5 * Math.PI) : 0; one.all.rotation.set(0.04, 0.30, calm ? 0 : up * 0.012 * Math.sin(time * 1.6)); one.look.show(up, blink(time, 3.6)); } };
    add(me, one.all); await rest(); }
  // 帽子の持ち主のうさぎ
  { const clay = await bones(rest); await rest(); const wear = press(), one = hare(make.dressed(wear), clay), act = bow(one), me: Host = { ...base(5, 'hare', wear), mute: true, mouth: one.camera, fit: by(1.05, 1.62), seat: { on: act.seat, at: [0, 0, 0], turn: [0, 0, 0], size: 0.56 },
    tick(beat) { one.all.rotation.set(0.03, Math.PI, 0); act.act(me, beat, awake(me)); }, drop: () => one.drop() };
    one.pose(STAND, 0); add(me, one.all); await rest(); }

  const none: Shift = { x: 0, y: 0, turn: 0, size: 1, rise: 1 };
  return {
    hosts,
    /** 物を、章の置き方 f の中の、部品の場所 place に置く。W・H は窓の px、unit は 1 あたりの px */
    set(host: Host, f: Frame, place: Place, W: number, H: number, unit: number, dt: number, calm: boolean, move: Shift = none) {
      const size = host.fit(place, unit) * f.z * move.size, middle = host.place === 'hold', [x, y] = spot(f, place.x + move.x * place.w, place.y + (middle ? 0 : place.h / 2) + move.y * place.h); host.frame.position.set((x - W / 2) / unit, (H / 2 - y) / unit, 0); host.frame.rotation.z = -(f.a + move.turn); host.frame.scale.setScalar(size);
      const on = host.worn >= 0, wish = on ? move.rise : 0.001; if (on) host.worn += dt; else host.bare += dt; if (calm) host.rise = wish; else { const step = Math.min(0.033, dt); host.speed += ((wish - host.rise) * (on ? 210 : 420) - host.speed * (on ? 13.5 : 38)) * step; host.rise = Math.max(0.001, host.rise + host.speed * step); }
      host.press.rise.value = host.rise; host.press.reach.value = calm ? (on ? 99 : -1) : on ? (host.worn > 0.7 ? 99 : 6.5 * size * (host.worn / 0.55) ** 1.4) * (move.rise > 0.5 ? 1 : 0) - (move.rise > 0.5 ? 0 : 1) : mix(3.2 * size, -0.2, clamp(host.bare / 0.20)); if (!on && host.bare > 0.22) host.press.reach.value = -1;
    },
    /** 帽子の載る所（世界の座標）。紙に平たくなっている間は、奥行きも、つぶれている */
    seatOf(host: Host, out: Seat) {
      const { on, at, turn, size } = host.seat; host.frame.updateWorldMatrix(true, true); on.localToWorld(out.at.set(...at)); out.at.z *= host.rise; on.getWorldQuaternion(out.turn); out.turn.multiply(local.setFromEuler(euler(turn))); on.getWorldScale(sizeOf); out.size = size * sizeOf.x; return out;
    },
    drop() { hosts.forEach(one => one.drop?.()); },
  };
}
export type Troupe = Awaited<ReturnType<typeof troupe>>;
