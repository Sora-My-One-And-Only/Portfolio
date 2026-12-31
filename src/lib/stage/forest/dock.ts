import { Color, Group, type Vector3Tuple } from 'three';
import { link } from '../../forest/link';
import { piece } from '../kirby/kit';
import { clamp, mix, ramp } from '../maths';
import { lathe, leaf, loft, slab, taper } from '../parts';
import { path, place, score, stride } from './acts';
import type { Cast } from './cast';
import { pose } from './hare';
import { chapterAt, SEA, stand } from './land';
import { BARE, type Looks } from './looks';
import { leafOf } from './paper';
import { crate, lamppost, shelf, stone } from './props';
import { type Beat, plane, type Scene } from './set';
import { board, pole, rope } from './wood';

const S = chapterAt(1), TAU = Math.PI * 2;
/** 小さな飛行艇。しっぽの 2 枚の羽が、うさぎの耳の形をしている */
function plane_(shop: ReturnType<typeof shelf>, look: Looks) {
  const all = new Group(), cream = '#fbf0d8', coral = '#ea6a52', ink = '#54463c', body = (t: number): [number, number] => [0.52 * Math.sin(Math.PI * clamp(0.10 + 0.90 * t ** 0.72)) ** 0.62 * (1 - 0.30 * t) + 0.002, 0.52 - 0.02 * t + 0.34 * ramp(0.45, 1, t)];
  shop.put(all, [piece(loft(30, 26, (t, a) => { const [r, y] = body(t), [c, s] = [Math.cos(a * TAU), Math.sin(a * TAU)]; return [c * r * 0.86, y + s * r * (s > 0 ? 0.96 : 0.84), 1.55 - t * 3.6]; }), (_x, y, z) => new Color(y < 0.44 + 0.30 * ramp(0.2, -1.6, z) ? coral : cream), {}, 0.62, BARE),
    // 主翼と、支え・エンジン・プロペラの軸
    piece(leaf((u, v) => { const x = (u - 0.5) * 4.7, w = 0.86 * (1 - 0.30 * Math.abs(u - 0.5) * 2) ; return [x, 1.32 + 0.10 * Math.abs(x) * 0.36 + 0.045 * Math.sin(v * Math.PI), 0.62 - v * w]; }, 26, 8, 0.13), (x) => new Color(Math.abs(Math.abs(x) - 1.72) < 0.17 ? coral : cream), {}, 0.6, BARE),
    ...[1, -1].flatMap(s => [piece(taper([[s * 0.30, 0.92, 0.46], [s * 0.85, 1.36, 0.40]], () => 0.028, 4, 8), ink, {}, 0.5, BARE), piece(taper([[s * 0.30, 0.92, -0.02], [s * 0.85, 1.36, -0.02]], () => 0.028, 4, 8), ink, {}, 0.5, BARE),
      piece(loft(12, 14, (t, a) => { const f = (t - 0.5) * Math.PI, c = Math.cos(f) ** 0.55; return [s * 1.28 + Math.cos(a * TAU) * 0.15 * c, 0.05 + Math.sin(a * TAU) * 0.15 * c, 0.12 + Math.sin(f) * 0.92]; }), coral, {}, 0.6, BARE), piece(taper([[s * 1.28, 0.16, 0.42], [s * 1.02, 1.38, 0.36]], () => 0.026, 5, 8), ink, {}, 0.5, BARE), piece(taper([[s * 1.28, 0.16, -0.18], [s * 1.02, 1.38, -0.06]], () => 0.026, 5, 8), ink, {}, 0.5, BARE),
      // 耳の形の、しっぽ
      piece(leaf((u, v) => { const w = 0.30 * Math.sin(Math.PI * clamp(0.16 + 0.84 * v)) ** 0.6; return [s * (0.06 + 0.44 * v), 0.92 + 1.08 * v, -1.72 - 0.10 * v + (u - 0.5) * 2 * w]; }, 10, 18, 0.11), cream, {}, 0.6, BARE), piece(leaf((u, v) => { const w = 0.17 * Math.sin(Math.PI * clamp(0.14 + 0.86 * v)) ** 0.6; return [s * (0.06 + 0.44 * (0.18 + 0.62 * v)) + s * 0.052, 0.92 + 1.08 * (0.18 + 0.62 * v) - 0.02, -1.74 - 0.08 * v + (u - 0.5) * 2 * w]; }, 8, 14, 0.03), '#f0a596', {}, 0.5, BARE)]),
    piece(lathe([[0.001, 0], [0.13, 0.02], [0.17, 0.12], [0.17, 0.40], [0.10, 0.52], [0.001, 0.55]], 20).rotateX(Math.PI / 2), coral, { at: [0, 1.44, 0.24] }, 0.6, BARE), piece(lathe([[0.001, 0], [0.055, 0.01], [0.050, 0.07], [0.001, 0.12]], 16).rotateX(Math.PI / 2), '#f2c14e', { at: [0, 1.44, 0.80] }, 0.7, BARE),
    ...[0.62, 0.10, -0.40].map(z => piece(lathe([[0.001, 0], [0.115, 0.002], [0.115, 0.012], [0.150, 0.014], [0.150, 0], [0.12, -0.02]], 22).rotateZ(Math.PI / 2 * -1), (x) => new Color(x > 0.0 ? '#fbf0d8' : '#7fc4d8'), { at: [-0.41 + 0.02 * z, 0.74, z] }, 0.7, BARE))], look.kit);
  shop.put(all, [piece(loft(12, 22, (t, a) => { const f = t * Math.PI * 0.5; return [Math.cos(a * TAU) * 0.35 * Math.cos(f), 0.90 + Math.sin(f) * 0.30, 0.66 + Math.sin(a * TAU) * 0.46 * Math.cos(f)]; }), '#bfe6ee', {}, 0.9, BARE)], look.kit);
  const prop = new Group(); prop.position.set(0, 1.44, 0.86); shop.put(prop, [1, -1].map(s => piece(leaf((u, v) => { const w = 0.075 * Math.sin(Math.PI * (0.14 + 0.8 * v)); return [(u - 0.5) * 2 * w, s * v * 0.62, 0.05 * (u - 0.5)]; }, 5, 9, 0.022), '#c98a4a', {}, 0.55, BARE)), look.kit); all.add(prop); return { all, prop };
}
/** 桟橋：板と杭 */
const pier = (x0: number, x1: number) => { const many = Math.round((x1 - x0) / 0.30); return [...Array.from({ length: many }, (_, i) => board(0.27, 0.07, 1.62 + 0.10 * ((i * 7) % 3 - 1), ['#c9a26c', '#bf965f', '#d2ad79'][(i * 5) % 3], [x0 + (i + 0.5) * 0.30, 0.10, 0.04 * ((i * 11) % 3 - 1)], 'z')), ...[-0.62, 0.62].map(z => board(x1 - x0, 0.12, 0.13, '#a67f4e', [(x0 + x1) / 2, 0.01, z], 'x')), ...Array.from({ length: 4 }, (_, i) => x0 + 0.5 + i * (x1 - x0 - 0.7) / 3).flatMap(x => [-0.80, 0.80].map(z => pole(0.105, 1.75, '#9c7a52', [x, -1.05, z]))), ...Array.from({ length: 3 }, (_, i) => rope([[x0 + 0.5 + i * (x1 - x0 - 0.7) / 3, 0.58, -0.80], [x0 + 0.5 + (i + 0.5) * (x1 - x0 - 0.7) / 3, 0.36, -0.82], [x0 + 0.5 + (i + 1) * (x1 - x0 - 0.7) / 3, 0.58, -0.80]], 0.026, '#e6d1a4', 14))]; };
/** いつも、同じ顔でつれる魚 */
const carp = (hex: string) => [piece(loft(20, 18, (t, a) => { const w = Math.sin(Math.PI * clamp(0.06 + 0.86 * t)) ** 0.75; return [0.40 - t * 0.74, Math.sin(a * TAU) * 0.185 * w, Math.cos(a * TAU) * 0.095 * w]; }), (_x, y) => new Color(y < -0.05 ? '#f6e6c0' : hex), {}, 0.66, BARE), piece(leaf((u, v) => [-0.30 - 0.24 * v, (u - 0.5) * (0.10 + 0.36 * v) , 0.02 * Math.sin(u * 9)], 8, 6, 0.02), hex, {}, 0.5, BARE), piece(leaf((u, v) => [0.10 - 0.26 * u, 0.15 + 0.14 * v * Math.sin(Math.PI * (0.2 + 0.7 * u)), 0], 8, 4, 0.02), hex, {}, 0.5, BARE), ...[1, -1].flatMap(s => [piece(lathe([[0.001, 0], [0.040, 0.004], [0.034, 0.016], [0.001, 0.020]], 16).rotateX(s * Math.PI / 2), '#ffffff', { at: [0.25, 0.045, s * 0.078] }, 0.8, BARE), piece(lathe([[0.001, 0], [0.020, 0.003], [0.016, 0.010], [0.001, 0.012]], 14).rotateX(s * Math.PI / 2), '#241a18', { at: [0.262, 0.045, s * 0.094] }, 0.9, BARE)])];

/** プロフィール：島の玄関の船着き場。木の台に、大きな旅券を開いてある。係のソーダが、はんこを持って待っている */
export async function dock(look: Looks, cast: Cast, rest: () => Promise<void>): Promise<Scene> {
  const all = new Group(), still = shelf(), sized = shelf(), page = plane(1), one = cast.all.clover; let sheets: ReturnType<typeof leafOf>[] = []; all.add(page, one.all);
  // 窓口の台・スタンプ台・呼び鈴
  const desk = new Group(); still.put(desk, [board(1.66, 0.11, 0.74, '#e3bd86', [0, 0.98, 0], 'x', { gloss: 0.34 }), ...[-0.62, -0.31, 0, 0.31, 0.62].map(x => board(0.30, 0.90, 0.05, x % 0.62 ? '#f7ecd2' : '#63ab9d', [x, 0.48, 0.30], 'y', { gloss: 0.36 })), ...[-1, 1].map(s => board(0.09, 0.94, 0.66, '#c99a62', [s * 0.77, 0.47, 0], 'y')), board(1.58, 0.10, 0.62, '#c99a62', [0, 0.07, 0], 'x'),
    piece(slab(0.40, 0.055, 0.28, 0.02), '#4c4a50', { at: [-0.46, 1.06, 0.06] }, 0.5, BARE), piece(slab(0.33, 0.03, 0.21, 0.01), '#c2412c', { at: [-0.46, 1.085, 0.06] }, 0.2, BARE), piece(lathe([[0.001, 0], [0.105, 0], [0.110, 0.025], [0.098, 0.03], [0.086, 0.085], [0.045, 0.125], [0.016, 0.13], [0.016, 0.150], [0.001, 0.155]], 24), '#f0bd48', { at: [0.50, 1.035, 0.08] }, 0.86, 0.75)], look.kit); all.add(desk);
  const stamp = new Group(); still.put(stamp, [piece(slab(0.27, 0.09, 0.20, 0.02), '#c98f56', { at: [0, 0.045, 0] }, 0.4, BARE), piece(slab(0.25, 0.022, 0.18, 0.008), '#b8402a', { at: [0, -0.008, 0] }, 0.3, BARE), piece(lathe([[0.001, 0.08], [0.040, 0.085], [0.030, 0.17], [0.052, 0.235], [0.050, 0.285], [0.001, 0.310]], 18), '#8a5a34', {}, 0.5, BARE)], look.kit); all.add(stamp); await rest();
  // 桟橋・飛行艇・街灯・荷物
  const jetty = new Group(); still.put(jetty, pier(-1.2, 5.6), look.kit); stand(jetty, 7.0, S + 5.4, 0, 0, 0); all.add(jetty); await rest();
  const craft = plane_(still, look), float = new Group(); float.add(craft.all); all.add(float); await rest();
  const goods = new Group(); still.put(goods, [...crate(0.62, [0, 0, 0], 0.2), ...crate(0.50, [0.68, 0, 0.14], -0.15, '#dcb27a'), ...crate(0.46, [0.16, 0.61, 0], -0.1, '#d6a968'), piece(slab(0.62, 0.40, 0.24, 0.06), '#c8573f', { at: [-0.62, 0.21, 0.18], turn: [0, 0.35, 0] }, 0.2, 2), ...[-0.13, 0.13].map(x => piece(slab(0.055, 0.42, 0.26, 0.02), '#7a4a2a', { at: [-0.62 + x * 0.94, 0.21, 0.18 - x * 0.34], turn: [0, 0.35, 0] }, 0.2, 2)), piece(taper([[-0.72, 0.42, 0.22], [-0.70, 0.52, 0.21], [-0.56, 0.52, 0.16], [-0.54, 0.42, 0.15]], () => 0.018, 10, 7), '#7a4a2a', {}, 0.2, 2)], look.kit); stand(goods, -6.4, S + 1.1, 0.25); all.add(goods);
  const light = new Group(); still.put(light, [...lamppost(0, 0, -1)], look.kit); stand(light, 4.75, S + 6.4); all.add(light); await rest();
  // 釣りざお（桟橋の手前の杭に立てかけてある）・糸・浮き・魚
  const ROD: [number, number] = [6.05, 4.5], rod = new Group(), tip: Vector3Tuple = [0.95, 2.35, 0.25]; still.put(rod, [piece(taper([[0, 0, 0], [0.36, 0.98, 0.06], [0.68, 1.78, 0.15], tip], t => 0.026 * (1 - 0.72 * t), 22, 8), '#c98a45', {}, 0.45, BARE), piece(taper([[0, 0, 0], [0.09, 0.28, 0.01]], () => 0.040, 4, 10), '#5a3f30', {}, 0.2, BARE), piece(lathe([[0.001, 0], [0.062, 0], [0.062, 0.05], [0.001, 0.05]], 18).rotateX(Math.PI / 2), '#4a8f86', { at: [0.12, 0.30, 0.04] }, 0.6, BARE)], look.kit); all.add(rod);
  const holder = new Group(); still.put(holder, [pole(0.085, 0.80, '#9c7a52', [0, -0.1, 0]), stone(4, 0.13, [0.14, 0, 0.08])], look.kit); stand(holder, ROD[0], S + ROD[1]); all.add(holder);
  const thread = new Group(), string = still.put(thread, piece(lathe([[0.006, 0], [0.006, 1]], 5), '#ffffff', {}, 0.2, BARE), look.kit); all.add(thread); const bob = new Group(); still.put(bob, piece(lathe([[0.001, -0.10], [0.055, -0.045], [0.062, 0.01], [0.030, 0.07], [0.012, 0.13], [0.001, 0.14]], 16), (_, y) => new Color(y > 0.005 ? '#e8503a' : '#fffaf0'), {}, 0.7, BARE), look.kit); all.add(bob); const fish = new Group(); still.put(fish, carp('#e58a4e'), look.kit); all.add(fish);
  const BOB: [number, number] = [7.25, 3.0], hook = new Group(); all.add(hook); let [X, was] = [5.4, 0];
  /** 糸を、2 つの点の間に張る（この入れ物の中の場所） */
  const tie = (a: Group, from: Vector3Tuple, b: Group) => { a.updateMatrix(); hook.position.set(...from).applyMatrix4(a.matrix); const d = b.position.clone().sub(hook.position), long = d.length(); string.scale.set(1, long, 1); thread.position.copy(hook.position); thread.quaternion.setFromUnitVectors(hook.up.set(0, 1, 0), d.divideScalar(long)); };
  const guard = ({ time, calm }: Beat) => { const near = link.topic >= 0, since = (performance.now() - link.stamped) / 1000, press = since < 0.5 ? Math.sin(Math.PI * clamp(since / 0.42)) : 0; was = mix(was, near ? 1 : 0, 0.14); const up = was * (1 - press); return { up, press, to: pose({ right: [mix(0.95, 1.85, up) - 0.4 * press, 0.32], left: [mix(1.05, 0.95, up), 0.22], look: mix(0.10 + 0.12 * Math.sin(time * 0.5), -0.42, up), nod: mix(0.02, 0.10, up) + 0.14 * press, tilt: calm ? 0 : 0.05 * Math.sin(time * 0.8), up: 0.03 * up, ears: [0.14 - 0.06 * up, 0.05] }) }; };
  const RUN = (): [number, number, number][] => [[0.45, X, 0.55], [1.15, ROD[0] - 0.55, ROD[1] - 0.35], [7.2, ROD[0] - 0.55, ROD[1] - 0.35], [8.2, X, 0.55]];
  return {
    all, lamps: [[4.4, 2.6, 2.6, '#ffbe72', 22], [-2.0, -2.0, 4.6, '#ffd9a0', 13]], eggs: { fish: { one: rod, up: 0.95, r: 0.95, mouth: one.all, above: 2.75 } },
    fit(seat) {
      const s = seat('pass'); sized.drop(); sheets.forEach(sheet => sheet.drop()); page.clear(); X = s ? Math.max(s.x + s.w / 2 + 1.42, 5.1) : 5.3; stand(desk, X, S - 0.12, -0.16); if (!s) return; const { x, y, w, h } = s, t = 0.13;
      // 旅券：革の表紙・紙の束・左右のページ・しおり
      sized.put(page, [piece(slab(w + 0.34, h + 0.34, 0.12, 0.05), '#1f8576', { at: [x, y + h / 2, -0.02] }, 0.24, 2), piece(taper([[x, y - 0.17, 0.03], [x, y + h + 0.17, 0.03]], () => 0.085, 8, 12), '#1a7265', {}, 0.24, 2), ...[-1, 1].map(k => piece(slab(w / 2, h, t, 0.03), '#efe0bd', { at: [x + k * w / 4, y + h / 2, 0.04 + t / 2] }, 0.14, BARE)), ...[-1, 1].flatMap(k => [-1, 1].map(j => piece(slab(0.25, 0.25, 0.13, 0.045), '#e7b84a', { at: [x + k * (w / 2 + 0.05), y + h / 2 + j * (h / 2 + 0.05), -0.014] }, 0.8, 0.7)))], look.kit);
      sheets = [leafOf('pass', w, h, 0.10)]; sheets[0].all.position.set(x, y, 0.04 + t + 0.006); page.add(sheets[0].all); sized.put(page, piece(leaf((u, v) => [x + 0.10 + (u - 0.5) * 0.17, y + 0.02 - v * 0.40, 0.05 + t + 0.05 * Math.sin(v * 3) + 0.01], 4, 8, 0.014), '#d9553c', {}, 0.14, BARE), look.kit);
      // 台：地面から、2 本の柱と、受けの板で支える
      sized.put(page, [board(w + 0.86, 0.17, 0.44, '#d8ab72', [x, y - 0.26, 0.12], 'x'), board(w + 0.86, 0.13, 0.07, '#e6c08b', [x, y - 0.14, 0.32], 'x'), ...[-1, 1].flatMap(k => [board(0.22, y + h * 0.8, 0.20, '#c8965c', [x + k * (w / 2 - 0.55), (y + h * 0.8) / 2 - 0.1, -0.20], 'y'), board(0.17, 1.35, 0.16, '#c8965c', [x + k * (w / 2 - 0.55), 0.18, -0.62], 'y', { turn: [-0.62, 0, 0] })])], look.kit);
    },
    tick(beat) {
      const { time, now, calm } = beat, t = beat.at('fish'); sheets.forEach(sheet => sheet.set(now));
      stand(float, 8.2, S + 9.6, -0.62, 0.03 * Math.sin(time * 0.9), SEA); float.rotateZ(0.018 * Math.sin(time * 0.7)); craft.prop.rotation.z = calm ? 0.5 : time * 0.7;
      const pull = t < 0 ? 0 : ramp(0.9, 1.4, t) * ramp(3.3, 2.7, t), jerk = t > 0.55 && t < 2.8 ? Math.sin(t * 23) * 0.035 : 0, held = t > 1.15 && t < 7.2; stand(rod, ROD[0], S + ROD[1], 0, held ? 0.55 : 0.30); rod.rotateZ(0.05 * Math.sin(time * 0.8) + 0.30 * pull + jerk - (t > 2.7 && t < 3.4 ? -0.55 * Math.sin((t - 2.7) / 0.7 * Math.PI) : 0));
      // 浮きと魚：引きこまれて、つれて、宙を舞い、手の中へ。最後は海へ帰る
      const sink = t > 0.55 && t < 2.8 ? 0.10 + 0.05 * Math.sin(t * 19) : 0, fly = clamp((t - 2.75) / 0.95), back = clamp((t - 6.85) / 0.8); fish.visible = t > 2.72 && back < 1; bob.visible = !(t > 2.75 && t < 7.4);
      stand(bob, BOB[0], S + BOB[1], 0, 0.02 * Math.sin(time * 1.7) - sink, SEA); if (!bob.visible) bob.position.copy(fish.position);
      if (fish.visible) { const [hx, hs, hy] = [ROD[0] - 0.42, ROD[1] - 1.05, 1.28], up = back > 0 ? back : 1 - fly, over = 2.1 * Math.sin(Math.PI * up); stand(fish, mix(hx, BOB[0], up), S + mix(hs, BOB[1], up), 0, mix(hy, SEA, up) + over * 0.75, 0); fish.rotateZ(back > 0 ? -2.2 * back : 2.6 * (1 - fly) + (t < 6.8 ? 0.16 * Math.sin(t * 13) * ramp(6.2, 4, t) : 0)); fish.scale.setScalar(1.15); }
      tie(rod, tip, bob.visible ? bob : fish); thread.visible = bob.visible || fly < 1 && back === 0;
      // ソーダ
      if (t < 0.45) { const { up, press, to } = guard(beat); place(one, X, S + 0.55, -0.16); one.feel(press > 0.2 ? 'glad' : t >= 0 ? 'wide' : undefined); one.set(t >= 0 ? pose({ look: 0.9 * ramp(0, 0.3, t), ears: [0.02, -0.1] }) : to, time, 0.5); stand(stamp, X + 0.36, S - 0.02, -0.16, 1.10 + 0.62 * up - 0.02 * press); return; }
      stand(stamp, X + 0.36, S - 0.02, -0.16, 1.05); const run = path(RUN(), t), moving = run.going; place(one, run.x, S + run.s, moving ? run.turn : 0.35);
      one.feel(t < 2.7 ? 'wide' : t < 4.1 ? 'glad' : t < 6.8 ? 'wide' : undefined, t > 1.0 && t < 2.2 || t > 3.9 && t < 6.2);
      one.set(moving ? stride(t * 2.4, 0.9) : score([[1.15, { right: [1.2, 0.2], left: [1.2, 0.1], lean: 0.16 }], [2.5, { right: [1.3, 0.2], left: [1.3, 0.1], lean: -0.24, legs: [0.3, -0.2] }], [2.9, { right: [2.6, 0.5], left: [2.6, 0.5], lean: -0.20, up: 0.12 }], [3.7, { right: [1.55, 0.05], left: [1.55, 0.05], nod: 0.18 }], [4.8, { right: [1.55, 0.05], left: [1.55, 0.05], nod: 0.24, tilt: 0.20, ears: [0.3, 0.35] }], [6.6, { right: [1.55, 0.05], left: [1.55, 0.05], nod: 0.24, tilt: -0.14, ears: [0.3, 0.35] }], [6.9, { right: [2.4, 0.3], left: [2.4, 0.3], lean: -0.1 }], [7.2, { right: [0.9, 0.3], left: [0.9, 0.3] }]], t), time, 0.5);
    },
    drop() { still.drop(); sized.drop(); sheets.forEach(sheet => sheet.drop()); },
  };
}

