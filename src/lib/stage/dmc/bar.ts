import type { Dress } from '../skins';
import { per, worn } from '../skins';
import { stuff, unlit } from './look';

/**
 * ジュークボックスに映りこむ、夜の酒場：低い天井の灯り・奥の窓の冷たい光・赤いネオンのにじむ床。
 * 映りこみの部屋（撮影所）は粗く、平らなクロムが真っ黒になるので、向きから、その場で描く。bar(映る向き, ざらつき)
 */
const BAR = `
vec3 bar(vec3 r, float rough) {
  float side = atan(r.x, r.z), soft = 1.0 + rough * 9.0, a = (r.y - 0.15) / (0.085 * soft), b = (r.y + 0.24) / (0.11 * soft), c = (r.y - 0.58) / (0.050 * soft), d = (side + 0.62) / (0.16 * soft), e = (side - 0.95) / (0.10 * soft), fade = 1.0 / (1.0 + rough * 4.0);
  vec3 see = mix(mix(vec3(0.030, 0.014, 0.016), vec3(0.20, 0.17, 0.19), smoothstep(-0.75, -0.12, r.y)), vec3(0.020, 0.022, 0.032), smoothstep(-0.10, 0.02, r.y));
  see += vec3(0.58, 0.68, 0.90) * exp(-a * a) * (0.30 + 0.70 * smoothstep(-0.2, 0.7, sin(side * 6.0 + 0.9))) * fade;
  see += vec3(0.30, 0.040, 0.050) * exp(-b * b) * fade + vec3(3.4, 2.5, 1.5) * exp(-c * c) * smoothstep(0.1, 0.8, sin(side * 9.0 + 0.4)) * fade;
  return see + (vec3(2.6, 2.8, 3.3) * exp(-d * d) * smoothstep(-0.20, 0.02, r.y) * smoothstep(0.95, 0.55, r.y) + vec3(1.9, 0.14, 0.18) * exp(-e * e) * smoothstep(-0.5, -0.1, r.y)) * fade;
}`;
/** 面に映る分。金物は全部、塗りや樹脂は、縁ほど強く映る */
const MIRROR = 'vec3 out_ = normalize((vec4(normal, 0.0) * viewMatrix).xyz), see = normalize(vWorld - cameraPosition); float rim = 0.045 + 0.955 * pow(1.0 - clamp(-dot(see, out_), 0.0, 1.0), 5.0); lit += bar(reflect(see, out_), 1.0 - gloss) * mix(vec3(rim), diffuseColor.rgb, metal) * mix(gloss, 1.0, metal);';

/** クロムと、黒い樹脂・象牙色の鍵盤。金物らしさ（metal）が 1 の部品が、クロムになる */
export const chromed = (glow = '') => unlit(stuff({ head: BAR, paint: 'if (metal > 0.5) { metal = 1.0; gloss = max(gloss, 0.93); }', shine: `${MIRROR} ${glow}` }));
/** 外側の、深い赤の樹脂。中に、もやのような流れが見える */
export const lacquer = () => unlit(stuff({
  head: BAR, shine: MIRROR,
  paint: 'vec2 q = vSpot.xy; q += 0.16 * (vec2(n3(vec3(q * 2.6, 1.0)), n3(vec3(q * 2.6, 6.0))) - 0.5); float vein = n3(vec3(q.x * 3.0, q.y * 1.3, 3.0)) * 0.6 + n3(vec3(q.x * 13.0, q.y * 4.0, 7.0)) * 0.4; gloss = 0.94; metal = 0.0; diffuseColor.rgb *= 0.45 + 1.25 * smoothstep(0.25, 0.80, vein);',
}));
/** 下の前板：マホガニーの薄板を、まん中で左右対称に貼り合わせ、厚くニスを塗ったもの */
export const veneer = (wood: Dress) => unlit(stuff({
  own: worn('wood', wood), head: BAR, shine: MIRROR,
  paint: `vec2 q = vec2(abs(vSpot.x), vSpot.y); q += 0.11 * (vec2(n3(vec3(q * 3.1, 2.0)), n3(vec3(q * 3.1, 9.0))) - 0.5); vec3 art = texture2D(woodArt, q * ${per(wood)}).rgb * ${(wood.gain * 0.52).toFixed(3)}; diffuseColor.rgb = mix(vec3(dot(art, vec3(0.30, 0.55, 0.15))) * vec3(1.9, 0.62, 0.30), art, 0.45) * (0.62 + 0.76 * n3(vec3(q * 2.2, 4.0))) * (1.0 - 0.6 * smoothstep(0.012, 0.0, abs(vSpot.x))); gloss = 0.92; metal = 0.0;`,
}));
/** 音の出る格子の奥の、金糸を織りこんだ布。中の灯りが、上から漏れる */
export const speaker = () => stuff({
  paint: 'float px = fwidth(vSpot.x) * 420.0, near = clamp(1.6 - px, 0.0, 1.0), weave_ = 0.5 + 0.5 * sin(vSpot.x * 420.0) * sin(vSpot.y * 420.0); gloss = 0.12; metal = 0.0; diffuseColor.rgb *= mix(0.8, 0.45 + 0.9 * weave_, near);',
  shine: 'float far = smoothstep(0.02, 0.74, vSpot.y); lit += vec3(0.62, 0.20, 0.055) * (0.05 + 0.55 * far * far) * exp(-vSpot.x * vSpot.x * 1.1);',
});
