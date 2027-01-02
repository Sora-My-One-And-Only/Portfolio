import { tone } from './look';

/** 塗りと、波板の GLSL（stuff の paint に入れる）。壁と、ページの切り替えで打ちつけられる板（slats）を、同じ見た目にする */

/** 塗った板の、塗りのはげ方。濃い木目の筋と、角から先にはげて、松の地の色が出る。grain7 は、木目の明るさ（平均が 1）、across は、板の真ん中からの遠さ（m）、bald は、0（塗りのまま）〜1（木のまま）。板の幅の半分は、metal に入れて渡してある */
const WORN = `float across = fract(vLay.y + 0.5) - 0.5, edge7 = metal - abs(across); metal = 0.0; float grain7 = dot(raw, vec3(1.11, 2.04, 0.56)), worn = 0.55 * n3(vec3(vLay.x * 1.6, vLay.y * 5.0, 3.0) * 2.0) + 0.45 * n3(vec3(vLay.x * 5.0, vLay.y * 22.0, 9.0)) + 0.34 * (0.95 - grain7) + 0.20 * smoothstep(0.014, 0.0, edge7);`;
/** ばってんと、垂れた塗りの、黄色 */
export const YOLK = `vec3(${tone('#ffce2b')})`;
/** くすんだ、緑がかった黄色に塗った板。釘のまわりは、さびがにじむ（rust は、釘までの距離の式。m）。over は、さびの下に重ねる塗り */
export const olive = (rust: string, over = '') => `${WORN} float bald = smoothstep(0.54, 0.62, worn), rust = ${rust}; base = mix(vec3(${tone('#9a8c4f')}) * (0.30 + 0.70 * grain7), raw * vec3(0.84, 0.90, 0.80), bald) * vTint; gloss = mix(gloss, 0.10, bald); ${over} base *= mix(vec3(1.0), vec3(0.42, 0.25, 0.14), 0.8 * smoothstep(0.026, 0.006, rust)); base *= 1.0 - 0.35 * smoothstep(0.010, 0.0, edge7);`;
/** 刷毛で黄色く塗った板。刷毛の跡の薄い所は、木が透ける */
export const YELLOW = `${WORN} float brush = n3(vec3(vLay.x * 2.2, vLay.y * 150.0, 21.0)), bald = smoothstep(0.60, 0.68, worn + 0.16 * (brush - 0.5)); base = mix(${YOLK} * (0.56 + 0.62 * brush) * (0.45 + 0.55 * grain7), raw, bald) * vTint; gloss = mix(gloss, 0.10, bald); n = normalize(n + vec3(-vTurn.y, vTurn.x, 0.0) * 0.30 * (brush - 0.5) * step(0.5, abs(rest.z))); base *= 1.0 - 0.30 * smoothstep(0.008, 0.0, edge7);`;
/** 赤く塗った鉄の押さえ。角と高い所は、すれて、鉄の色が出る */
export const RED = `float worn = smoothstep(0.66, 0.80, high + 0.30 * (g - 0.5)); base = mix(vTint * (0.66 + 0.5 * high), vec3(0.20, 0.21, 0.22), worn * 0.8); metal = mix(0.0, 0.7, worn); gloss = 0.34;`;
/** 波板：山と谷が、縦に並ぶ */
export const WAVY = `float u = fract(vSpot.x / 0.152), soft7 = max(0.02, fwidth(vSpot.x) / 0.152), down = smoothstep(0.36 - soft7, 0.36, u) * smoothstep(0.50 + soft7, 0.50, u), up = smoothstep(0.86 - soft7, 0.86, u) * smoothstep(1.0, 1.0 - soft7, u); n = normalize(n + vec3(down - up, 0.0, 0.0) * 1.1); base *= 1.0 - 0.38 * (smoothstep(0.36, 0.50, u) - smoothstep(0.86, 1.0, u));`;
