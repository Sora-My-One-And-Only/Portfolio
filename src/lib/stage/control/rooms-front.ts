import { Group, Vector3 } from 'three';
import { link } from '../../control/link';
import { dice, ramp } from '../maths';
import { hop } from '../reel';
import { between, STAND, type Stance } from './director';
import { chunks, fridge, sheets, stool } from './props';
import { ride, type Room, slam, span, stand, type Stock } from './room';

const FLOAT: Stance = { ...STAND, hip: [0, 0.86, 0], lean: -0.10, hands: [[-0.44, 0.80, -0.20], [0.44, 0.74, -0.16]], feet: [[-0.10, 0.15, 0.10], [0.13, 0.34, -0.10]], toes: [0.12, 0.2], heel: [0.75, 0.55], elbow: [0.1, 0.2], knee: [[0, 0.2, -1], [0, 0.3, -1]], wind: [0.05, 0.30, 0.05], droop: 0.42, nod: 0.04 };

/** 表紙：赤い光の前に浮いている、局長。まわりを、石のかけらと書類が、ゆっくり流れる。彩蛋は、壁のゆるんだ石 */
export function lobby({ me: [me], looks, edge }: Stock): Room {
  const group = new Group(), hub = [4.25, -0.62, -1.4] as const, bits = chunks(looks, 38, (i, r) => { const a = i * 2.39996, rad = 1.25 + 2.3 * Math.sqrt(r(1)), z = -4.6 * r(2) + 0.7; return { at: [hub[0] + Math.cos(a) * rad, 0.9 + Math.sin(a) * rad * 0.80, z], size: 0.07 + 0.30 * r(3) ** 2.4 }; }), leaves = sheets(edge, 15, [[1.3, -2.6, -8.5], [7.3, 3.9, -0.3]]); group.add(bits.one, leaves.one); let slammed = false;
  return {
    group, egg: 'loose', spot: new Vector3(-0.4, -1.95, 0.62), r: 0.62, mouth: new Vector3(4.25, 3.15, -1.4),
    tick({ time, wall, at, look, calm, thud }) {
      ride(group, wall, null); const t = at('loose'), go = t >= 0, bob = calm ? 0 : Math.sin(time * 0.8) * 0.07; bits.tick(time, go ? 0.25 * span(t, 0.9, 4.6) : 0); leaves.tick(time);
      // ゆるんだ石：指すと、かたかた鳴る。押すと、壁から抜けて、うさぎの手の所まで飛んでくる
      const b = wall.names.get('brick')?.[0], out = go ? slam(t, 0.30, 0.80) * (1 - slam(t, 4.55, 5.0)) : 0, fly = go ? ramp(0.75, 1.55, t) * (1 - slam(t, 4.10, 4.72)) : 0, shake = go ? hop(t, 0, 0.35) : look('loose') * 0.6;
      if (b !== undefined && wall.up) { wall.push[b] = out * 2.1 + shake * 0.10 * Math.abs(Math.sin(time * 34)); wall.float(b, fly * 2.75, fly * 2.15 + fly * bob); }
      if (go && t > 5.0 && !slammed) { slammed = true; thud(-0.4, -1.95, 0.6, 7); } if (!go) slammed = false;
      // 建物が怒る：抜けた穴のまわりから、石が次々に突き出る
      if (go && !calm) for (let i = 0; i < wall.slabs.length; i++) { const s = wall.slabs[i]; if (s.of !== null) continue; const d = Math.hypot((s.x0 + s.x1) / 2 + 0.4, (s.y0 + s.y1) / 2 + 1.95); if (d < 6.5) wall.push[i] += (0.35 + 0.5 * dice(i, 3)) * (dice(i, 4) > 0.3 ? 1 : -0.6) * (slam(t, 2.5 + d * 0.10, 2.75 + d * 0.10) - slam(t, 5.0 + d * 0.03, 5.25 + d * 0.03)); }
      stand(me, group, [hub[0], hub[1] + bob, hub[2]], Math.PI + 0.10 + 0.05 * Math.sin(time * 0.33), 1.50); const p: Stance = { ...FLOAT, hands: [[-0.44, 0.80 + 0.03 * Math.sin(time * 0.9), -0.20], [0.44, 0.74 + 0.03 * Math.sin(time * 0.8 + 1), -0.16]], look: 0.08 * Math.sin(time * 0.4), tip: 0.04 * Math.sin(time * 0.5) };
      if (!go) { me.pose(p, time); return; } const scared = span(t, 2.75, 4.5), ask = span(t, 0.05, 4.7, 0.35); me.pose(between(between(p, { ...p, hands: [[-0.40, 0.72, -0.22], [0.44, 1.06, -0.24]], look: 0.55, tip: 0.10, elbow: [0.1, 0.5] }, ask), { ...p, hands: [[-0.34, 1.02, -0.30], [0.40, 1.00, -0.30]], look: 0.5 * Math.sin((t - 2.75) * 5), nod: -0.18, droop: 0.86, elbow: [0.6, 0.6] }, scared), time);
    },
  };
}

const SIT: Stance = { ...STAND, hip: [0, 0.635, 0.02], lean: 0.20, hands: [[-0.15, 0.625, -0.31], [0.15, 0.625, -0.31]], feet: [[-0.15, 0.06, -0.36], [0.15, 0.06, -0.31]], toes: [0.25, 0.3], elbow: [0.35, 0.35], knee: [[-0.1, 1, -0.6], [0.1, 1, -0.6]], nod: -0.03, droop: 0.62, wind: [0, 0, 0.05] };
/** プロフィール：冷蔵庫を見張る係。だれかが見ていないと、冷蔵庫が動く。彩蛋は、その冷蔵庫 */
export function watch({ me: [, me], looks }: Stock): Room {
  const group = new Group(), box = fridge(looks), seat = stool(looks), home = [7.12, -2.2, -2.35] as const; box.scale.setScalar(1.36); seat.position.set(4.42, -2.2, -1.75); seat.scale.setScalar(1.34); group.add(box, seat); let heard = 0;
  return {
    group, egg: 'fridge', spot: new Vector3(6.95, -1.15, -1.9), r: 0.95, mouth: new Vector3(4.65, 0.95, -1.75),
    tick({ time, wall, at, look, calm, thud }) {
      ride(group, wall, 'cave', -3.55); const t = at('fridge'), go = t >= 0;
      // 見ていない間に、2 回、音を立てて近づく。もう一度目をそらすと、もとの所に戻っている
      const near = go ? 0.45 * slam(t, 0.95, 1.10) + 0.55 * slam(t, 1.85, 2.02) - slam(t, 5.35, 5.50) : 0, hum = !calm && look('fridge') > 0 && !go ? Math.sin(time * 46) * 0.006 * look('fridge') : 0; box.position.set(home[0] - near * 1.12 + hum, home[1], home[2] + near * 0.62); box.rotation.set(0, -0.78 + near * 0.16, 0);
      const now = !go ? 0 : t > 5.5 ? 3 : t > 2.02 ? 2 : t > 1.10 ? 1 : 0; if (now !== heard) { heard = now; if (now) thud(box.position.x - 0.2, -2.15, box.position.z + 0.6, 3); }
      stand(me, group, [4.42, -2.2, -1.75], -1.90, 1.34); const p: Stance = { ...SIT, lean: 0.20 + 0.012 * Math.sin(time * 0.7), nod: -0.03 + 0.02 * Math.sin(time * 0.45) }; if (!go) { me.pose(p, time); return; }
      const away = span(t, 0.10, 2.42, 0.22), jolt = hop(t, 2.45, 2.95), peer = span(t, 3.0, 5.0, 0.4), shrug = span(t, 5.05, 6.4, 0.25);
      me.pose(between(between(between(p, { ...p, look: 1.15, lean: 0.06, tip: 0.10, nod: 0.02, droop: 0.7 }, away), { ...p, lean: -0.10, hands: [[-0.28, 0.98, -0.26], [0.28, 0.98, -0.26]], elbow: [0.7, 0.7], droop: 0.15, nod: -0.12 }, jolt), { ...p, lean: 0.46, nod: -0.22, look: 0.05, tip: -0.16 * Math.sin((t - 3) * 2.6), droop: 0.5 }, peer * (1 - jolt)), time); if (shrug > 0) me.pose(between(p, { ...p, look: 1.05, lean: 0.10, hands: [[-0.36, 0.86, -0.24], [0.36, 0.86, -0.24]], elbow: [0.2, 0.2], tip: 0.18 }, shrug), time);
    },
  };
}

/** 石が、絵を映したまま引っこんで、次の絵になって戻る波。返すのは、引っこむ深さ（m）と、もう次の絵か */
const wave = (t: number, late: number): [number, boolean] => { const a = t - late; if (a <= 0) return [0, false]; if (a < 0.24) return [-1.9 * slam(a, 0, 0.24), false]; return [-1.9 * (1 - slam(a, 0.27, 0.50)), true]; };
/** 波が、端から端まで済むまで（秒）。world-control-sections.css の ct-back の遅れと、そろえる */
export const WAVE = 1.0;
const REACH: Stance = { ...STAND, hands: [[-0.26, 0.66, -0.10], [0.40, 0.72, -0.24]], look: 0.45, nod: 0.24, tip: 0.05, lean: 0.06, droop: 0.60, wind: [0.04, 0, 0.12] };
/** 作品：うさぎが手をかざすと、絵を映した石が動いて、次の絵になる。彩蛋は、ゴムのあひる */
export function niche(stock: Stock & { duck: Group }): Room {
  const { me: [me], pictures, duck } = stock, group = new Group(), home = new Vector3(1.40, 1.98, 1.02), high = new Vector3(); group.add(duck); let [shown, clock, way] = [-1, 9, 1], rect = { x0: -8.2, y0: -3.455, x1: 1, y1: 1.72 }; const ratio = (one: { image: { width: number; height: number } } | null) => (one ? one.image.width / one.image.height : 16 / 9);
  return {
    group, egg: 'duck', spot: new Vector3(1.40, 2.16, 1.0), r: 0.36, mouth: new Vector3(0.35, 4.05, 0.8),
    place(rects) { rect = rects.pic; },
    tick({ time, dt, wall, at, calm, look }) {
      ride(group, wall, 'ledge', 1.5); const { picA, picB, picAt, picIs } = wall.own, next = link.work; clock += dt; const fresh = pictures(next);
      if (shown < 0) { if (fresh) { picA.value = picB.value = fresh; picIs.value.set(ratio(fresh as never), ratio(fresh as never)); shown = next; } } else if (next !== shown && fresh) { picA.value = picB.value; picB.value = fresh; picIs.value.set(picIs.value.y, ratio(fresh as never)); shown = next; clock = calm || !wall.up ? 9 : 0; way = link.way || 1; }
      if (shown >= 0) picAt.value.set(rect.x0, rect.y0, rect.x1, rect.y1);
      const pics = wall.names.get('pic') ?? []; for (const i of pics) { const s = wall.slabs[i], far = (way > 0 ? s.col : 12 - s.col) / 12, [z, done] = clock > 2 ? [0, true] : wave(clock, far * 0.36 + (6 - s.row) * 0.015 + dice(i, 2) * 0.05); wall.push[i] = z; wall.swap[i] = done ? 1 : 0; }
      const t = at('duck'), go = t >= 0; stand(me, group, [0.36, 1.98, 0.78], 2.52, 0.98); const c = clock, pull = c < 2 ? hop(c, 0, 0.62) : 0, press = c < 2 ? hop(c, 0.50, 1.15) : 0, p: Stance = { ...REACH, hands: [[-0.26, 0.66 + 0.01 * Math.sin(time), -0.10], [0.40 + 0.16 * press, 0.72 + 0.36 * pull - 0.04 * press, -0.24 - 0.10 * press]], lean: 0.06 + 0.10 * press - 0.05 * pull, droop: 0.60 - 0.2 * pull };
      const [seenAt, over] = [span(t, 0.55, 2.05, 0.10), span(t, 2.25, 4.60, 0.08)]; me.pose(go ? between(between(p, { ...p, look: 1.15, nod: 0.02, tip: 0.05, hands: [[-0.28, 0.66, -0.08], [0.32, 0.70, -0.14]] }, span(t, 0.75, 2.35, 0.3)), { ...p, look: 0.10, nod: -0.34, tip: 0.10 * Math.sin((t - 2.6) * 2.2), hands: [[-0.30, 1.00, -0.24], [0.30, 0.98, -0.26]], elbow: [0.5, 0.5], droop: 0.66 }, span(t, 2.75, 4.7, 0.3)) : p, time);
      // 押すと、鳴いて消える。壁の反対の端に現れ、うさぎがそちらを見ている間に、頭の上へ
      const here = !go ? 1 : t < 0.32 ? 1 : ramp(4.80, 4.88, t), squeak = go ? hop(t, 0, 0.16) - 0.6 * hop(t, 0.14, 0.30) : look('duck') * 0.35 * Math.max(0, Math.sin(time * 9)); let k = here;
      if (seenAt > 0) { duck.position.set(rect.x0 + 0.62, rect.y1 + 0.38, 0.32); duck.rotation.set(0, 0.5, 0); k = seenAt; } else if (over > 0) { me.head.updateWorldMatrix(true, false); high.set(0, 0.222, -0.01).applyMatrix4(me.head.matrixWorld); group.worldToLocal(high); duck.position.copy(high); duck.rotation.set(0, 0.1, me.head.rotation.z); k = over * 0.86; } else { duck.position.copy(home); duck.rotation.set(0, -0.35, 0); } duck.visible = k > 0.02; duck.scale.set(1.2 * k * (1 + squeak * 0.25), 1.2 * k * (1 - squeak * 0.38), 1.2 * k * (1 + squeak * 0.25));
    },
  };
}
