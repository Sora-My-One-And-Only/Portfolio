import { Color, Matrix4, type Texture, Vector3 } from 'three';
import { cloudy } from '../noise';

const turn = (yaw: number, up: number) => { const d = Math.PI / 180; return new Vector3(Math.sin(yaw * d) * Math.cos(up * d), Math.sin(up * d), -Math.cos(yaw * d) * Math.cos(up * d)); };
/** 月と、そのとなりの赤い星の向き（表紙の立ち位置から見た、右への角度と高さ）。縦長の画面では、標志のうしろに隠れないよう、低い所へ下ろす */
const [WIDE_NIGHT, SLIM_NIGHT] = [[turn(-1.5, 27), turn(-6.4, 23.8)], [turn(-9.4, 11.6), turn(-5.4, 8.6)]];
/** 朝日の向き */
export const SUN = turn(-15, 5);

/** 場面ぜんたいで分け合う値 */
export const light = {
  time: { value: 0 },
  /** 夜（0）から朝（1）へ */
  dawn: { value: 0 },
  /** 割れ目からもれる火の強さ */
  hot: { value: 0 },
  /** 火の色。作品を選ぶと、その作品の色に変わる */
  fire: { value: new Color('#ff7a2a') },
  /** 結晶が、まわりを照らす光の、出どころと強さ */
  glowAt: { value: new Vector3(0, 16, 0) }, glow: { value: 1 },
  /** うさぎの手の火：場所と強さ */
  torch: { value: new Vector3(0, -99, 0) }, torchOn: { value: 0 },
  /** 赤い星の、願いの強さ */
  wish: { value: 0 },
  moonAt: { value: WIDE_NIGHT[0] }, starAt: { value: WIDE_NIGHT[1] },
  /** 崖の上に落ちる影（lib/stage/sunlit）：光の来る向き・写した深さ・場所を読む行列・効き目 */
  sunWay: { value: new Vector3(0, 0.3, -1) }, shadeMap: { value: null as Texture | null }, shadeView: { value: new Matrix4() }, shadeOn: { value: 0 },
  /** 立体のもや。結晶の中を流れる光と、生地のむらに使う */
  grain: { value: cloudy() },
};
export const night = (slim: boolean) => { [light.moonAt.value, light.starAt.value] = slim ? SLIM_NIGHT : WIDE_NIGHT; };
const v3 = (v: Vector3) => `vec3(${v.toArray().map(x => x.toFixed(5)).join(', ')})`;

/** まわりの空の色。背景も、結晶に映る景色も、海のもやも、同じこの関数から取るので、つなぎ目が出ない */
export const SKY = `
uniform float time, dawn, hot, wish, glow, torchOn; uniform vec3 fire, glowAt, torch, moonAt, starAt;
#define MOON moonAt
#define STAR starAt
const vec3 SUN = ${v3(SUN)};
vec3 sky(vec3 d) {
  float up = max(0.0, d.y), low = exp(-up * 6.5), m = max(0.0, dot(d, MOON)), s = max(0.0, dot(d, SUN));
  vec3 night = mix(vec3(0.0030, 0.0062, 0.0155), vec3(0.021, 0.043, 0.074), low) + vec3(0.10, 0.17, 0.27) * (0.05 * pow(m, 5.0) + 0.16 * pow(m, 60.0));
  vec3 day = mix(vec3(0.095, 0.200, 0.360), vec3(0.62, 0.50, 0.42), exp(-up * 3.3)); day = mix(day, vec3(0.95, 0.60, 0.33), 0.75 * pow(s, 14.0)) + vec3(0.9, 0.52, 0.22) * pow(s, 90.0);
  return mix(night, day, dawn);
}
/** 結晶に映るときだけの、強い光：横の広い窓・細い光の筋・足もとの火 */
vec3 studio(vec3 d) {
  vec3 c = sky(d);
  float a = atan(d.x, -d.z), wide = smoothstep(0.42, 0.0, abs(a + 1.25)) * smoothstep(-0.25, 0.15, d.y) * smoothstep(0.98, 0.4, d.y);
  vec3 cold = mix(vec3(0.42, 0.74, 1.10), vec3(1.0, 0.86, 0.70), dawn);
  c += cold * (wide * 1.05 + (0.9 * smoothstep(0.055, 0.0, abs(a - 0.82)) + 0.7 * smoothstep(0.035, 0.0, abs(a - 1.95)) + 0.8 * smoothstep(0.05, 0.0, abs(a - 2.75)) + 0.5 * smoothstep(0.03, 0.0, abs(a + 2.3))) * smoothstep(-0.2, 0.25, d.y) + 0.8 * smoothstep(0.93, 0.99, d.y));
  c += fire * hot * (0.05 + 0.5 * glow * glow) * smoothstep(-0.1, -0.9, d.y);
  return c;
}
/** もや。遠いほど、低いほど、空の色に溶ける */
vec3 mist(vec3 c, vec3 at, float thick) {
  vec3 ray = at - cameraPosition; float far = length(ray), low = exp(-max(0.0, at.y + 1.2) * 0.30);
  float k = 1.0 - exp(-far * (0.0022 + 0.0075 * low) * thick); vec3 way = normalize(vec3(ray.x, max(0.02, ray.y * 0.4), ray.z));
  vec3 tone = sky(way) + mix(vec3(0.10, 0.20, 0.33), fire * 0.35, hot * 0.6) * glow * (1.0 - dawn) * 0.42 * exp(-length(at.xz) * 0.035);
  return mix(c, tone, k);
}`;

/** 明るい所を、映画のフィルムのように抑える曲線（film）と、その逆（unfilm）。作品の絵は、逆を先に掛けて、元の色のまま見せる */
export const FILM = `
vec3 film(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
vec3 unfilm(vec3 y) { y = min(y, 0.86); vec3 a = 2.51 - 2.43 * y, b = 0.59 * y - 0.03; return (b + sqrt(b * b + 0.56 * a * y)) / (2.0 * a); }
vec3 plain(vec3 s) { return pow(s, vec3(2.2)); }`;
