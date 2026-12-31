import { Color, Group } from 'three';
import { piece } from '../kirby/kit';
import { clamp, dice, mix, ramp } from '../maths';
import { lathe, leaf, loft } from '../parts';
import { path, place, score, stride } from './acts';
import type { Cast } from './cast';
import { pose, SAT } from './hare';
import { chapterAt, stand } from './land';
import { BARE, LIT, type Looks } from './looks';
import { bloom, crate, flame, lantern, shelf, stone } from './props';
import type { Beat, Lamp, Scene } from './set';
import { log, pole, rope } from './wood';

const S = chapterAt(0), /** 揺れる木（plan.ts の、表紙の右の木）の場所 */ TREE = [6.3, 3.6] as const;
/** テント：三角屋根の布。よその色の帯を縫い合わせてあり、前は、左右にめくって留めてある */
function tent(shop: ReturnType<typeof shelf>, look: Looks) {
  const all = new Group(), [H, W, D] = [2.05, 1.32, 2.5], slope = (side: number, z0: number, z1: number, hex: string) => piece(leaf((u, v) => { const z = z0 + (z1 - z0) * u, k = (z / D + 0.5) * Math.PI, sag = 0.075 * Math.sin(v * Math.PI) * (0.65 + 0.35 * Math.sin(k)); return [side * (W * v - sag * 0.8 + 0.02), H * (1 - v) + 0.05 - sag, z]; }, 3, 12, 0.022), hex, {}, 0.1, 4);
  const many = 7, bands = [1, -1].flatMap(side => Array.from({ length: many }, (_, i) => slope(side, (i / many - 0.5) * D, ((i + 1) / many - 0.5) * D + 0.004, i % 2 ? '#fbf0d6' : '#59a79a')));
  // 前のたれ布：左右へ、カーテンのようにめくる
  const flap = (side: number) => piece(leaf((u, v) => { const y = H * (1 - v), edge = W * v, open = mix(0.03, 0.72, Math.sin(Math.min(1, v * 1.25) * Math.PI * 0.5)), x = mix(edge * open, edge, u); return [side * x, y + 0.05, D / 2 + 0.015 + 0.10 * Math.sin(u * 3.1) * v + 0.045 * Math.sin(u * 17) * v]; }, 12, 12, 0.02), '#fbf0d6', {}, 0.1, 4);
  const back = piece(leaf((u, v) => [(u - 0.5) * 2 * W * v, H * (1 - v) + 0.05, -D / 2 + 0.01], 10, 8, 0.02), '#e9d9b4', {}, 0.1, 4);
  shop.put(all, [...bands, flap(1), flap(-1), back, piece(leaf((u, v) => [(u - 0.5) * 2.3, 0.03 + 0.01 * Math.sin(u * 9), (v - 0.5) * 2.4], 6, 6, 0.03), '#d9b98a', {}, 0.1, 6)], look.thin);
  const cross = (z: number) => [1, -1].map(side => pole(0.040, 2.72, '#b98654', [side * (W + 0.07), -0.10, z], { turn: [0, 0, side * 0.555] }));
  shop.put(all, [...cross(D / 2 + 0.06), ...cross(-D / 2 - 0.06), pole(0.036, D + 0.5, '#b98654', [0, H + 0.11, D / 2 + 0.25], { turn: [-Math.PI / 2, 0, 0] }), ...([[1, 1], [-1, 1], [1, -1], [-1, -1]] as const).flatMap(([x, z]) => [rope([[x * 0.05, H + 0.06, z * D * 0.52], [x * 1.1, 1.0, z * (D / 2 + 0.42)], [x * 1.75, 0.03, z * (D / 2 + 0.70)]], 0.012, '#efe2c4', 14), pole(0.030, 0.24, '#8c6038', [x * 1.76, -0.08, z * (D / 2 + 0.72)], { turn: [z * 0.3, 0, -x * 0.3] })]),
    ...lantern([0.30, H - 0.28, 0.45], 1.1, '#7a5433')], look.kit);
  // 中の寝床
  shop.put(all, [piece(loft(10, 18, (t, a) => { const f = (t - 0.5) * Math.PI, c = Math.cos(f); return [Math.cos(a * 6.283) * 0.40 * c ** 0.4, 0.13 + Math.sin(a * 6.283) * 0.11 * c ** 0.5, -0.15 + Math.sin(f) * 0.86]; }), '#e2734f', {}, 0.1, 6), piece(loft(8, 18, (t, a) => { const f = (t - 0.5) * Math.PI, c = Math.cos(f); return [Math.sin(f) * 0.36, 0.24 + Math.sin(a * 6.283) * 0.09 * c ** 0.6, -0.78 + Math.cos(a * 6.283) * 0.18 * c ** 0.6]; }), '#fff6e2', {}, 0.1, 4)], look.cloth);
  const glow = bloom('#ffb765', 2.6); glow.one.position.set(0.26, 1.42, 0.75); all.add(glow.one); return { all, glow };
}
/** 揺すると落ちてくる、紙を巻いたような巣と、そこから出てくる 3 匹 */
function hive(shop: ReturnType<typeof shelf>, look: Looks) {
  const all = new Group(), nest = new Group(), bugs = [0, 1, 2].map(() => new Group()), wings: Group[] = [];
  shop.put(nest, [piece(loft(26, 26, (t, a) => { const f = (t - 0.5) * Math.PI, r = 0.235 * Math.cos(f) ** 0.62 * (1 + 0.055 * Math.sin(t * 40 + a * 6.283)); return [Math.cos(a * 6.283) * r, 0.27 + Math.sin(f) * 0.28, Math.sin(a * 6.283) * r]; }), (_, y) => new Color(Math.sin((y - 0.27) * 52) > 0 ? '#d9b27a' : '#efd6a4'), {}, 0.12, BARE), piece(loft(6, 16, (t, a) => { const f = t * Math.PI * 0.5; return [Math.cos(a * 6.283) * 0.060 * Math.cos(f), Math.sin(a * 6.283) * 0.060 * Math.cos(f), 0.012 * Math.sin(f)]; }), '#4a2f1c', { at: [0, 0.17, 0.222] }, 0.1, BARE)], look.kit);
  for (const bug of bugs) {
    shop.put(bug, [piece(loft(14, 14, (t, a) => { const f = (t - 0.5) * Math.PI, r = 0.055 * Math.cos(f) ** 0.7; return [Math.cos(a * 6.283) * r, Math.sin(a * 6.283) * r, -Math.sin(f) * 0.085 - 0.02]; }), (_x, _y, z) => new Color(Math.sin(z * 82 + 1.0) > 0 ? '#f7b928' : '#3a2618'), {}, 0.5, BARE), piece(loft(8, 12, (t, a) => { const f = (t - 0.5) * Math.PI, r = 0.044 * Math.cos(f); return [Math.cos(a * 6.283) * r, Math.sin(a * 6.283) * r, 0.082 + Math.sin(f) * 0.040]; }), '#f7b928', {}, 0.5, BARE), ...[1, -1].map(s => piece(loft(5, 8, (t, a) => { const f = (t - 0.5) * Math.PI, r = 0.012 * Math.cos(f); return [s * 0.022 + Math.cos(a * 6.283) * r, 0.014 + Math.sin(a * 6.283) * r, 0.112 + Math.sin(f) * 0.012]; }), '#24140f', {}, 0.9, BARE))], look.kit);
    for (const s of [1, -1]) { const wing = new Group(); wing.position.set(s * 0.02, 0.045, 0.01); shop.put(wing, piece(leaf((u, v) => [s * v * 0.115, 0.002, (u - 0.5) * 0.085 * Math.sin(Math.PI * (0.12 + 0.8 * v))], 5, 6, 0.004), '#ffffff', {}, 0.6, BARE), look.glass); bug.add(wing); wings.push(wing); } bug.scale.setScalar(1.7); all.add(bug);
  }
  all.add(nest); return { all, nest, bugs, wings };
}

/** 表紙：島に着いた日の野営地。テントと、たき火。もなかが、丸太に腰かけて、火にあたっている */
export async function camp(look: Looks, cast: Cast, rest: () => Promise<void>): Promise<Scene> {
  const all = new Group(), shop = shelf(), tenting = tent(shop, look), one = cast.all.mochi; all.add(tenting.all); await rest();
  // たき火と、丸太の腰かけ
  const hearth = new Group(), FIRE: [number, number] = [3.45, S + 0.75], ring = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283 + 0.2; return stone(i + 1, 0.145 + 0.04 * dice(i, 2, 1), [Math.cos(a) * 0.56, 0.02, Math.sin(a) * 0.56], 0.8, '#c4c0b6'); });
  shop.put(hearth, [...ring, ...Array.from({ length: 5 }, (_, i) => { const a = i / 5 * 6.283; return pole(0.058, 0.72, '#7a5130', [Math.cos(a) * 0.36, 0.0, Math.sin(a) * 0.36], { turn: [Math.sin(a) * -0.78, 0, Math.cos(a) * 0.78] }); }), piece(lathe([[0.001, 0.012], [0.40, 0.016], [0.42, 0.0], [0.001, 0]], 24), '#3a302a', {}, 0.1, BARE), piece(lathe([[0.001, 0.02], [0.20, 0.03], [0.24, 0.018]], 20), '#ff8a3a', {}, 0.20, LIT)], look.kit); stand(hearth, FIRE[0], FIRE[1]); const fire = flame(1.05); hearth.add(fire.all); all.add(hearth);
  const seat = new Group(); shop.put(seat, [...log(1.75, 0.235, [0.88, 0.205, 0], 0)], look.kit); stand(seat, 5.0, S + 0.15, -0.30); all.add(seat);
  const pile = new Group(); shop.put(pile, [...[0, 1, 2].flatMap(i => log(0.82, 0.105, [0.42, 0.10, i * 0.215 - 0.2], 0)), ...[0, 1].flatMap(i => log(0.80, 0.100, [0.40, 0.275, i * 0.215 - 0.1], 0)), ...log(0.80, 0.098, [0.40, 0.445, 0.0], 0)], look.kit); all.add(pile);
  const boxes = new Group(); shop.put(boxes, [...crate(0.62, [0, 0, 0], 0.1), ...crate(0.44, [0.12, 0.61, -0.02], -0.25, '#dcb27a'), ...[['#e0533f', -0.08], ['#f1b53a', 0.05], ['#e0533f', 0.17]].map(([hex, x], i) => piece(lathe([[0.002, 0.012], [0.05, 0.004], [0.082, 0.045], [0.080, 0.095], [0.046, 0.128], [0.012, 0.118], [0.002, 0.105]], 18), hex as string, { at: [0.08 + (x as number), 1.045, 0.04 * (i % 2)] }, 0.62, BARE))], look.kit); all.add(boxes);
  const wild = hive(shop, look); wild.all.visible = false; stand(wild.all, 0, S); all.add(wild.all); all.add(one.all); await rest();
  const tree = new Group(); stand(tree, TREE[0], S + TREE[1]); all.add(tree);

  /** もなかの、ふだんの様子：火のそばで、足を揺らし、ときどき、こちらを見る */
  const idle = ({ time, calm }: Beat) => { const near = calm ? 0.8 : ramp(-0.35, 0.35, Math.sin(time * 0.31 + 1.1)); return pose({ ...SAT, up: 0.215, legs: [1.18 + 0.14 * Math.sin(time * 1.7), 1.18 + 0.14 * Math.sin(time * 1.7 + 2.6)], lean: 0.04, look: mix(-0.62, 0.22, near), nod: mix(0.16, -0.02, near), tilt: 0.07 * Math.sin(time * 0.6), right: [0.55, 0.42], left: [0.78, 0.14], ears: [0.16, 0.06] }); };
  /** 揺れる木 → 落ちてくる → 追いかけられて、ひとまわり → 片目がはれて、戻ってくる */
  const RUN: [number, number, number][] = [[2.05, 5.0, 0.0], [2.9, 1.6, -1.7], [3.9, -2.6, -2.0], [4.9, -6.6, -1.0], [5.0, -7.6, 2.6], [6.9, 7.0, 3.0], [7.6, 5.6, 0.7], [8.0, 5.0, 0.0]];
  const lamps: Lamp[] = [[3.45, 0.9, 0.85, '#ff9a48', 26], [-4.75, 1.9, 1.5, '#ffbe72', 13]];
  return {
    all, lamps, eggs: { hive: { one: tree, up: 2.5, r: 1.35, mouth: one.all, above: 2.55, slim: { above: 1.45, to: -1 } } },
    fit(_seat, _hit, slim) { stand(tenting.all, slim ? -1.55 : -5.0, S + (slim ? 3.3 : 1.3), 0.50); stand(boxes, slim ? 0.55 : -2.75, S + (slim ? 3.4 : 1.05), -0.2); stand(pile, slim ? 1.35 : 1.55, S + (slim ? 1.7 : 1.2), 0.35); lamps[1][0] = slim ? -1.30 : -4.75; lamps[1][1] = slim ? 3.9 : 1.9; },
    tick(beat) {
      const { time, night, now } = beat, t = beat.at('hive'); fire.set(time, night); tenting.glow.set(0.60 * now.lamp); wild.all.visible = t >= 0.55 && t < 8.2;
      if (t < 0) { place(one, 5.0, S + 0.17, -0.42); one.feel(); one.set(idle(beat), time, 0.4); return; }
      const run = path(RUN, t), done = t > 8.0, seated = t < 2.05 || done;
      if (seated) { place(one, 5.0, S + 0.17, -0.42); one.feel(done ? 'sore' : t > 0.5 ? 'wide' : undefined, t > 0.45 && t < 1.7 || t > 8.7 && t < 10.4); one.set(done ? pose({ ...SAT, up: 0.215, legs: [1.18, 1.18], look: 0.30, nod: 0.10, tilt: -0.10, right: [0.55, 0.42], left: [0.78, 0.14], ears: [0.34, 0.45] }) : score([[0.45, { ...SAT, up: 0.215, legs: [1.18, 1.18], look: -0.4, nod: 0.1 }], [0.75, { ...SAT, up: 0.215, legs: [1.18, 1.18], look: 0.95, nod: -0.32, ears: [0.02, -0.05] }], [1.55, { ...SAT, up: 0.215, legs: [1.18, 1.18], look: 0.95, nod: 0.05, ears: [0.02, -0.1] }], [1.85, { up: 0.42, legs: [0.4, -0.2], look: 0.4, right: [2.4, 0.8], left: [2.4, 0.8], ears: [0.3, -0.2] }], [2.05, { up: 0.1, right: [1.4, 0.8], left: [1.4, 0.8] }]], t), time, 0.4); }
      else { place(one, run.x, S + run.s, run.turn); one.feel('shut', false); one.set({ ...stride(t * 2.7), right: [2.6 + 0.3 * Math.sin(t * 17), 0.55], left: [2.6 - 0.3 * Math.sin(t * 17), 0.55] }, time, 1.2); }
      // 巣：葉の中から落ちて、はねて、土に還る
      const fall = clamp((t - 0.55) / 0.55), hop = t > 1.1 ? Math.abs(Math.sin(Math.min(1, (t - 1.1) / 0.5) * Math.PI)) * 0.28 * (1 - clamp((t - 1.1) / 0.5)) : 0; stand(wild.nest, TREE[0] - 0.75, TREE[1] - 1.7, 0, mix(2.7, -0.02, fall * fall) + hop); wild.nest.rotateZ(0.35 * fall); wild.nest.scale.setScalar(1.35 * (1 - ramp(3.0, 3.4, t)));
      wild.bugs.forEach((bug, i) => { const after = path(RUN, t - 0.34 - i * 0.14), out = clamp((t - 1.2 - i * 0.12) / 0.8), [x, s] = t < 2.3 ? [mix(TREE[0] - 0.75, 5.4 + 0.4 * i, out), mix(TREE[1] - 1.7, 0.5, out)] : [after.x, after.s], leave = ramp(7.3, 8.1, t); stand(bug, x + 0.26 * Math.sin(t * 9 + i * 2), s + 0.2 * Math.cos(t * 7 + i * 2), after.turn, 1.75 + 0.22 * Math.sin(t * 11 + i * 2.1) + leave * 3 - (1 - out) * 1.4); bug.visible = t > 1.2 + i * 0.12; bug.scale.setScalar(1.7 * (1 - leave)); });
      wild.wings.forEach((wing, i) => { wing.rotation.z = (i % 2 ? -1 : 1) * (0.2 + 0.75 * Math.sin(time * 46 + i)); });
    },
    drop() { shop.drop(); fire.drop(); tenting.glow.drop(); },
  };
}
export const SHAKEN = (t: number): [number, number] | null => (t < 0 || t > 1.5 ? null : [0.055 * Math.sin(t * 21) * (1 - t / 1.5), 0.03 * Math.sin(t * 17) * (1 - t / 1.5)]);
