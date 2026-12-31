import { Color } from 'three';

/** 部屋の寸法（m）。奥の壁が z = 0 で、手前が +z、床が y = 0、部屋の真ん中が x = 0。pitch は、隣の部屋までの間 */
export const ROOM = { wide: 5.9, high: 2.72, deep: 3.4, wall: 0.46, pitch: 6.36 } as const;
/** 窓の、外が見える所。縦横の比は、作品の絵と同じ */
export const PANE = { x: -1.15, y: 1.655, w: 2.70, h: 1.57 } as const;
/** 窓の下の、腰かけ */
export const SEAT = { high: 0.46, deep: 0.62, wide: 3.40 } as const;
/** カーテンの棒と、棒の高さ */
export const ROD = { y: 2.575, z: 0.115 } as const;
/** カメラから、奥の壁まで */
export const FAR = 7.2;

export const C = {
  cream: '#fbeee6', paint: '#f4e4dc', blush: '#f0b9bb', rose: '#e8436f', berry: '#d6245f', coral: '#e0503f', knit: '#e2512f', orange: '#ef7a34', lilac: '#b48fd0', denim: '#4f86bd', navy: '#2b3566', sky: '#8cc6ee',
  plum: '#4a1f4d', ink: '#3a1d3c', brass: '#d9b06a', fur: '#f6ebe4', white: '#fffaf5', wood: '#d9a566', honey: '#f0b83c',
} as const;
export const tint = (hex: string, k = 1) => new Color(hex).multiplyScalar(k);
/** 画面に映る色のまま（明るさを直さない） */
export const seen = (hex: string) => new Color(hex).convertLinearToSRGB();
/** シェーダーに書く色（光の強さに直した値） */
export const glsl = (hex: string, k = 1) => { const { r, g, b } = tint(hex, k); return `vec3(${r.toFixed(4)}, ${g.toFixed(4)}, ${b.toFixed(4)})`; };

/** 心の形：下の先が (0, 0)、上の縁が 1.1 ほど。負が内側。hearts は、互い違いに並べた模様（every m おき、size m） */
export const HEARTS = `float heart(vec2 p) { p.x = abs(p.x); if (p.x + p.y > 1.0) return length(p - vec2(0.25, 0.75)) - 0.35355; vec2 a = p - vec2(0.0, 1.0), b = p - 0.5 * max(p.x + p.y, 0.0); return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y); }
float hearts(vec2 q, float every, float size) { vec2 g = q / every; g.x += mod(floor(g.y), 2.0) * 0.5; vec2 f = (fract(g) - 0.5) * every / size + vec2(0.0, 0.55); float soft = clamp(length(vec2(length(dFdx(q)), length(dFdy(q)))) / size, 0.02, 0.8); return smoothstep(soft, -soft, heart(f)) * smoothstep(0.75, 0.3, soft); }`;
/** 画面に映る色 c になる、光の強さ（lib/stage/glow の仕上げの、逆）。絵を、そのままの色で見せるときに使う */
export const TRUE = `vec3 back(vec3 c) { vec3 y = pow(clamp(c, 0.0, 0.985), vec3(2.2)), a = 2.43 * y - 2.51, b = 0.59 * y - 0.03, d = 0.14 * y; return (-b - sqrt(max(b * b - 4.0 * a * d, 0.0))) / (2.0 * a); }`;
/** 画面の部品の場所（m）：真ん中と、幅・高さ */
export interface Spot { x: number; y: number; w: number; h: number }
