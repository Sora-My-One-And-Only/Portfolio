import { type BufferGeometry, Color, Group, InstancedMesh, type Material, Matrix4, Mesh, PlaneGeometry, Vector3, type Vector3Tuple } from 'three';
import { shadowed } from '../doll';
import { fuse, lathe, slab, taper } from '../parts';
import { KIND } from '../weave';
import { eyes } from './eyes';
import { piece } from './kit';
import type { Dressed } from './looks';

const RED = '#b01910', DEEP = '#6d0c08', GOLD = '#c08a34', BEAM = 0.155, HEAD = 0.46, DEPTH = 0.40, /** 広告の紙のある深さ */ SHEET = 0.30;
/** 走る電球の、まわる速さ（1 秒に、いくつ分）と、ついている割合 */
const RUN = 5.2, NONE = new Vector3(0, 0, 0);
/**
 * 街角の、巻き取り式の広告箱。中の広告は、ページの要素（切らずに見せる作品の絵）で、箱の口は、向こうが透けたまま空いている。
 * 口の大きさは、絵の枠に合わせて fit で決める。口の真ん中が原点
 */
export function board(looks: Dressed, low = 1) {
  const all = new Group(), body = new Group(), head = new Group(), feet = [new Group(), new Group()]; all.add(body, ...feet); body.add(head);
  /** 横木と柱は、長さ 1 で作り、伸ばして使う。丸い角が伸びないよう、両端は別の部品にする */
  const bar = (tall: number, deep: number, round: number, tint: string, look: Material, gloss: number, metal = 0) => { const one = new Mesh(piece(slab(1, tall, deep, round), tint, {}, gloss, metal), look); one.castShadow = one.receiveShadow = true; body.add(one); return one; };
  const [top, foot, left, right] = [0, 1, 2, 3].map(() => bar(BEAM, DEPTH, 0.045, RED, looks.paint, 0.62)), lines = [0, 1, 2, 3, 4, 5, 6, 7].map(() => bar(0.024, 0.024, 0.010, GOLD, looks.kit, 0.62, KIND.steel)), crown = bar(HEAD, DEPTH * 0.82, 0.12, RED, looks.paint, 0.62), brow = [0, 1].map(() => bar(0.030, DEPTH * 0.90, 0.012, GOLD, looks.kit, 0.62, KIND.steel));
  // 四隅の、金の飾り
  const knobs = [0, 1, 2, 3].map(() => { const one = shadowed(fuse([piece(lathe([[0, -0.03], [0.090, -0.03], [0.094, 0.0], [0.070, 0.030], [0.040, 0.040], [0, 0.058]], 28), GOLD, { turn: [Math.PI / 2, 0, 0] }, 0.62, KIND.steel)]), looks.kit); body.add(one); return one; });
  // 足：金の脚と、赤い靴
  feet.forEach((one, i) => { const s = i ? 1 : -1; one.add(shadowed(fuse([piece(taper([[0, 0.02, 0], [0, -0.13, 0.01], [0, -0.25, 0.02]], () => 0.050, 8, 14), GOLD, {}, 0.62, KIND.steel)] as BufferGeometry[]), looks.kit), shadowed(fuse([piece(lathe([[0, 0], [0.118, 0], [0.128, 0.020], [0.122, 0.070], [0.080, 0.122], [0, 0.136]], 30), DEEP, { at: [s * 0.012, -0.345, 0.05], size: [1, 1, 1.42] }, 0.72)]), looks.paint)); });
  const look = eyes(looks, 0.125); head.add(look.all); look.place(0.33);
  // 電球：口のまわりを、ぐるりと走る
  const many = low < 1 ? 44 : 64, bulbs = new InstancedMesh(fuse([piece(lathe([[0, -0.020], [0.020, -0.018], [0.031, 0.006], [0.026, 0.028], [0, 0.038]], 14), '#ffffff', { turn: [Math.PI / 2, 0, 0] }, 0.85)]), looks.bulb, many), at = new Matrix4(), tone = new Color(); bulbs.frustumCulled = false; body.add(bulbs);
  // 紙より奥の、箱の内側は描かない（ページの絵を隠さないように）
  const hole = new Mesh(new PlaneGeometry(1, 1), looks.hole); hole.position.z = SHEET; hole.renderOrder = -1; body.add(hole);
  let [w, h] = [2.4, 1.35], spots: Vector3Tuple[] = [];
  const set = (one: Mesh, x: number, y: number, z: number, long: number, up = false) => { one.position.set(x, y, z); one.scale.set(long, 1, 1); one.rotation.z = up ? Math.PI / 2 : 0; };
  const me = {
    all, body, head, look, feet, /** 帽子の載る所 */ seat: { at: [0, 0, 0] as Vector3Tuple, lean: -0.12 }, /** 口の四隅（左上・右上・右下・左下） */ corners: [] as Vector3Tuple[],
    /** 口の広さ（この世界の単位）に合わせる */
    fit(wide: number, high: number) {
      [w, h] = [wide, high]; hole.scale.set(w + 0.02, h + 0.02, 1); me.corners = [[-w / 2, h / 2, SHEET], [w / 2, h / 2, SHEET], [w / 2, -h / 2, SHEET], [-w / 2, -h / 2, SHEET]]; const [ow, y, x] = [w + BEAM * 2, h / 2 + BEAM / 2, w / 2 + BEAM / 2], front = DEPTH / 2;
      set(top, 0, y, front, ow); set(foot, 0, -y, front, ow); set(left, -x, 0, front, h + BEAM, true); set(right, x, 0, front, h + BEAM, true);
      const z = DEPTH + 0.004; lines.forEach((one, i) => { const out = i < 4, d = out ? BEAM - 0.020 : 0.014, [a, b] = [w / 2 + d, h / 2 + d]; if (i % 4 < 2) set(one, 0, i % 4 ? b : -b, z, a * 2 + 0.02); else set(one, i % 4 > 2 ? a : -a, 0, z, b * 2 + 0.02, true); });
      const cw = Math.min(ow * 0.62, 1.75); set(crown, 0, h / 2 + BEAM + HEAD / 2 - 0.03, front, cw); brow.forEach((one, i) => set(one, 0, h / 2 + BEAM + (i ? HEAD - 0.035 : 0.004), front, cw + (i ? -0.20 : 0.08)));
      knobs.forEach((one, i) => one.position.set((i % 2 ? 1 : -1) * x, (i > 1 ? 1 : -1) * y, DEPTH + 0.02)); head.position.set(0, h / 2 + BEAM + HEAD / 2 - 0.045, DEPTH * 0.91 + 0.004); me.seat.at = [0, h / 2 + BEAM + HEAD - 0.055, front]; feet.forEach((one, i) => one.position.set((i ? 1 : -1) * w * 0.30, -h / 2 - BEAM + 0.01, front));
      const long = 2 * (w + h) + BEAM * 4; spots = Array.from({ length: many }, (_, i) => { let d = i / many * long; const [a, b] = [w + BEAM, h + BEAM]; if (d < a) return [-a / 2 + d, b / 2, z + 0.016]; d -= a; if (d < b) return [a / 2, b / 2 - d, z + 0.016]; d -= b; if (d < a) return [a / 2 - d, -b / 2, z + 0.016]; d -= a; return [-a / 2, -b / 2 + d, z + 0.016]; });
      spots.forEach(([a, b, c], i) => { const near = Math.min(...[-1, 1].flatMap(s => [-1, 1].map(t => Math.hypot(a - s * x, b - t * y)))); at.makeTranslation(a, b, c); if (near < 0.085) at.scale(NONE); bulbs.setMatrixAt(i, at); }); bulbs.instanceMatrix.needsUpdate = true;
    },
    /** 電球を走らせる。lit は、明るさ（刷られているあいだは、すこしだけ） */
    run(time: number, lit: number) { for (let i = 0; i < many; i++) { const k = 0.5 + 0.5 * Math.cos(((i - time * RUN) % 4) / 4 * Math.PI * 2), on = 0.34 + 0.66 * k * k; tone.setRGB(1, 0.70, 0.30).multiplyScalar(0.30 + on * lit * 0.62); bulbs.setColorAt(i, tone); } bulbs.instanceColor!.needsUpdate = true; },
    /** 足踏み。k は 0〜1 と、くり返す調子 */
    step(k: number) { feet.forEach((one, i) => { one.position.y = -h / 2 - BEAM + 0.01 + Math.max(0, Math.sin(k * Math.PI * 2 + i * Math.PI)) * 0.07; }); },
  };
  me.fit(w, h); me.run(0, 0.5); return me;
}
