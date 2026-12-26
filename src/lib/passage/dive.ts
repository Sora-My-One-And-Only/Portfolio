import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
const vec3 INK = vec3(0.043, 0.051, 0.067), STEEL = vec3(0.115, 0.145, 0.175), SLATE = vec3(0.30, 0.41, 0.47), CREAM = vec3(0.95, 0.93, 0.87), YELLOW = vec3(1.0, 0.824, 0.10);
/** 奥から手前へ飛び去る、くさび形の線。内側の端がとがる。flow が増えると外へ流れ、span が 0 なら何も出ない */
float dash(float r, float a, float n, float seed, float flow, float span, out float luck) {
  float s = a * n, id = floor(s), f = abs(fract(s) - 0.5); luck = hash(vec2(id, seed));
  float lane = hash(vec2(id, seed + 4.0)), reach = span * (0.35 + 0.55 * hash(vec2(id, seed + 8.0))), at = fract(0.62 / r + flow * (0.7 + 0.6 * lane) + lane * 7.0);
  float wide = 0.30 * (0.35 + 0.65 * lane) * sqrt(max(0.0, 1.0 - at / max(reach, 0.001))), soft = pixel * n / (TAU * r);
  return step(0.52, luck) * step(at, reach) * smoothstep(wide + soft, wide - soft, f) * smoothstep(0.05, 0.22, r);
}
/** 星の線だけの、まっくらな道 */
vec3 tunnel(float r, float a, float flow, float span) {
  float l1, l2, d1 = dash(r, a, 74.0, 1.0, flow, span, l1), d2 = dash(r, a, 41.0, 21.0, flow * 1.5, span, l2);
  vec3 c = mix(INK, l1 > 0.86 ? YELLOW : l1 > 0.70 ? CREAM : SLATE, d1); return mix(c, l2 > 0.80 ? CREAM : l2 > 0.66 ? YELLOW : STEEL * 1.7, d2);
}
void main() {
  ${PLACE}
  vec2 q = p - hub.xy; float r = max(length(q), 0.004), a = atan(q.y, q.x) / TAU + 0.5, far = length(vec2(aspect, 1.0)) + length(hub.xy);
  // 着く：とがった光の形に、真ん中から破れて、向こうのページが見える。縁は黄色と白の刷り
  float s = a * 28.0, id = floor(s), f = abs(fract(s) - 0.5) * 2.0, edge = far * 3.1 * pow(arrive, 1.75) * (0.62 + 0.55 * hash(vec2(id, 2.0))) * (1.0 - 0.44 * f), lip = r - edge, cover = arrive > 0.0 ? smoothstep(-pixel, pixel, lip) : 1.0;
  if (arrive >= 1.0 || cover <= 0.0) { color = vec4(0.0); return; }
  // 刷る：八角の波が標志から広がり、通ったところの宇宙が、4 色の平らな刷り物になる
  float rush = max(0.0, time - 0.62), pull = 1.0 - 0.07 * ease(0.26, 0.60, time), size = pull * exp(5.6 * rush * rush), flow = rush < 0.5 ? 3.0 * rush * rush : 0.75 + 3.0 * (rush - 0.5);
  vec2 back = hub.xy + q / (pull * (1.0 + rush * 0.9)); vec3 raw = space(back); float l = luma(raw), w = max(fwidth(l), 0.002);
  vec3 flat4 = mix(mix(mix(INK, STEEL, smoothstep(-w, w, l - 0.040)), SLATE, smoothstep(-w, w, l - 0.170)), CREAM, smoothstep(-w, w, l - 0.460));
  vec2 k = abs(q); float oct = max(max(k.x, k.y), (k.x + k.y) * 0.7071), wave = time * 4.4 - oct, in1 = smoothstep(-pixel, pixel, wave);
  vec3 c = mix(raw, flat4, in1 * step(0.0001, time)); c = mix(c, YELLOW, in1 * smoothstep(0.075, 0.075 - pixel * 2.0, wave) * step(0.0001, time) * (1.0 - ease(0.35, 0.55, time)));
  // 跳ぶ：いちど引いてから、星が線にのび、標志はこちらへ飛んで、扇の形に欠けながら通りすぎる
  float jump = ease(0.60, 1.02, time); if (rush > 0.0) c = mix(c, tunnel(r, a, flow, min(1.0, rush * 2.4) * (1.0 - 0.75 * arrive)), jump);
  float lost = ease(1.25, 5.0, size), kept = step(lost, hash(vec2(floor(a * 90.0), 7.0)) * 0.98 + 0.01); if (size < 5.0) c = over(c, emblem(hub.xy + q / size) * kept);
  if (arrive > 0.0) { float band = 0.050 * (0.5 + r); c = mix(c, CREAM, smoothstep(band * 1.5 + pixel, band * 1.5 - pixel, lip)); c = mix(c, YELLOW, smoothstep(band + pixel, band - pixel, lip)); }
  color = vec4(c * cover, cover);
}`;

/**
 * HELLDIVERS 2：八角の波が標志から広がって、宇宙が、海報の平らな刷りに変わる。いちど引いて、星が線にのび、船は光より速く跳ぶ。
 * 着くと、とがった光の形に真ん中から破れて、目の前に、黄色い星と、吊るされた降下ポッドがある
 */
export const DIVE: Passage = { fragment: FRAGMENT, inside: 1.25, soonest: 1.65, opens: 0.95 };
