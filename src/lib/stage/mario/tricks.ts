import { Color, Group, Mesh, SRGBColorSpace, type Texture, TextureLoader, Vector3 } from 'three';
import letterArt from '../../../assets/scenes/mario/letter.webp';
import touchArt from '../../../assets/scenes/mario/souvenir-touch.webp';
import mouseArt from '../../../assets/scenes/mario/souvenir.webp';
import type { Egg } from '../../mario/link';
import { type Frame, spot, square } from '../../mario/plan';
import { clamp, mix, ramp } from '../maths';
import { bit, slab } from '../parts';
import type { flyer, Seat } from './cap';
import type { Press } from './ink';
import type { Looks } from './looks';
import { whole } from './kit';
import { mural } from './pixels';
import type { Sheet } from './sheet';
import { type Host, type Place, SAY, type Shift } from './troupe';
import { trunk } from './trunk';

/** 大通りの写真（avenue）の中の場所（割合）：通りの消える点と、左の赤いれんがの壁の四隅（手前の上・奥の上・奥の下・手前の下） */
const FAR = [0.487, 0.705] as const, WALL: [number, number][] = [[0.004, 0.062], [0.203, 0.327], [0.203, 0.543], [0.004, 0.430]];
const STAY: Shift = { x: 0, y: 0, turn: 0, size: 1, rise: 1 }, up = new Vector3(), from = new Vector3(), to = new Vector3();
/** 毎コマ、渡すもの。photo は、大通りの写真の中の点を、窓の px へ直す */
export interface Scene { dt: number; time: number; W: number; H: number; unit: number; slim: boolean; at: (egg: Egg) => number; look: (egg: Egg) => number; frames: Frame[]; boxes: (Place | undefined)[]; photo: (x: number, y: number) => [number, number] }

/** 彩蛋で、物のほかに出てくるもの：かばんの中のかばん・封筒・撮ってもらった写真・壁のドット絵 */
export async function tricks(make: Looks, paper: Sheet, hosts: Host[], hat: ReturnType<typeof flyer>, small: boolean, rest: () => Promise<void>) {
  const press = (): Press => ({ rise: { value: 1 }, from: { value: new Vector3() }, reach: { value: 99 } }), loader = new TextureLoader(), arts: Texture[] = [], root = new Group(); paper.scene.add(root);
  const bags = (small ? [0.46] : [0.46, 0.30]).map(size => { const wear = press(), one = trunk(make.dressed(wear)), frame = new Group(); frame.add(one.all); one.open(0); one.look.show(0); root.add(frame); paper.cast(frame, wear); return { frame, wear, size }; }); await rest();
  /** 1 枚の紙。色の赤と緑に、紙の中の場所を書いておく */
  const leaf = (url: string, w: number, h: number) => { const map = loader.load(url); map.colorSpace = SRGBColorSpace; map.anisotropy = 8; arts.push(map); const wear = press(), fade = { value: 1 }, look = make.page(map, fade, wear), one = new Mesh(bit(whole(slab(w, h, 0.012, 0.004)), (x, y) => new Color(clamp(x / w + 0.5), clamp(y / h + 0.5), 0), {}, 0.3, 1), look), frame = new Group(); one.castShadow = one.receiveShadow = true; frame.add(one); root.add(frame); paper.cast(frame, wear); return { frame, fade, look, w, h }; };
  const letter = leaf(letterArt, 1.6, 1.0), snap = leaf(matchMedia('(pointer: coarse)').matches ? touchArt : mouseArt, 1.2, 1.4), wall = mural(); root.add(wall.all); await rest();
  const host = (place: string) => hosts.find(one => one.place === place)!, cab = host('cab'), post = host('post'), hare = host('hare'), put = (one: Group, x: number, y: number, z: number, s: Scene) => one.position.set((x - s.W / 2) / s.unit, (s.H / 2 - y) / s.unit, z);
  let start: Seat | null = null;

  /** 手前へ飛び出して、しばらく見せて、戻る紙。a から出て、窓の (x, y) で止まる。wide は、止まったときの幅（px） */
  const show = (one: typeof letter, a: Vector3, k: number, x: number, y: number, wide: number, lean: number, s: Scene) => { one.frame.visible = k > 0.001; if (!one.frame.visible) return; const e = ramp(0, 1, k), far = paper.eye.position.z, z = mix(a.z, 1.5, e), near = 1 - z / far, size = wide / s.unit / one.w * near; put(one.frame, x, y, 0, s); to.set(one.frame.position.x * near, one.frame.position.y * near, z); one.frame.position.lerpVectors(a, to, e); one.frame.position.y += Math.sin(e * Math.PI) * 0.25; one.frame.scale.setScalar(mix(size * 0.12, size, e)); one.frame.rotation.set(-0.05 + 0.03 * Math.sin(s.time * 1.7) + (1 - e) * 1.0, 0.10 * Math.sin(s.time * 1.1), lean + 0.02 * Math.sin(s.time * 1.4) + (1 - e) * 1.6); };
  return {
    /** 物そのものを動かす分 */
    shift(one: Host, s: Scene): Shift {
      if (one.place === 'cab') {
        const t = s.at('cab') - SAY, box = s.boxes[0]; if (t < 0 || !box) return STAY; if (t < 0.42) { const k = Math.sin(t / 0.42 * Math.PI); return { x: 0.02 * k, y: 0, turn: 0.01 * k, size: 1, rise: 1 }; }
        if (t < 1.75) { const k = ((t - 0.42) / 1.33) ** 2, away = (spot(s.frames[0], box.x, 0)[0] + box.w) / box.w; return { x: -away * 1.15 * k, y: 0.62 * k, turn: 0.05 * k, size: 1 + 0.22 * k, rise: 1 }; }
        if (t > 4.3) return STAY; const k = clamp((t - 1.95) / 2.35), near = 17 ** (clamp(k / 0.93) - 1), [fx, fy] = s.photo(...FAR), [x, y] = spot(s.frames[0], box.x, box.y + box.h / 2); return { x: (fx - x) * (1 - near) / box.w + 0.05 * Math.sin(k * 9) * (1 - k), y: (fy - y) * (1 - near) / box.h, turn: 0, size: Math.max(0.001, near), rise: k > 0.90 ? 1 : 0.001 };
      }
      if (one.place === 'hold') { const t = s.at('dance'); if (t < 0) return STAY; const k = ramp(0, 0.3, t) * (1 - ramp(3.7, 4.2, t)), beat = t * Math.PI * 2.4; return { x: 0.028 * Math.sin(beat / 2) * k, y: -0.075 * Math.abs(Math.sin(beat)) * k, turn: 0.045 * Math.sin(beat / 2) * k, size: 1, rise: 1 }; }
      return STAY;
    },
    /** 出てくるものを動かす。true の間は、帽子を預かっている。seatOf は、物の上の、帽子の載る所 */
    tick(s: Scene, seatOf: (one: Host) => Seat, hold: (yes: boolean) => void) {
      root.visible = true; const { at, frames, boxes, unit } = s;
      // かばんの中から、ひとまわり小さなかばんが、つぎつぎに
      { const t = at('case'), one = host('case'), box = boxes[1]; bags.forEach(({ frame, wear, size }, i) => { const go = t - 0.5 - i * 0.42; frame.visible = t >= 0 && go > 0 && !!box && t < 5.75; if (!frame.visible || !box) return; const scale = one.frame.scale.x, spots = s.slim ? [[-0.22, 0.84], [0.3, 0.9]] : [[-0.86, 0.57], [-0.64, 0.64]], [x, y] = spot(frames[1], box.x + spots[i][0] * box.w, box.y + spots[i][1] * box.h), back = clamp((t - 4.75 - (bags.length - 1 - i) * 0.22) / 0.55), k = Math.min(clamp(go / 0.62), 1 - back), hop = 4 * k * (1 - k);
        one.frame.localToWorld(from.set(0, 0.95, 0.1)); put(frame, x, y, 0, s); frame.position.lerpVectors(from, to.copy(frame.position), k); frame.position.y += hop * 1.1; frame.position.z = mix(from.z, 0, k) + hop * 1.5; const land = go - 0.62, sink = Math.exp(-Math.max(0, land) * 9) * Math.cos(Math.max(0, land) * 24) * (land > 0 ? 0.24 : 0); const big = scale * mix(size * 0.5, size, k); frame.scale.set(big * (1 + sink), big * (1 - sink), big); frame.rotation.set(0, 0, (i ? -0.08 : 0.10) + (1 - k) * (i ? 3.1 : -3.1));
        const flat = back > 0 ? 0 : ramp(0.35, 0.60, land); wear.rise.value = Math.max(0.001, 1 - flat); wear.reach.value = flat > 0 ? mix(3 * big, -1, flat) : 99; frame.getWorldPosition(wear.from.value); }); }
      // 口から吐き出された、きみ宛ての封筒
      { const t = at('post'), box = boxes[4], k = t < 1.4 ? 0 : clamp((t - 1.4) / 0.55) * (1 - clamp((t - 6.2) / 0.5)); if (t >= 0 && box) { post.seat.on.localToWorld(from.set(0, 1.03, 0.46)); const [x, y] = spot(frames[4], box.x + (s.slim ? 0 : -0.04) * box.w, box.y + 0.24 * box.h); show(letter, from, k, x, y, box.w * (s.slim ? 1.25 : 0.98), -0.08, s); } else letter.frame.visible = false; }
      // うさぎが撮ってくれた、きみの写真。はじめは白く、だんだん浮かび上がる
      { const t = at('photo'), box = boxes[5], k = t < 1.15 ? 0 : clamp((t - 1.15) / 1.0) * (1 - clamp((t - 6.7) / 0.55)); if (t >= 0 && box) { (hare.mouth ?? hare.seat.on).getWorldPosition(from); const [x, y] = spot(frames[5], box.x - (s.slim ? 0 : 0.98) * box.w, box.y + (s.slim ? 0.02 : 0.03) * box.h); snap.fade.value = ramp(1.9, 3.9, t); show(snap, from, k, x, y, box.w * (s.slim ? 0.80 : 0.74), 0.07, s); } else snap.frame.visible = false; }
      // れんがの壁の中では、昔のまま。帽子は、奥から壁に入って、走ってきて、手前で飛び出す
      const t = at('wall'), peek = s.look('wall') * 0.07; if (t < 0) { start = null; wall.all.visible = peek > 0.002; if (wall.all.visible) wall.draw(WALL.map(one => s.photo(...one)), s.W, s.H, peek, -1, 0); hold(false); return; }
      const corners = WALL.map(one => s.photo(...one)), open = ramp(0.35, 0.75, t) * (1 - ramp(4.05, 4.55, t)), run = (t - 0.80) / 2.75; wall.draw(corners, s.W, s.H, open, run <= 1 ? run : -1, t); start ??= seatOf(cab); if (t >= 3.62) { hold(false); return; } hold(true);
      const m = square(corners), point = (u: number, v: number): [number, number] => { const w = m[6] * u + m[7] * v + 1; return [(m[0] * u + m[1] * v + m[2]) / w, (m[3] * u + m[4] * v + m[5]) / w]; }, [u, v] = wall.cap(clamp(run)), [px, py] = point(u, v), k = clamp(t / 0.80); up.set((px - s.W / 2) / unit, (s.H / 2 - py) / unit, 0.02);
      hat.all.visible = k < 1 || run > 0.985; hat.fly(start, { at: up, turn: start.turn, size: k < 1 ? 0.12 : 0.2 }, k * k * (3 - 2 * k), 1.3, 2); hat.set(0.1);
    },
    /** 組み立ての練習のために、ぜんぶ見せる */
    once() { root.visible = true; bags.forEach(one => { one.frame.visible = true; }); letter.frame.visible = snap.frame.visible = true; wall.draw([[0, 0], [40, 0], [40, 40], [0, 40]], 96, 60, 1, 0.5, 0); }, hide() { root.visible = false; bags.forEach(one => { one.frame.visible = false; }); letter.frame.visible = snap.frame.visible = wall.all.visible = false; },
    drop() { arts.forEach(one => one.dispose()); letter.look.dispose(); snap.look.dispose(); wall.drop(); },
  };
}
export type Tricks = Awaited<ReturnType<typeof tricks>>;
