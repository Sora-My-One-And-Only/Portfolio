import { BufferAttribute, BufferGeometry, Group, Mesh, type Material, PlaneGeometry, type ShaderMaterial, type Texture, type Vector3Tuple } from 'three';
import { shadowed } from '../doll';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { clay } from '../clay';
import { bit, fuse, lump } from '../parts';
import { rest } from '../../rest';
import { stuff } from '../stuff';
import { SEEN } from './air';
import { piece, stitch } from './kit';
import type { Looks } from './looks';
import { distance, type Lump, type V3, type Wrap } from './skin';
import type { Face } from './theatre';

/** 通りに置き去りになった物 1 つ。原点は、地面の上の、足もとのまんなか。表は手前（z が正） */
export interface Thing {
  all: Group; /** もちが、どう包むか */ wrap: Wrap; /** ページの四角と重ねる、正面の四角（m） */ face: Omit<Face, 'x'>;
  /** 絵を映す面 */ show?(map: Texture | null, much: number): void;
  /** 毎コマの動き。alive は、もちに含まれている度合い（0〜1） */ live?(alive: number, time: number): void;
  /** 名前の付いた部分を動かす（扉・受話器・品物。much は 0〜1） */ poke?(name: string, much: number): void;
  /** 押す所・画面の文字を置く所（通りの置き場から見た場所と、大きさ m） */ spots?: Record<string, { at: Vector3Tuple; r: number }>;
}
type Tint = Parameters<typeof piece>[1];
/** 角の丸い箱 1 つ */
export const box = (w: number, h: number, d: number, tint: Tint, at: Vector3Tuple, { gloss = 0.5, metal = 0, round, turn }: { gloss?: number; metal?: number; round?: number; turn?: Vector3Tuple } = {}) => piece(new RoundedBoxGeometry(w, h, d, (round ?? 0) > 0.045 ? 5 : 2, round ?? Math.min(w, h, d) * 0.24), tint, { at, ...(turn ? { turn } : {}) }, gloss, metal);
/** 殻のかたまり：角の丸い箱に、色を付けたもの。dent は、削る（車輪の入る所） */
export interface Bulk extends Lump { color: string; dent?: boolean; melt?: number }
/** 角の丸い箱どうしを溶け合わせた、継ぎ目のない殻（車体・屋根） */
export async function hull(bulks: Bulk[], cell: number, gloss: number, metal: number) {
  return lump(await clay(bulks.map(({ at, half, round, color, dent, melt = 0.10 }) => ({ a: at, box: half.map(v => Math.max(0.001, v - round)) as V3, r: round, color, dent, k: melt })), cell, rest), gloss, metal);
}
/** 殻にぴったり沿う、薄い板（窓・扉の飾り）。at は、横 u・縦 v（0〜1）から、板を当てる前の場所。dir の向きへ、殻に触れるまで寄せる */
export function patch(bulks: Bulk[], at: (u: number, v: number) => V3, dir: V3, tint: Tint, { gloss = 0.95, metal = 0, lift = 0.008, round = 0.16, wide = 14, high = 10 } = {}) {
  const far = distance({ lumps: bulks.filter(b => !b.dent), melt: 0.03 }), spot: number[] = [], index: number[] = [];
  for (let j = 0; j <= high; j++) for (let i = 0; i <= wide; i++) {
    // 角を丸める：四角の角を、内がわへ寄せる
    let [u, v] = [(i / wide) * 2 - 1, (j / high) * 2 - 1]; const over = Math.hypot(Math.max(0, Math.abs(u) - 1 + round), Math.max(0, Math.abs(v) - 1 + round * 1.6) / 1.6); if (over > round) { const k = round / over; u = Math.sign(u) * (1 - round + (Math.abs(u) - 1 + round) * k); v = Math.sign(v) * (1 - round * 1.6 + (Math.abs(v) - 1 + round * 1.6) * k); }
    const p = at((u + 1) / 2, (v + 1) / 2); for (let n = 0; n < 40; n++) { const gap = far(...p) - lift; p[0] += dir[0] * gap * 0.9; p[1] += dir[1] * gap * 0.9; p[2] += dir[2] * gap * 0.9; if (Math.abs(gap) < 0.0006) break; } spot.push(...p);
  }
  for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) { const a = j * (wide + 1) + i, [b, c, d] = [a + 1, a + wide + 1, a + wide + 2]; index.push(a, b, c, b, d, c); }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setIndex(index); one.computeVertexNormals();
  // 面を、寄せてきた側へ向ける
  const n = one.getAttribute('normal'); let out = 0; for (let i = 0; i < n.count; i++) out += n.getX(i) * dir[0] + n.getY(i) * dir[1] + n.getZ(i) * dir[2]; if (out > 0) { for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]]; one.setIndex(index); one.computeVertexNormals(); }
  return bit(one, tint, {}, gloss, metal);
}
/** 部品をまとめて、1 つの物にする */
export function put(home: Group, parts: BufferGeometry[], look: Material) { const one = shadowed(fuse(parts), look as ShaderMaterial); home.add(one); return one; }
/** 読めない字（scripts/scenes/kirby_town.py の GLYPHS と、同じ形）。横 0〜0.8・縦 0〜1.2 の中の、線の列 */
export const GLYPHS: [number, number][][][] = [[[[0, 1.2], [0, 0], [0.8, 0]], [[0.8, 1.2], [0.8, 0.6]]], [[[0.4, 1.2], [0.8, 0.7], [0.4, 0.2], [0, 0.7], [0.4, 1.2]], [[0.4, 0.2], [0.4, 0]]], [[[0, 1.2], [0.8, 1.2], [0, 0.5], [0.8, 0]]], [[[0, 0], [0, 0.8], [0.4, 1.2], [0.8, 0.8], [0.8, 0]], [[0, 0.45], [0.8, 0.45]]], [[[0, 1.2], [0.8, 1.2]], [[0.4, 1.2], [0.4, 0]], [[0, 0.55], [0.8, 0.55]]], [[[0.8, 1.2], [0, 0.9], [0, 0.2], [0.8, 0]], [[0.35, 0.6], [0.8, 0.6]]], [[[0, 0], [0.4, 1.2], [0.8, 0]]], [[[0, 1.2], [0, 0.6], [0.8, 0.6], [0.8, 0]], [[0.8, 1.2], [0.8, 1.05]]]];
/** 看板の字を、まんなかが at に来るように並べる。tall は字の高さ（m） */
export function word(list: number[], tall: number, tint: Tint, [x, y, z]: Vector3Tuple, thick = tall * 0.075, metal = 0, gloss = 0.4) {
  const k = tall / 1.2, step = tall * 0.98, parts: BufferGeometry[] = [];
  list.forEach((n, i) => { const x0 = x + (i - list.length / 2) * step + step * 0.12; for (const line of GLYPHS[n]) for (let j = 1; j < line.length; j++) { const [a, b] = [line[j - 1], line[j]]; parts.push(piece(stitch([x0 + a[0] * k, y + (a[1] - 0.6) * k, z], [x0 + b[0] * k, y + (b[1] - 0.6) * k, z], thick), tint, {}, gloss, metal)); } });
  return parts;
}
/** 絵を映す面：絵の比のまま、ぜんぶ見せる。まだ届いていない・消えている間は、暗い画面。sheet は、何枚もまとめた 1 枚の絵から、切り出して使うとき */
export function display(w: number, h: number, at: Vector3Tuple, bulge = 0, sheet = false) {
  const shape: BufferGeometry = new PlaneGeometry(w, h, 16, 10), p = shape.getAttribute('position'); for (let i = 0; i < p.count; i++) { const [x, y] = [p.getX(i) / w * 2, p.getY(i) / h * 2]; p.setZ(i, bulge * (1 - x * x) * (1 - y * y)); } shape.computeVertexNormals(); shape.setAttribute('color', new BufferAttribute(new Float32Array(p.count * 3).fill(1), 3));
  const own = { map_: { value: null as Texture | null }, much: { value: 0 }, fit: { value: [1, 1] } }, look = stuff({ own, head: `${SEEN} vec3 seen = vec3(0.0);`, paint: `metal = 0.0; gloss = 0.55; vec2 q = (vStuff - 0.5) * vec2(fit[0], fit[1]) + 0.5; float in_ = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0); vec3 art = textureGrad(map_, clamp(q, 0.0, 1.0), dFdx(vStuff) * vec2(fit[0], fit[1]), dFdy(vStuff) * vec2(fit[0], fit[1])).rgb; seen = seen_(art) * in_ * much; diffuseColor.rgb = vec3(0.010, 0.020, 0.026) * (1.0 - 0.9 * much);`, shine: 'lit += seen;' });
  look.envMapIntensity = 0; const mesh = new Mesh(shape, look); mesh.position.set(...at); mesh.receiveShadow = false;
  return { mesh, show(map: Texture | null, much: number) { own.much.value = map ? much : 0; if (own.map_.value !== map) { own.map_.value = map; const image = map?.image as { width: number; height: number } | undefined; if (image && !sheet) { const k = image.width / image.height / (w / h); own.fit.value = k > 1 ? [1, k] : [1 / k, 1]; } } }, drop() { shape.dispose(); look.dispose(); } };
}
export type { Looks };
