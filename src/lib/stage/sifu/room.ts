import { Mesh, PlaneGeometry, ShaderMaterial, type Group, type Vector3, type Vector3Tuple } from 'three';
import type { Egg } from '../../sifu/link';
import { bit } from '../parts';
import type { Shot } from './aim';
import type { Fighter } from './fighter';
import { BRUSH } from './look';

/** 出てくるもの：me は主役のうさぎ（1 匹を、どの章でも使い回す）、crew は、年の違う自分たち 5 匹 */
export interface Cast { me: Fighter; crew: Fighter[] }
/** 章の絵を描く直前に渡すもの。out は、次の章に塗りつぶされていく割合、at は、彩蛋の時計（始まっていなければ -1）、look は、指されている強さ */
export interface Beat { time: number; dt: number; out: number; slim: boolean; main: boolean; calm: boolean; at(egg: Egg): number; look(egg: Egg): number }
/** 章 1 つの、舞台 */
export interface Room {
  all: Group;
  /** 広い画面での枠（画面に対する割合：左・上・幅・高さ）と構え。縦に長い画面では、章ごとの帯の中に収める */
  wide: Shot & { pane: [number, number, number, number] }; slim: Shot;
  /** 影を写す範囲 */ shade: [Vector3, number];
  /** 彩蛋：押せる所と大きさ（m）・話す口もとの上 */ egg: Egg; spot: Vector3; r: number; mouth: Vector3;
  tick(beat: Beat): void;
}
/** 壁や床：1 枚の板 */
export function sheet(wide: number, high: number, look: ShaderMaterial, at: Vector3Tuple, lay = false) { const shape = bit(new PlaneGeometry(wide, high), '#ffffff'); if (lay) shape.rotateX(-Math.PI / 2); const one = new Mesh(shape, look); one.position.set(...at); return one; }
/** ゆっくり流れる、低いもや。tint は色、k は、場所ごとの違い */
export function drift(wide: number, high: number, tint: string, k: number, at: Vector3Tuple) {
  const now = { value: 0 }, look = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { now }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `precision highp float; varying vec2 vUv; uniform float now; ${BRUSH} void main() { float x = vUv.x * 4.0 + now * 0.05 + ${k.toFixed(1)}, m = 0.62 * n2(vec2(x, vUv.y * 1.8 + ${k.toFixed(1)})) + 0.38 * n2(vec2(x * 2.3 + now * 0.06, vUv.y * 4.0)); gl_FragColor = vec4(${tint}, smoothstep(0.30, 0.80, m) * smoothstep(0.0, 0.30, vUv.y) * smoothstep(1.0, 0.30, vUv.y) * smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x) * 0.62); }` }), one = new Mesh(new PlaneGeometry(wide, high), look);
  one.position.set(...at); return { one, tick(time: number) { now.value = time; } };
}
/** 窓の格子の形に射す日（0〜1）。at は真ん中、size は大きさ、lean は、斜めにずれる割合 */
export const lattice = (p: string, at: [number, number], size: [number, number], lean: number, cells: [number, number]) => `pane(${p}, vec2(${at.map(v => v.toFixed(2)).join(', ')}), vec2(${size.map(v => v.toFixed(2)).join(', ')}), ${lean.toFixed(2)}, vec2(${cells.map(v => v.toFixed(1)).join(', ')}))`;
export const PANE = 'float pane(vec2 p, vec2 at, vec2 size, float lean, vec2 cells) { p -= at; p.x += p.y * lean; vec2 q = p / size + 0.5, in_ = smoothstep(vec2(0.0), vec2(0.02), q) * smoothstep(vec2(1.0), vec2(0.98), q), g = abs(fract(q * cells) - 0.5) * 2.0; float w = 0.05 * (n2(p * 9.0) - 0.5); return in_.x * in_.y * smoothstep(0.90 + w, 0.80 + w, max(g.x, g.y)); }';
