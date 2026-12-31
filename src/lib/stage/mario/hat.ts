import { Group, Mesh, type BufferGeometry, type Object3D, type Vector3Tuple } from 'three';
import { shadowed } from '../doll';
import { clamp, mix, ramp } from '../maths';
import { bit, fuse, lathe, leaf, loft } from '../parts';
import { peltOn } from '../pelt';
import { strip } from '../strip';
import { KIND } from '../weave';
import { piece, stitch, TAU, whole } from './kit';
import type { Dressed } from './looks';

const RED = '#a50f0a', DEEP = '#6e0705', CREAM = '#efe3cd';
/** 帽子の、かぶる口の半径。この輪が、載る物の頭に乗る（帽子の原点は、口の真ん中。前は +z） */
export const BRIM = 0.40;
/** 山の形：高さと、輪の広さ。前のほうが高く、後ろへ、くたっと下がる */
function crown(t: number, a: number): Vector3Tuple {
  const w = a * TAU, [c, s] = [Math.cos(w), Math.sin(w)], u = clamp(t), top = u < 0.42 ? 0.36 * Math.sin(u / 0.42 * Math.PI / 2) ** 1.15 + 0.03 * u : 0.373 + 0.627 * Math.sin((u - 0.42) / 0.58 * Math.PI / 2), wide = u < 0.42 ? mix(BRIM, 0.565, Math.sin(ramp(0, 0.42, u) * Math.PI / 2)) : 0.565 * Math.sqrt(Math.max(0, 1 - ((u - 0.42) / 0.58) ** 2.5));
  // 口のまわりの寄せひだと、8 枚はぎの縫い目
  const fold = Math.sin(w * 13 + Math.sin(w * 3) * 1.4) * 0.012 * ramp(0.02, 0.10, u) * ramp(0.46, 0.16, u), seam = -0.010 * Math.exp(-((Math.abs(((w / TAU * 8) % 1) - 0.5) - 0.5) ** 2) * 900) * ramp(0.10, 0.25, u) * ramp(1, 0.8, u), r = wide + fold + seam;
  // 前の高まりと、後ろの下がりは、てっぺんへ向けて消す（残すと、真ん中がとがる）
  const flat = u < 0.42 ? 1 : wide / 0.565; return [c * r, 0.03 + 0.44 * top + (0.12 * Math.max(0, s) * Math.sin(u * Math.PI * 0.62) - 0.05 * Math.max(0, -s) * u) * flat + 0.085 * (1 - flat * flat), s * r * 0.98 + 0.08 * Math.sin(u * Math.PI / 2)];
}
/** つば：前へ張り出し、真ん中が高く、両脇が垂れる */
const visor = (u: number, v: number): Vector3Tuple => { const w = mix(-1.16, 1.16, u), k = Math.cos(w * 1.32), far = BRIM * 0.97 + 0.33 * Math.sqrt(Math.max(0, 1 - (w / 1.17) ** 2)) * v; return [Math.sin(w) * far, 0.045 - v * v * 0.075 - 0.10 * (1 - k) * v + 0.012 * Math.sin(v * Math.PI), Math.cos(w) * far + 0.02]; };
/** 赤い毛織りの帽子と、かぶると飛び出す、うさぎの耳。いつでも本物で、刷られた姿にはならない（材料は、起き上がりきった press のもの） */
export function hat(looks: Dressed) {
  const all = new Group(), body = new Group(), cloth: BufferGeometry[] = [], hard: BufferGeometry[] = []; all.add(body);
  cloth.push(piece(loft(34, 72, crown), RED, {}, 0.1, KIND.wool), piece(lathe([[BRIM - 0.03, -0.045], [BRIM + 0.022, -0.045], [BRIM + 0.036, -0.03], [BRIM + 0.038, 0.035], [BRIM + 0.02, 0.055], [BRIM - 0.01, 0.05]], 64), DEEP, {}, 0.1, KIND.wool), piece(leaf(visor, 34, 12, 0.036), RED, {}, 0.1, KIND.wool));
  const top = crown(1, 0); cloth.push(piece(lathe([[0, -0.01], [0.062, -0.01], [0.066, 0.012], [0.045, 0.032], [0, 0.038]], 26), RED, { at: [top[0], top[1] + 0.004, top[2]] }, 0.1, KIND.wool));
  // 内側の裏地と、汗止めの革
  const lining = bit(whole(loft(18, 48, (t, a) => { const [x, y, z] = crown(t, a); return [x * 0.93, y - 0.035, z * 0.93]; }), true), '#350a09', {}, 0.12, KIND.canvas), sweat = piece(lathe([[BRIM - 0.035, 0.075], [BRIM - 0.018, 0.075], [BRIM - 0.018, -0.044], [BRIM - 0.035, -0.044], [BRIM - 0.035, 0.075]], 56), '#4a2413', {}, 0.3, KIND.leather);
  // 白い丸い布に、赤い糸で、ばつ
  const badge = new Group(); badge.position.set(0, 0.290, 0.624); badge.rotation.x = -0.46;
  const patch = [piece(lathe([[0, 0], [0.150, 0], [0.158, 0.008], [0.152, 0.020], [0.120, 0.027], [0, 0.031]], 48).rotateX(Math.PI / 2), CREAM, {}, 0.1, KIND.canvas)];
  for (let i = 0; i < 26; i++) { const w = i / 26 * TAU; patch.push(piece(lathe([[0, -0.012], [0.0042, -0.010], [0.0042, 0.010], [0, 0.012]], 6), '#d8c7a6', { at: [Math.cos(w) * 0.137, Math.sin(w) * 0.137, 0.025], turn: [0, 0, w + Math.PI / 2] }, 0.2)); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) patch.push(piece(stitch([-0.086, (i - 1) * 0.0125, 0.031], [0.086, (i - 1) * 0.0125, 0.031], 0.0095, 0.012), i % 2 ? '#a0110c' : '#b81a12', { turn: [0, 0, s * Math.PI / 4] }, 0.25));
  badge.add(shadowed(fuse(patch), looks.kit));
  // 縫い目の糸
  for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) { const a = i / 8 + 0.0, t = 0.24 + j * 0.062, [p, q] = [crown(t, a), crown(t + 0.03, a)]; for (const s of [-1, 1]) { const [w, d] = [a * TAU, s * 0.013]; hard.push(piece(loft(4, 5, (k, b) => { const r = 0.0028 * Math.sqrt(Math.max(0, 1 - (2 * k - 1) ** 4)), o = b * TAU; return [mix(p[0], q[0], k) - Math.sin(w) * d + Math.cos(o) * r, mix(p[1], q[1], k) + 0.009 + Math.sin(o) * r, mix(p[2], q[2], k) + Math.cos(w) * d]; }), '#d6513c', {}, 0.2)); } }
  const felt = shadowed(fuse(cloth), looks.felt); peltOn(felt, looks.nap); const nap = [...felt.children]; body.add(felt, shadowed(fuse([lining, sweat, ...hard]), looks.kit), badge);
  // 耳：両脇から飛び出して、垂れる
  const rows = 20, cols = 7, ears = [-1, 1].map(side => { const band = strip(rows, cols), skin = shadowed(band.shape, looks.ear); skin.frustumCulled = false; peltOn(skin, looks.down); skin.children.forEach(one => (one.frustumCulled = false)); all.add(skin); return { side, band, skin }; });
  let close = false, shades: Object3D[] = [];
  return {
    all, body, /** 目の前まで来たら、毛羽と、紙へ落とす影を消す（毛は、ひものように太く、影は、しみのように見えるため） */
    smooth(near: boolean) { if (near === close) return; close = near; nap.forEach(one => (one.visible = !near)); if (near) { shades = []; all.traverse(one => { if (one.layers.isEnabled(1)) shades.push(one); }); } shades.forEach(one => (near ? one.layers.disable(1) : one.layers.enable(1))); }, /** out は、耳の出ぐあい（0〜1 と少し）。sway は、左右への振れ、lift は、立ちあがり */
    ears(out: number, sway = 0, lift = 0) {
      for (const { side, band, skin } of ears) {
        skin.visible = out > 0.02; if (!skin.visible) continue;
        const long = 0.80 * out, root = [side * (BRIM - 0.02), 0.045, 0.13] as Vector3Tuple, bow = (t: number) => mix(0.50 + lift * 0.5, -1.30 + lift * 1.7, ramp(0.0, 0.66, t)) + side * sway * t;
        band.bend(root, long, (t, to) => { const w = bow(t); to.set(side * Math.cos(w), Math.sin(w), 0.24 + 0.10 * t); }, (t, to) => { const w = bow(t); to.set(-Math.sin(w), side * Math.cos(w), -side * 0.35); }, t => 0.285 * Math.min(1, out) * (0.42 + 0.58 * Math.sin(Math.min(1, t * 1.5 + 0.10) * Math.PI / 2)) * Math.sqrt(Math.max(0.004, 1 - Math.max(0, (t - 0.55) / 0.45) ** 2.2)), t => 0.034 * Math.sin(Math.PI * Math.min(1, t + 0.1)));
      }
    },
    drop() { all.traverse(one => { if (one instanceof Mesh) one.geometry.dispose(); }); },
  };
}
export type Hat = ReturnType<typeof hat>;
