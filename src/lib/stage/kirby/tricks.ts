import { CircleGeometry, Euler, Group, Matrix4, Mesh, type Texture, TextureLoader, Vector3 } from 'three';
import type { KirbyWord } from '../../../content/world-words/kirby';
import type { Egg } from '../../kirby/link';
import { clamp, mix, ramp } from '../maths';
import { lathe } from '../parts';
import type { Turn } from '../plays';
import { crest } from './hop';
import { piece } from './kit';
import { badge, type Looks } from './looks';
import type { Mood } from './mochi';
import type { Pose, Pups } from './pup';
import { STEP } from './hours';
import { AT } from './stations';
import type { Stop } from './street';
import { put } from './thing';

/** 彩蛋ごとの、長さ・ひとこと・動きを減らす設定のときに見せる形・ある置き場 */
export const PLAYS: Record<Egg, Turn<KirbyWord>> = {
  drive: { long: 8.0, lines: [['back', 4.9, 7.6], ['ride', 0.1, 1.3]], still: [5.1, 3.4], chapter: AT.car }, drop: { long: 5.8, lines: [['drink', 1.3, 4.3]], still: [2.6, 3.6], chapter: AT.shop }, tube: { long: 5.8, lines: [['glass', 1.0, 2.9]], still: [1.6, 3.0], chapter: AT.screen }, gacha: { long: 5.2, lines: [['badge', 2.2, 4.8]], still: [3.2, 3.6], chapter: AT.arcade },
  nap: { long: 6.4, lines: [['busy', 0.7, 2.4], ['out', 3.5, 5.6]], still: [1.0, 3.0], chapter: AT.rack }, ring: { long: 6.6, lines: [['hello', 1.3, 4.0]], still: [2.0, 3.6], chapter: AT.booth }, float: { long: 5.4, lines: [['deep', 0.2, 1.7], ['leak', 2.5, 4.2]], still: [1.5, 2.8], chapter: AT.lamp },
};
/** 彩蛋ごとの、押す所（置き場と、物に付けた名前） */
export const SPOTS: Record<Egg, string> = { drive: 'hood', drop: 'drop', tube: 'tube', gacha: 'gacha', nap: 'nap', ring: 'ring', float: 'float' };
const step = (k: number, a: number, b: number) => clamp((k - a) / (b - a)), arc = (t: number) => 4 * t * (1 - t), over = (t: number) => { const x = clamp(t) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; };
/** ぴょんぴょんと跳ねて去る：k 秒たったときの、進んだ距離・高さ・つぶれ */
const bounce = (k: number) => { const n = Math.max(0, k / 0.40), i = Math.floor(n), f = n - i, air = clamp((f - 0.24) / 0.76); return { along: (i + air) * 0.66, high: arc(air) * 0.36, flat: f < 0.24 ? Math.sin((f / 0.24) * Math.PI) * 0.30 : -0.14 * arc(air) }; };
/** 目をさましてから、伸びをして、まばたきするまで（k は、起きてからの秒） */
const wake = (k: number) => ({ shut: k < 0 ? 1 : k < 0.5 ? 1 - k * 1.4 : k > 0.95 && k < 1.1 ? 1 : 0, flat: k < 0 ? 0.05 * Math.sin(k * 3) : -0.26 * ramp(0, 0.35, k) * ramp(0.95, 0.6, k) });
/** 起こされて、大きな街灯の下に集まった、小さなもちの座る所（街灯から見た x・z・向き） */
const SEATS: [number, number, number][] = [[-0.60, 0.42, 0.25], [0.56, 0.50, -0.2], [-1.10, 0.30, 0.4], [1.06, 0.34, -0.4], [-0.08, 0.72, 0]];
const LOGOS = import.meta.glob('../../../assets/emblems/small/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

/** 1 コマの様子。mood は、書きかえてよい */
export interface Scene { stops: (Stop | null)[]; mood: Mood; time: number; dt: number; at(egg: Egg): number; look(egg: Egg): number; /** 街灯が、画面に入っている */ dusk: boolean }
/** 通りに隠した彩蛋の動き。どれも、押されてからの秒数だけで決まる */
export function tricks(kit: Looks, small: Pups, env: Texture) {
  const [DRIVE, DROP, TUBE, NAP, RING] = [0, 1, 2, 3, 4], woken = new Set<number>(), told = new Map<Egg, Vector3>(), lift = new Matrix4(), spin = new Matrix4(), tilt = new Euler(), v = new Vector3(); let wasX = 0, puffed = 0; /** 灯りが、街灯の先から離れている分（m） */ const drift = { x: 0, y: 0 };
  const say = (egg: Egg, x: number, y: number, z: number) => { let one = told.get(egg); if (!one) told.set(egg, one = new Vector3()); one.set(x, y, z); };
  // カプセルと、中のバッジ
  const pod = new Group(), halves = [1, -1].map(up => { const one = new Group(); put(one, [piece(lathe([[0, 0.15 * up], [0.058, 0.138 * up], [0.106, 0.106 * up], [0.138, 0.058 * up], [0.150, 0]], 28), up > 0 ? '#f2b01e' : '#f6eeda', {}, 0.75)], kit.kit); pod.add(one); return one; }), medal = new Group(), front = badge(env);
  put(medal, [piece(lathe([[0, -0.016], [0.205, -0.016], [0.216, 0], [0.205, 0.018], [0.190, 0.018], [0.186, 0.010], [0, 0.010]], 48), '#ffa62b', { turn: [Math.PI / 2, 0, 0] }, 0.62, 0.45)], kit.kit); const face = new Mesh(new CircleGeometry(0.187, 48), front.look); face.position.z = 0.0125; medal.add(face); const caps = new Group(); caps.add(pod, medal); caps.visible = false;
  const names = Object.keys(LOGOS).filter(name => !/\/(sora|kirby)\.webp$/.test(name)), loader = new TextureLoader(); let turn = Math.floor(Math.random() * names.length), ready: Texture | null = null, busy = false;
  /** 次に出てくるバッジの絵を、先に読みこんでおく */
  const stock = () => { if (ready || busy || !names.length) return; busy = true; loader.load(LOGOS[names[turn++ % names.length]], map => { ready = map; busy = false; }, undefined, () => { busy = false; }); };
  /** 小さなもちを、a から b へ、跳ねさせて動かす */
  const leap = (t: number, a: [number, number, number], b: [number, number, number], high: number): [number, number, number] => [mix(a[0], b[0], t), mix(a[1], b[1], t) + arc(t) * high, mix(a[2], b[2], t)];
  /** 起きたもちが、右（way = 1）か左へ、跳ねて去る */
  const off = (k: number, x: number, z: number, way: number, slow = 0): Pose => { const hop = bounce(k); return { x: x + way * hop.along, y: hop.high, z, turn: way * 1.15 * ramp(0, 0.2, k), flat: hop.flat, shut: slow }; };
  const crown = (stop: Stop): [number, number] => [stop.thing.all.position.x, crest(stop)];

  /** 車で、ひとっ走り。左へ出て、右から帰ってくると、頭に 1 匹乗っている */
  function drive(k: number, { stops, mood, dt }: Scene) {
    const stop = stops[AT.car]; if (!stop) return; const car = stop.thing.all, base = stop.turn, side = -Math.PI / 2;
    if (k < 0) { if (car.position.x || car.position.y) { car.position.set(0, 0, 0); car.rotation.y = base; car.updateMatrixWorld(true); } small.line[DRIVE].set(null); return; }
    const x = k < 2.6 ? -13 * step(k, 0.75, 2.45) ** 2 : 12 * (1 - step(k, 2.9, 4.8)) ** 2, runs = k > 0.75 && k < 4.6; car.position.set(x, runs ? 0.05 * Math.abs(Math.sin(k * 11)) : k < 0.75 ? 0.012 * Math.abs(Math.sin(k * 40)) : 0, 0); car.rotation.y = k < 2.6 ? mix(base, side, ramp(0.55, 1.10, k)) : mix(side, base, over(step(k, 4.15, 4.85))); car.updateMatrixWorld(true);
    if (dt > 0 && Math.abs(x - wasX) < 3) mood.rush.set((x - wasX) / Math.max(dt, 0.008), 0, 0).clampLength(0, 14); wasX = x; mood.shut = Math.max(mood.shut, k < 0.75 ? 0.6 * ramp(0.1, 0.4, k) : 0); const top = crest(stop) - 0.05; say('drive', x, top + 0.24, 0);
    if (k < 2.9) { small.line[DRIVE].set(null); return; } woken.add(DRIVE); const at = v.set(0, top, -0.18).applyMatrix4(car.matrixWorld);
    if (k < 5.9) { const awake = wake(k - 4.4); small.line[DRIVE].set({ x: at.x, y: at.y, z: at.z, turn: runs ? -1.2 : car.rotation.y * 0.4, flat: runs ? 0.10 * Math.sin(k * 22) : awake.flat, shut: awake.shut }); say('drive', at.x, at.y + small.tall + 0.06, 0); return; }
    const t = step(k, 5.9, 6.45), [px, py, pz] = leap(t, [at.x, at.y, at.z], [1.55, 0, 0.92], 0.34); small.line[DRIVE].set(t < 1 ? { x: px, y: py, z: pz, turn: 0.9 * t, flat: -0.18 * arc(t) } : off(k - 6.45, 1.55, 0.92, 1));
  }
  /** 自動販売機から出てきたのは、眠っていた 1 匹 */
  function drop(k: number, { stops }: Scene) {
    const stop = stops[AT.shop]; if (!stop) return; const x = AT.shop * STEP - 0.10, shop = stop.thing; shop.poke!('flap', k < 0 ? 0 : ramp(0.30, 0.46, k) * ramp(1.05, 0.85, k)); if (k < 0.42) { small.line[DROP].set(null); if (k >= 0) say('drop', x, 1.2, 0.8); return; }
    woken.add(DROP); const t = step(k, 0.42, 1.0), [px, py, pz] = leap(t, [x, 0.24, 0.40], [x + 0.26, 0, 0.92], 0.10), awake = wake(k - 2.1), land = k > 1 ? 0.34 * Math.exp(-(k - 1) * 6) * Math.cos((k - 1) * 17) : 0; say('drop', px, small.tall + 0.14, pz);
    small.line[DROP].set(k < 3.6 ? { x: px, y: py, z: pz, roll: (1 - t) * -Math.PI * 1.5, size: 0.72 + 0.28 * t, flat: land + awake.flat, shut: awake.shut, turn: 0.3 } : off(k - 3.6, x + 0.26, 0.92, 1));
  }
  /** テレビの中に、1 匹。ガラスを叩いて、出てくる。戻り値は、絵の暗さ */
  function tube(k: number, { stops }: Scene) {
    const stop = stops[AT.screen]; if (!stop) return 0; const x = AT.screen * STEP, z = stop.face.z; stop.thing.poke!('horns', k < 0 ? 0 : ramp(0, 0.1, k) * ramp(1.0, 0.7, k)); if (k < 0.45) { small.line[TUBE].set(null); say('tube', x, 1.3, z); return ramp(0.1, 0.5, k); }
    woken.add(TUBE); const show = over(step(k, 0.45, 0.85)), knock = k > 1.0 && k < 2.5 ? Math.max(0, Math.sin((k - 1.0) * 12.5)) ** 3 : 0, t = step(k, 2.6, 3.2), low = stop.face.y - stop.face.h / 2 + 0.04; say('tube', x, low + 0.62, z);
    if (k < 2.6) small.line[TUBE].set({ x, y: low, z: z + 0.03, size: Math.max(0.05, 1.15 * show * (1 + 0.10 * knock)), thin: 0.14, flat: 0.10 * knock, shut: knock > 0.5 ? 0.9 : 0 });
    else if (t < 1) { const [px, py, pz] = leap(t, [x, low, z + 0.05], [x + 0.35, 0, 0.94], 0.42); small.line[TUBE].set({ x: px, y: py, z: pz, thin: mix(0.14, 1, ramp(0, 0.35, t)), size: mix(1.15, 1, t), flat: -0.22 * arc(t) }); } else small.line[TUBE].set(off(k - 3.2, x + 0.35, 0.94, 1)); return ramp(0.1, 0.5, k) * ramp(3.3, 2.8, k);
  }
  /** カプセルが転がり出て、割れると、よその世界のバッジ */
  function gacha(k: number, { stops, look }: Scene) {
    const stop = stops[AT.arcade]; if (!stop) return; if (k >= 0 || look('gacha') > 0) stock(); stop.thing.poke!('crank', k < 0 ? 0 : ramp(0, 1.0, k)); say('gacha', ...crown(stop), 0); const [cx, cy] = crown(stop); say('gacha', cx, cy + 0.22, 0); caps.visible = k > 1.05; if (!caps.visible) return;
    if (ready && front.own.face.value !== ready && k < 1.3) { front.own.face.value?.dispose(); front.own.face.value = ready; ready = null; }
    const x = AT.arcade * STEP - 1.44, t = step(k, 1.05, 1.75), up = over(step(k, 1.75, 2.2)), gap = ramp(2.1, 2.5, k), end = ramp(5.1, 4.7, k), [px, py, pz] = leap(t, [x, 0.20, 0.50], [x + 0.06, 0.34, 0.98], 0.12); caps.position.set(px, py + up * 0.50, pz);
    pod.rotation.set((1 - t) * 7, 0, 0); pod.scale.setScalar(0.55 + 0.45 * t); halves[0].position.y = gap * 0.26; halves[1].position.y = -gap * 0.24; halves[0].rotation.z = gap * 0.7; halves.forEach(one => { one.scale.setScalar(Math.max(0.001, end)); }); medal.scale.setScalar(Math.max(0.001, 1.25 * over(step(k, 2.05, 2.5)) * end)); medal.rotation.y = 7 * (1 - ramp(2.05, 3.1, k)) + 0.22 * Math.sin(k * 2.2);
  }
  /** 番号のない扉の中には、先客。いったん閉めて、あきらめて出てくる */
  function nap(k: number, { stops }: Scene) {
    const stop = stops[AT.rack]; if (!stop) return; const [ox, oy] = stop.thing.spots!.nap.at, x = AT.rack * STEP + ox; stop.thing.poke!('nap', k < 0 ? 0 : Math.max(ramp(0.15, 0.40, k) * ramp(2.15, 1.98, k), ramp(2.75, 2.85, k) * ramp(4.8, 4.4, k))); say('nap', x + 0.1, 0.70, 0.8); if (k < 0.25) { small.line[NAP].set(null); return; }
    woken.add(NAP); const inside = k < 2.8, t = step(k, 2.8, 3.35), awake = wake(k - 4.0);
    if (inside) { small.line[NAP].set(k < 2.1 ? { x: x + 0.03, y: oy - 0.052, z: 0.318, size: 0.62, flat: 0.52, thin: 0.05, shut: k < 0.55 || (k > 1.2 && k < 1.35) ? 1 : 0.25 } : null); return; }
    const [px, py, pz] = leap(t, [x + 0.03, oy - 0.05, 0.36], [x + 0.10, 0, 0.92], 0.22); say('nap', px + 0.1, small.tall + 0.16, pz); small.line[NAP].set(k < 5.0 ? { x: px, y: py, z: pz, size: mix(0.62, 1, t), flat: mix(0.50, 0, over(t)) + awake.flat, shut: awake.shut, turn: 0.2 } : off(k - 5.0, x + 0.10, 0.92, -1, 0.35));
  }
  /** 受話器を取ると、お釣りの口から、迎えを待っていた 1 匹 */
  function ring(k: number, { stops }: Scene) {
    const stop = stops[AT.booth]; if (!stop) return; const [cx, cy] = crown(stop); if (k >= 0) stop.thing.poke!('ring', k < 1.15 ? 1 : 0); stop.thing.poke!('lift', k < 0 ? 0 : ramp(1.15, 1.45, k) * ramp(4.3, 4.0, k)); say('ring', cx, cy + 0.22, 0); if (k < 2.4) { small.line[RING].set(null); return; }
    woken.add(RING); const a = v.set(0.20, 1.02, -0.12).applyMatrix4(stop.thing.all.matrixWorld).toArray() as [number, number, number], b: [number, number, number] = [cx + 0.10, 0.10, 0.30], c: [number, number, number] = [cx + 0.34, 0, 0.94], t = step(k, 2.4, 2.95), u = step(k, 3.15, 3.65), [px, py, pz] = t < 1 ? leap(t, a, b, 0.05) : leap(u, b, c, 0.24), awake = wake(k - 3.75);
    small.line[RING].set(k < 4.9 ? { x: px, y: py, z: pz, size: 0.35 + 0.65 * t, roll: (1 - t) * 5, flat: (t >= 1 && u <= 0 ? 0.3 * Math.exp(-(k - 2.95) * 9) : 0) + awake.flat, shut: awake.shut, turn: 0.1 } : off(k - 4.9, c[0], c[2], 1));
  }
  /** 灯りごと、息を吸いこんで浮かび、空気がもれて、ひと回りして戻る */
  function float(k: number, { stops, mood }: Scene) {
    const stop = stops[AT.lamp]; if (!stop) return; const calm = k < 0, s = step(k, 2.4, 4.5), a = s * Math.PI * 3, free = arc(s), x = calm ? 0 : 0.05 * Math.sin(k * 2.4) * ramp(0.9, 1.6, k) * (1 - s) + 0.62 * Math.sin(a) * Math.sqrt(free) * (1 - s * 0.4), y = calm ? 0 : 0.42 * ramp(0.8, 2.0, k) * (1 - s * s) + 0.20 * Math.sin(a * 2) * free, [cx, cy] = crown(stop); puffed = calm ? 0 : 0.11 * ramp(0, 0.95, k) * ramp(4.3, 2.5, k); say('float', cx, cy + 0.34, 0);
    stop.thing.poke!('x', x); stop.thing.poke!('y', y); drift.x = x; drift.y = y; if (calm || mood.thing !== stop.shape) return; const land = k > 4.5 ? 0.05 * Math.exp(-(k - 4.5) * 6) * Math.cos((k - 4.5) * 18) : 0;
    lift.makeTranslation(x, y + 2.42, 0).multiply(spin.makeRotationFromEuler(tilt.set(0, 0, -0.55 * Math.cos(a) * Math.sqrt(free)))).multiply(spin.makeTranslation(0, -2.42, 0)); mood.on = lift.premultiply(stop.thing.all.matrixWorld); mood.swell += puffed - land; mood.shut = Math.max(mood.shut, 0.7 * ramp(0, 0.3, k) * ramp(1.1, 0.9, k)); if (s > 0 && s < 1) { mood.wave[0] += 0.02 * free; mood.open = 0; }
  }
  return {
    caps, drift,
    /** 大きなもちの様子（mood）が決まったあと、皮を当てる前に呼ぶ。戻り値は、テレビの絵の暗さ */
    tick(scene: Scene) {
      const { at, stops, time, dusk } = scene, on = { drive: at('drive'), drop: at('drop'), tube: at('tube'), nap: at('nap'), ring: at('ring') }; drive(on.drive, scene); drop(on.drop, scene); const dim = tube(on.tube, scene); gacha(at('gacha'), scene); nap(on.nap, scene); ring(on.ring, scene); float(at('float'), scene);
      // 起こされたもちは、日が暮れると、街灯の下に集まっている
      if (dusk && stops[AT.lamp]) woken.forEach(i => { const [x, z, turn] = SEATS[i], beat = time * 1.4 + i * 1.9, blink = Math.sin(time * 0.9 + i * 2.6) > 0.965 ? 1 : 0.12; small.line[i].set({ x: AT.lamp * STEP + x, y: 0, z, turn, flat: 0.035 * Math.sin(beat), shut: blink, size: 1 + 0.06 * Math.sin(i * 4) }); }); return dim;
    },
    /** ひとことの出る所（通りの中） */ mouth: (egg: Egg) => told.get(egg) ?? v.set(0, 0, 0),
    /** 用意するときに、ぜんぶを 1 度見せる */ show(yes: boolean) { caps.visible = yes; small.line.forEach((one, i) => one.set(yes ? { x: (i - 2) * 0.5, y: 0, z: 1 } : null)); },
    drop() { front.own.face.value?.dispose(); ready?.dispose(); front.look.dispose(); face.geometry.dispose(); caps.traverse(one => { if (one instanceof Mesh) one.geometry.dispose(); }); },
  };
}
