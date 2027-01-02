import { type BufferAttribute, type BufferGeometry, type Color, PlaneGeometry } from 'three';
import { dice } from '../maths';
import { bit } from '../parts';
import { FLAME_Y, GAS, HALF, POST_X } from './gas';
import { stuff, unlit } from './look';

/** 窓 1 枚。uv は窓の中の場所（0〜1）、色は窓ごとの乱数（カーテンの開き・明るさ・向きのずれ） */
export function pane(x: number, y: number, wide: number, high: number, seed: number, shape: BufferGeometry = new PlaneGeometry(wide, high)): BufferGeometry {
  const inside = (shape.getAttribute('uv') as BufferAttribute).clone(), order = shape.index!, one = bit(shape, '#ffffff', { at: [x, y, 0.036] }), uv = one.getAttribute('uv'), tint = one.getAttribute('color');
  for (let i = 0; i < uv.count; i++) { const k = order.getX(i); uv.setXY(i, inside.getX(k), inside.getY(k)); tint.setXYZ(i, dice(seed, 11), dice(seed, 12), dice(seed, 13)); }
  return one;
}
/** 桟で分かれた、ガラス 1 枚ごとの番号（横 2 枚・縦 3 枚） */
const CELL = 'vec2 cell(vec2 u) { return vec2(step(0.5, u.x), u.y < 0.26 ? 0.0 : u.y < 0.60 ? 1.0 : 2.0); } vec2 toss(vec2 p, float k) { return fract(sin(vec2(dot(p, vec2(12.99, 78.23)), dot(p, vec2(39.35, 11.14))) + k * 91.7) * 43758.5); }';

/** 明かりの消えた窓。古いガラスは 1 枚ずつ少し傾いているので、空・向かいの家・ガス灯の映る所が、1 枚ごとにずれる */
export const darkPane = (low: Color, high: Color, glow: Color) => unlit(stuff({
  own: { low: { value: low }, high: { value: high }, glow: { value: glow } }, head: `${GAS}\n${CELL}`,
  // 中は暗い。いくつかの窓には、途中まで下ろした日よけが、うっすら見える
  paint: 'float blind = step(0.58, vColor.g) * step(1.0 - 0.6 * vColor.b, vStuff.y); diffuseColor.rgb = mix(vec3(0.006, 0.008, 0.011), vec3(0.034, 0.036, 0.038), blind); gloss = 0.86; metal = 0.0;',
  shine: `
    vec3 see = normalize(vSpot - cameraPosition), face = vFace; vec2 own = toss(cell(vStuff), vColor.r) - 0.5, wave = vec2(sin(vSpot.y * 7.0 + vColor.g * 9.0), sin(vSpot.z * 6.0 + vColor.b * 9.0)) * 0.004;
    vec3 n = normalize(face + vec3(0.0, own.x * 0.050 + wave.x, own.y * 0.060 + wave.y)), back = reflect(see, n); float side = sign(vSpot.x), edge = 0.09 + 0.91 * pow(1.0 - clamp(-dot(see, n), 0.0, 1.0), 5.0);
    float across = max(-side * back.x, 0.02), reach = vSpot.y + back.y * ${(HALF * 2).toFixed(1)} / across, open = smoothstep(9.2, 13.8, reach);
    vec3 house = mix(low * 0.35, low * 0.62, 0.5 + 0.5 * sin(reach * 2.1)), sky = mix(low, high, clamp(back.y * 1.4, 0.0, 1.0)) * 3.2;
    // 向かいのガス灯と、窓のすぐ前のガス灯
    vec3 lamps = vec3(0.0); for (int i = 0; i < 2; i++) { float s = i == 0 ? -side : side; vec3 hit = vSpot + back * ((side * vSpot.x - side * s * ${POST_X.toFixed(2)}) / across); vec4 dz = flames(s) - hit.z; float dy = ${FLAME_Y.toFixed(2)} - hit.y; vec4 off = dz * dz + dy * dy; lamps += dot(exp(-off * 22.0), vec4(6.5)) + dot(exp(-off * 1.4), vec4(0.16)); }
    lit += (mix(house, sky, open) + glow * lamps) * edge;`,
}));
/** 明かりのついた窓：左右に寄せたカーテンのひだと、天井の灯りで上ほど明るい部屋。ブラインドの下りた窓もある */
export const litPane = (warm: Color, power: number) => unlit(stuff({
  own: { warm: { value: warm } }, head: CELL,
  paint: 'diffuseColor.rgb = vec3(0.0); gloss = 0.5; metal = 0.0;',
  shine: `
    vec2 u = vStuff; vec3 r = vColor.rgb; float px = fwidth(u.x) * 46.0, drawn = mix(0.13, 0.40, r.x), inner = min(u.x, 1.0 - u.x), cloth = smoothstep(drawn + 0.02, drawn - 0.01, inner + 0.03 * (1.0 - u.y));
    float fold = 0.72 + 0.28 * sin(u.x * 46.0 + 2.0 * sin(u.x * 11.0 + r.y * 6.0)) * clamp(1.4 - px * 0.5, 0.0, 1.0), room = 0.50 + 0.85 * smoothstep(0.1, 1.0, u.y) * exp(-abs(u.x - 0.35 - 0.3 * r.y) * 1.6);
    float slat = 0.62 + 0.38 * smoothstep(0.18, 0.42, abs(fract(u.y * 22.0) - 0.5)), k = r.z > 0.66 ? slat * (0.62 + 0.5 * u.y) : mix(room, fold * 0.66 * (0.7 + 0.4 * u.y), cloth);
    lit += mix(warm * vec3(1.0, 0.86, 0.66), warm, k) * k * ${power.toFixed(2)} * (0.72 + 0.5 * r.y);`,
}));
