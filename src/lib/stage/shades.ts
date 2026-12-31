import { Color } from 'three';

/** 色の道具。どの世界でも使える */
export const tint = (hex: string, k = 1) => new Color(hex).multiplyScalar(k);
/** シェーダーに書く色（光の強さに直した値） */
export const glsl = (hex: string, k = 1) => { const { r, g, b } = tint(hex, k); return `vec3(${r.toFixed(4)}, ${g.toFixed(4)}, ${b.toFixed(4)})`; };
/** 画面に映る色 c になる、光の強さ（lib/stage/glow の仕上げの、逆）。絵を、そのままの色で見せるときに使う */
export const TRUE = 'vec3 back(vec3 c) { vec3 y = pow(clamp(c, 0.0, 0.985), vec3(2.2)), a = 2.43 * y - 2.51, b = 0.59 * y - 0.03, d = 0.14 * y; return (-b - sqrt(max(b * b - 4.0 * a * d, 0.0))) / (2.0 * a); }';
