import { DataTexture, DataUtils, HalfFloatType, LinearFilter, type Object3D, RepeatWrapping, RGBAFormat } from 'three';
import { GAP, R } from '../../forest/view';
import { rest } from '../../rest';
import { clamp, mix, ramp } from '../maths';

/** 島の地図。x は横（m。まんなかが 0）、s は、表紙から島に沿って進んだ長さ（m。1 周で、もとへ戻る） */
export const LAP = Math.PI * 2 * R, /** 地図に描く横の広さ（片側。m） */ SPAN = 16, /** 海の面の高さ（m） */ SEA = -0.46, /** 川の面の高さ */ BROOK = -0.30;
/** 章 i の、文章の立つ線 */
export const chapterAt = (i: number) => i * GAP;
const wrap = (d: number) => d - LAP * Math.round(d / LAP), hill = (s: number, at: number, wide: number) => { const d = wrap(s - at) / wide; return Math.exp(-d * d * d * d); }, wave = (s: number, many: number, from = 0) => Math.sin((s / LAP) * Math.PI * 2 * many + from);
/** 道のまんなか。章の物をよけながら、島を 1 周する */
export const road = (s: number) => 1.1 * wave(s, 11, 0.6) + 0.7 * wave(s, 5, 2.0) + 4.4 * hill(s, chapterAt(0) + 6, 11) - 3.6 * hill(s, chapterAt(1) + 9, 8) + 0.6 * hill(s, chapterAt(2), 10);
const roadWide = (s: number) => 1.05 + 0.16 * wave(s, 23, 1.0);
/** 浜の、草の終わる所と、波打ちぎわ（右・左） */
const shore = (s: number) => {
  const bay = hill(s, chapterAt(4) + 5, 16), dock = hill(s, chapterAt(1) + 4, 11);
  return { right: 10.8 + 0.9 * wave(s, 7, 1.0) + 0.5 * wave(s, 19) - 4.4 * dock - 5.2 * bay, left: -(11.2 + 0.9 * wave(s, 9, 2.0) + 0.5 * wave(s, 17, 0.7)) + 1.5 * bay, sandRight: 2.3 + 0.4 * wave(s, 13) + 0.6 * dock + 9.0 * bay, sandLeft: 2.4 + 0.4 * wave(s, 11, 1.4) + 1.2 * bay };
};
/** 川。3 章目（作品）の手前を、島の右から左へ流れる */
export const RIVER = chapterAt(1) + GAP * 0.62; const riverMid = (x: number) => RIVER + 2.0 * Math.sin(x * 0.24 + 0.6) + 0.10 * x, riverWide = 2.3;
/** 広場・空き地：道とひと続きの、丸い土 [章の線からの場所（x, 奥）、半径（横, 奥）] */
const YARDS: [number, number, number, number][] = [[0, chapterAt(5) + 1.0, 7.4, 6.0], [-3.8, chapterAt(1) - 0.4, 5.2, 2.4]];
const lean = (f: (s: number) => number, s: number) => { const d = (f(s + 0.2) - f(s - 0.2)) / 0.4; return 1 / Math.sqrt(1 + d * d); };
/** その場所の、境目までの離れ（m）。path は道の外へ、sand は草の終わりから海へ、sea は波打ちぎわから沖へ、river は川岸から外へ向かって、正になる */
export function mapAt(x: number, s: number) {
  const now = shore(s), right = lean(v => shore(v).right, s), left = lean(v => shore(v).left, s), way = (Math.abs(x - road(s)) - roadWide(s)) * lean(road, s);
  const yard = Math.min(...YARDS.map(([a, b, rx, ry]) => { const [u, v] = [(x - a) / rx, wrap(s - b) / ry], l = Math.hypot(u, v); return (l - 1) * Math.min(rx, ry); })), h = Math.max(0, 1.4 - Math.abs(way - yard)) / 1.4;
  return { path: Math.min(way, yard) - h * h * 1.4 / 4, sand: Math.max((x - now.right + now.sandRight) * right, (now.left + now.sandLeft - x) * left), sea: Math.max((x - now.right) * right, (now.left - x) * left), river: Math.abs(wrap(s - riverMid(x))) - riverWide };
}
/** 地面の高さ（m）。草のうえが、ほぼ 0 */
export function heightAt(x: number, s: number, at = mapAt(x, s)) {
  const soft = 0.05 * Math.sin(x * 0.55 + s * 0.23) * Math.sin(s * 0.41 - x * 0.2) + 0.03 * Math.sin(x * 1.3 - s * 0.7), beach = ramp(-0.35, 0.25, at.sand), slope = mix(-0.10, SEA - 0.02, clamp(at.sand / Math.max(0.6, at.sand - at.sea - 0.9))), deep = at.sea > 0 ? SEA - 0.9 * ramp(0, 3.4, at.sea) : slope;
  let y = mix(soft * ramp(0, -1.2, at.path) * ramp(0, 1.0, Math.abs(at.path)), deep, beach); if (at.path < 0.1) y -= 0.035 * ramp(0.1, -0.12, at.path) * (1 - beach);
  const bank = ramp(0.55, -0.55, at.river); return mix(y, Math.min(y, -0.95), bank);
}
/** 島の上に、物を置く。x・s は地図の場所、turn は上から見た向き、up は、地面からの浮き。roll（島ぜんたいの入れ物）の中で使う */
export function stand<T extends Object3D>(one: T, x: number, s: number, turn = 0, up = 0, ground = heightAt(x, s)): T {
  const a = s / R, r = R + ground + up; one.position.set(x, r * Math.cos(a), -r * Math.sin(a)); one.rotation.set(-a, turn, 0, 'XYZ'); return one;
}
/** 境目までの離れを、絵 1 枚にしまう（R=道・G=草の終わり・B=波打ちぎわ・A=川。m のまま）。1 m が 4 画素でも、離れをならして読むので、境目はくっきりする。点が 17 万あるので、ときどき手を休めながら作る */
export async function chart() {
  const [w, h] = [SPAN * 2 * 4, 1312], map = new Uint16Array(w * h * 4);
  for (let j = 0; j < h; j++) { if (j % 200 === 199) await rest(); for (let i = 0; i < w; i++) { const at = mapAt(((i + 0.5) / w * 2 - 1) * SPAN, (j + 0.5) / h * LAP); [at.path, at.sand, at.sea, at.river].forEach((v, k) => { map[(j * w + i) * 4 + k] = DataUtils.toHalfFloat(clamp(v, -30, 30)); }); } }
  const one = new DataTexture(map, w, h, RGBAFormat, HalfFloatType); one.minFilter = one.magFilter = LinearFilter; one.wrapT = RepeatWrapping; one.needsUpdate = true; return one;
}
