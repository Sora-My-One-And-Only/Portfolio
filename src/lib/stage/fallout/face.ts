import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three';
import { stuff } from '../stuff';
import { printed } from './print';

/**
 * 緑に光るブラウン管の、うさぎの顔（標志のテレビと同じ、ばってんの目と、2 本の前歯）。
 * q は、画面の真ん中を 0、縦の端を ±1 とした場所。look は目の向き、shut はまぶた（1 で閉じる）、grin は笑い方。返すのは、線の濃さ
 */
export const FACE = `
float barAt(vec2 p, vec2 a, vec2 b, float r) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0.0, 1.0)) - r; }
float faceAt(vec2 q, vec2 look, float shut, float grin) {
  float d = 9.0; vec2 e = vec2(abs(q.x - look.x * 0.12) - 0.52, q.y - 0.16 - look.y * 0.06); float w = 0.036;
  if (shut < 0.5) { float open = 1.0 - shut * 1.6; vec2 k = vec2(e.x, e.y / max(open, 0.2)); d = min(d, abs(length(k) - 0.265) - w); d = min(d, barAt(k, vec2(-0.105, -0.105), vec2(0.105, 0.105), w)); d = min(d, barAt(k, vec2(-0.105, 0.105), vec2(0.105, -0.105), w)); } else d = min(d, max(abs(length(e + vec2(0.0, 0.16)) - 0.26) - w, -e.y - 0.05));
  d = min(d, max(abs(length(e + vec2(0.0, 0.0)) - 0.42) - 0.028, 0.33 - e.y)); vec2 m = q - look * vec2(0.17, 0.07); d = min(d, max(m.y + 0.13 - abs(m.x) * 0.0, max(-0.205 - m.y, abs(m.x) - 0.055 - (m.y + 0.13) * 0.5)));
  vec2 s = m - vec2(0.0, 0.16 - grin * 0.10); float r = 0.56 - 0.10 * (1.0 - grin); d = min(d, max(abs(length(s) - r) - w, s.y + 0.30)); d = min(d, max(abs(abs(m.x) - 0.062) - 0.050, max(m.y + 0.415, -0.545 - m.y)));
  return d;
}`;
/** 光るブラウン管。いまも映っている。uv は、画面の左下が (0, 0)。wide は、画面の横 ÷ 縦 */
export function tubeLook(wide = 1.5) {
  const own = { look: { value: [0, 0] }, shut: { value: 0 }, grin: { value: 1 }, roll: { value: 0 }, beam: { value: 1 } };
  const uv = `vec2 uv_ = vSpot.xy / vec2(${(wide / 2).toFixed(3)}, 0.5); float slide = fract(roll); vec2 q = vec2(uv_.x * ${wide.toFixed(3)}, uv_.y + slide * 2.0); if (q.y > 1.0) q.y -= 2.0;`;
  const now = stuff({ own, head: FACE, paint: 'diffuseColor.rgb = vec3(0.004, 0.014, 0.010); gloss = 0.93; metal = 0.0;', shine: `${uv} float d = faceAt(q, look, shut, grin), w = fwidth(d) + 0.004, line = smoothstep(w, -w, d), halo = exp(-max(d, 0.0) * 7.0) * 0.20; vec2 e = abs(uv_); float rim = smoothstep(1.0, 0.72, max(e.x, e.y)); lit = vec3(0.16, 1.0, 0.46) * (line * 1.9 + halo + 0.045) * beam * rim;` });
  // 広告の絵では、細い線の顔だと、まわりの墨の線でつぶれる。丸い目と、三日月の口を、面で塗る
  return { own, now, ad: printed({ head: FACE, paint: `vec2 uv_ = vSpot.xy / vec2(${(wide / 2).toFixed(3)}, 0.5), q = vec2(uv_.x * ${wide.toFixed(3)}, uv_.y), e = vec2(abs(q.x) - 0.52, q.y - 0.18); vec3 pale = vec3(0.50, 0.90, 0.60), deep = vec3(0.030, 0.115, 0.095); float bars = min(barAt(e, vec2(-0.13), vec2(0.13), 0.05), barAt(e, vec2(-0.13, 0.13), vec2(0.13, -0.13), 0.05)), smile = max(length(q - vec2(0.0, -0.06)) - 0.56, 0.42 - length(q - vec2(0.0, 0.18))); smile = max(smile, q.y + 0.22); tint = length(e) < 0.33 ? (bars < 0.0 ? deep : pale) : smile < 0.0 ? pale : deep; gloss = 0.6;` }) };
}
/** 絵を 1 枚、画布から作る */
export const drawn = (one: HTMLCanvasElement) => { const map = new CanvasTexture(one); map.colorSpace = SRGBColorSpace; map.minFilter = LinearFilter; map.generateMipmaps = false; return map; };
