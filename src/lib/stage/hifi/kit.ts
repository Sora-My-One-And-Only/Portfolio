import { type Object3D, PerspectiveCamera, Scene, Vector3, type Vector3Tuple, type WebGLRenderer } from 'three';
import type { Egg } from '../../hifi/link';
import { clamp, mix } from '../maths';
import type { plays } from '../plays';
import { shadeMap } from '../sunlit';
import type { HifiWord } from '../../../content/world-words/hifi';
import type { Leaf } from './cells';
import { hero } from './hero';
import { page, type Frame, type Pt } from './page';
import { rgb } from './paint';
import { type Act, POSES, type PoseName } from './poses';
import { toonAir, toons } from './toon';

/** いまの拍・時計（秒）・前のコマからの秒・時刻（ms） */
export interface Now { beat: number; time: number; dt: number; clock: number }
/** 格子 1 つの描き方。p は枠の形、f は枠の場所と大きさ（画布の画素） */
export type Paint = (p: Pt[], f: Frame, leaf: Leaf) => void;
/** 打った瞬間に 1、すぐ静まる */
export const thump = (beat: number, hard = 5) => { const f = beat - Math.floor(beat); return Math.min(1, f / 0.07) * Math.exp(-f * hard); };
/** 4 拍のうちの、n 番目（0〜3）だけで打つ */
export const only = (beat: number, n: number, hard = 5) => (((Math.floor(beat) % 4) + 4) % 4 === n ? thump(beat, hard) : 0);
const hex = (v: number) => Math.round(clamp(v) * 255).toString(16).padStart(2, '0');
export const blend = (a: string, b: string, t: number) => { const [p, q] = [rgb(a), rgb(b)]; return `#${p.map((v, i) => hex(mix(v, q[i], t))).join('')}`; };
/** 枠を、まわりから k 倍にする（1 で、そのまま） */
export const swelled = (p: Pt[], f: Frame, k: number): [Pt[], Frame] => { const [x, y] = [f.x + f.w / 2, f.y + f.h / 2]; return [p.map(([a, b]): Pt => [x + (a - x) * k, y + (b - y) * k]), { ...f, x: x - f.w * k / 2, y: y - f.h * k / 2, w: f.w * k, h: f.h * k }]; };

/** 絵を描く道具と、どの場面にも出てくる兔 */
export function kit(renderer: WebGLRenderer, calm: boolean, small: boolean, acts: ReturnType<typeof plays<Egg, HifiWord>>) {
  const air = toonAir(), toon = toons(air), pg = page(renderer, air), star = hero(toon), shadows = new Scene(), shade = shadeMap(shadows, air), mid = new Vector3(), tip = new Vector3();
  let drawnOnce = false;
  const now: Now = { beat: 0, time: 0, dt: 0.016, clock: 0 }, spots = new Map<Egg, { x: number; y: number; r: number }>(), mouths = new Map<Egg, { x: number; y: number }>();
  return {
    renderer, air, toon, pg, star, calm, small, acts, now, spots, mouths,
    /** これから描く場面の、線の太さと網点（u の倍数）・1 色だけの街か・夜の深さ・縁の光 */
    dress({ line = 0.17, pitch = 0.45, mono = 0, night = 0, rim = null as null | [string, number], mist = null as null | [number, number] } = {}) { const u = pg.unit; air.line.value = Math.max(1.1, line * u); air.pitch.value = Math.max(4.4, pitch * u); air.mono.value = mono; air.night.value = night; if (rim) air.rim.value.set(...rgb(rim[0]), rim[1]); else air.rim.value.w = 0; air.mist.value.set(...(mist ?? [1e4, 1])); air.beat.value = now.beat; air.shadeOn.value = 0; if (!mono) air.heart.value.w = -1; },
    /** root の影を写しておく（このあと描く場面で使う）。スマホでは使わないが、1 度も描いていない影の絵を読む材質は、まるごと出てこないので、はじめに 1 度だけ描く */
    shade(root: Object3D, at: Vector3Tuple, reach: number) { if (small && drawnOnce) return; drawnOnce = true; const home = root.parent; shadows.add(root); shade.draw(renderer, mid.set(...at), reach); home?.add(root); },
    /** 兔に、決めの姿をとらせて、場面に入れる。tweak で、拍に合わせた動きを足す */
    act(name: PoseName | Act, scene: Scene, tweak?: (act: Act) => void) { const from = typeof name === 'string' ? POSES[name] : name, one: Act = { stance: { ...from.stance, hip: [...from.stance.hip] }, grip: from.grip && { ...from.grip }, turn: from.turn }; tweak?.(one); star.pose(one.stance, one.grip, now.beat, now.time); star.all.rotation.y = one.turn; if (star.all.parent !== scene) scene.add(star.all); star.all.position.set(0, 0, 0); star.all.updateMatrixWorld(); },
    /** 場面の中の点が、画布のどこに見えるか（直前に描いたカメラで） */
    seen(at: Vector3Tuple | Vector3, eye: PerspectiveCamera): Pt { if (at instanceof Vector3) tip.copy(at); else tip.set(...at); tip.project(eye); return [(tip.x + 1) / 2 * pg.wide, (1 - tip.y) / 2 * pg.high]; },
    /** 彩蛋の、押す所（画布の画素）と、話すものの頭の上（渡さなければ、押す所のすぐ上） */
    spot(egg: Egg, [x, y]: Pt, r: number, mouth: Pt = [x, y - r]) { spots.set(egg, { x, y, r }); mouths.set(egg, { x: mouth[0], y: mouth[1] }); },
    drop() { star.drop(); shade.drop(); toon.drop(); pg.drop(); },
  };
}
export type Kit = ReturnType<typeof kit>;

export const lens = (near = 0.1, far = 60) => new PerspectiveCamera(30, 1, near, far);
/** カメラを、枠に合わせる：from から to を見て、高さ tall・幅 wide が、必ず入る。low は、縦に長い枠で、もっと広く見えるときの、見る高さ */
export function fit(eye: PerspectiveCamera, from: Vector3Tuple, to: Vector3Tuple, tall: number, wide: number, f: Frame, roll = 0, low = to[1]) {
  const high = Math.max(tall, wide * f.h / f.w), y = mix(to[1], low, clamp(high / tall - 1)), far = Math.hypot(from[0] - to[0], from[1] - to[1], from[2] - to[2]); eye.position.set(from[0], from[1] + y - to[1], from[2]); eye.up.set(0, 1, 0); eye.lookAt(to[0], y, to[2]); eye.rotateZ(roll); eye.fov = 2 * Math.atan(high / 2 / far) * 180 / Math.PI; return high;
}
