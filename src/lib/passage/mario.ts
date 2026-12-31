import flightUrl from '../../assets/scenes/mario/flight.webp?url';
import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

/** 帽子が S に降りる時刻と、1 文字ぶん跳ぶ長さ（秒）。A を蹴ってから画面の上へ抜けるまでと、頭の上から降ってくるところ、覆いきる時刻 */
const LANDS = 0.32, HOP = 0.235, LEAP = 0.36, FALLS = 1.24, INSIDE = 1.54;
const FRAGMENT = `${HEAD}
/** 帽子の絵：横に 5 コマ、縦に 4 段。0〜11 は 1 回り、12〜19 は、つばを上げて、中を見せていくところ */
uniform sampler2D hats;
const float LANDS = ${LANDS.toFixed(3)}, HOP = ${HOP.toFixed(3)}, LEAP = ${LEAP.toFixed(3)}, KICK = LANDS + HOP * 3.0, PI = 3.14159265;
/** 標志の絵の中での、S・O・R・A の真ん中・幅の半分・上の端（左上を 0、右下を 1 とする） */
const vec4 MID = vec4(0.166, 0.385, 0.597, 0.815), HALF = vec4(0.100, 0.107, 0.103, 0.112), TOPS = vec4(0.567, 0.575, 0.572, 0.567);
const float FOOT = 0.808;
const vec3 CREAM = vec3(1.0, 0.953, 0.855), FELT = vec3(0.700, 0.105, 0.060);

#define FROM vec2(-0.80 * aspect, 1.45)
vec2 onMark(vec2 p) { return (p - hub.xy) / hub.z * vec2(0.5, -0.5) + 0.5; }
vec2 offMark(vec2 s) { return hub.xy + (s - 0.5) * vec2(2.0, -2.0) * hub.z; }
/** 黒いボタンの目。r は半径。覗きこむように、縁だけが光る */
vec4 knob(vec2 d, float r, float px) {
  float l = length(d); if (l > r + px) return vec4(0.0); vec2 x = abs(turn(PI / 4.0) * d); float cross_ = min(max(x.x - r * 0.42, x.y - r * 0.10), max(x.y - r * 0.42, x.x - r * 0.10));
  vec3 c = mix(vec3(0.055, 0.050, 0.055), vec3(0.17, 0.16, 0.17), smoothstep(0.70, 0.82, l / r)) + 0.42 * smoothstep(0.10, 0.0, abs(l / r - 0.86)) * max(0.0, dot(d / max(l, 1e-5), vec2(-0.5, -0.86))) * vec3(1.0, 0.98, 0.95); c = mix(c, CREAM, smoothstep(px, -px, cross_)); return vec4(c, 1.0) * smoothstep(r + px, r - px, l);
}
/**
 * 目を覚ました標志：帽子が乗った字は、ぐっとつぶれて、目が開いて、ひとりで跳ねる。
 * 起きた字は、標志の絵から切り抜いて、1 文字ずつ重ねる（絵ごとゆがめると、隣の字や、下の札まで引きずるため）
 */
vec4 awake(vec2 p) {
  vec2 s = onMark(p); float px = pixel / hub.z * 0.5; vec4 c = emblem(p), one; float left = 1.0;
  for (int i = 0; i < 4; i++) if (time > LANDS + HOP * float(i) && abs(s.x - MID[i]) < HALF[i] && s.y > 0.556 && s.y < 0.818) left = 0.0;
  c *= left; if (abs(s.y - 0.66) > 0.24) return c;
  for (int i = 0; i < 4; i++) {
    float u = time - LANDS - HOP * float(i); if (u <= 0.0) break; float k = 1.0 - 0.30 * exp(-u * 9.0) * cos(u * 21.0), up = u < 0.09 ? 0.0 : 0.050 * max(0.0, sin((u - 0.09) / 0.27 * PI)) * step(u, 0.36);
    vec2 g = vec2(MID[i] + (s.x - MID[i]) * mix(1.0, k, 0.45), FOOT + (s.y + up - FOOT) / k); if (abs(g.x - MID[i]) > HALF[i] || g.y < 0.556 || g.y > 0.818) continue;
    one = emblem(offMark(g)); c = c * (1.0 - one.a) + one; float open = u < 0.05 ? 0.0 : 1.0 - exp(-(u - 0.05) * 13.0) * cos((u - 0.05) * 30.0);
    if (open > 0.02) { vec2 e = g - vec2(MID[i] + (i == 0 ? -0.004 : 0.0), 0.652); e.x = abs(e.x) - 0.046; one = knob(e, 0.029 * open, px); c = c * (1.0 - one.a) + one; }
  }
  return c;
}
/** 帽子の 1 コマ。d は、口の真ん中からの場所（1 が、コマの幅） */
vec4 frameOf(vec2 d, float i) { vec2 q = d * vec2(1.0, -1.0) + vec2(0.5, 0.628); if (min(q.x, q.y) < 0.004 || max(q.x, q.y) > 0.996) return vec4(0.0); return textureLod(hats, (vec2(mod(i, 5.0), floor(i / 5.0)) + q) / vec2(5.0, 4.0), 0.0); }
/** 時刻 t の帽子：場所（口の真ん中）・大きさ・傾き */
vec4 flight(float t) {
  float big = 0.42 * hub.z; vec2 a = offMark(vec2(MID.x, TOPS.x));
  if (t < LANDS) { float u = t / LANDS; return vec4(mix(FROM, a, vec2(u, u * u)), big, -0.34 * (1.0 - u)); }
  if (t < KICK) { float n = (t - LANDS) / HOP, u = fract(n); int i = int(n); vec2 b = offMark(vec2(MID[i], TOPS[i])), c = offMark(vec2(MID[i + 1], TOPS[i + 1])); return vec4(mix(b, c, u) + vec2(0.0, hub.z * 1.36 * u * (1.0 - u)), big, 0.34 * (0.5 - u)); }
  float u = (t - KICK) / LEAP; vec2 b = offMark(vec2(MID.w, TOPS.w)); return vec4(mix(b.x, 0.06 * aspect, u), b.y + (1.05 - b.y + big * 2.6) * (0.72 * u + 0.28 * u * u * u), big * (1.0 + 3.4 * pow(u, 1.4)), -0.16 * u);
}
vec4 cap(vec2 p, float t) {
  vec4 at = flight(t); if (t > KICK + LEAP) return vec4(0.0); vec2 d = turn(at.w) * (p - at.xy) / at.z; if (max(abs(d.x), abs(d.y)) > 1.0) return vec4(0.0);
  float n = (t - LANDS) / HOP, u = fract(n), squash = t < LANDS ? 1.0 : 1.0 - 0.24 * exp(-(t < KICK ? u * HOP : t - KICK) * 26.0); d.y /= squash; d.x *= mix(1.0, squash, 0.5);
  // 跳び上がるところは、手前で大きく見えるので、コマを混ぜない（白い丸が、二重に見えるため）
  if (t >= KICK) { float k = floor(11.0 * (t - KICK) / LEAP); return frameOf(d, k < 1.0 ? 0.0 : min(19.0, 11.0 + k)); }
  float i = 12.0 * fract(n + 4.0), low = floor(i); return mix(frameOf(d, low), frameOf(d, mod(low + 1.0, 12.0)), i - low);
}
/** 飛んできた跡：旅の地図の、点々の線。標志のうしろに引かれて、しばらくすると消える */
float trail(vec2 p, float t) {
  vec2 a = FROM, b = offMark(vec2(MID.x, TOPS.x)); float u = sqrt(clamp((a.y - p.y) / (a.y - b.y), 0.0, 1.0)), when = LANDS * u; if (when > t || u >= 1.0) return 0.0;
  float slope = (b.x - a.x) / max(1e-3, 2.0 * u * (a.y - b.y)), far = abs(p.x - mix(a.x, b.x, u)) / sqrt(1.0 + slope * slope), r = 0.0062, dash = fract((a.y - p.y) * 9.0); return smoothstep(r + pixel, r - pixel, far) * smoothstep(0.0, 0.10, dash) * smoothstep(0.60, 0.50, dash) * smoothstep(0.62, 0.20, t - when);
}
/**
 * かぶった帽子の中から見たところ。high は、目の高さから見た、帽子の口の高さ（目より上なら、つばの裏も見える）。
 * 頭のまわりを回る、半径 1 の壁を、まっすぐ前を向いて見ていると考える
 */
vec4 inside(vec2 p, float high, float lit) {
  const float EYE = 0.60; vec2 d = p * EYE; float far = sqrt(1.0 + d.x * d.x), a = atan(d.x), v = d.y / far - high, px = pixel * EYE;
  if (v < 0.0) {
    float reach = 1.0 + 0.46 * smoothstep(1.02, 0.30, abs(a)) + 0.008 * (noise(vec2(a * 330.0, 3.0)) - 0.5), rho = high > 0.0 ? high * far / max(d.y, 1e-4) : 99.0, rim = d.y - high * far / reach; if (high <= 0.0 || d.y <= 0.0 || rim < -0.10) return vec4(0.0);
    vec4 shadow = vec4(vec3(0.0), 0.26 * smoothstep(-0.10, 0.0, rim)); float k = clamp((rho - 1.0) / max(reach - 1.0, 1e-3), 0.0, 1.0); vec3 c = FELT * mix(0.34, 0.82, k) * (0.84 + 0.32 * fbm(vec2(a * 26.0, k * 9.0))) * (1.0 + 0.35 * smoothstep(0.90, 1.0, k)); float row = abs(k - 0.86) * (reach - 1.0) * high, dash = fract(a * 26.0); c *= 1.0 - 0.35 * smoothstep(0.020, 0.006, abs(row - 0.004)); c = mix(c, vec3(0.80, 0.30, 0.19) * (1.10 - 40.0 * row), 0.85 * smoothstep(0.009, 0.005, row) * smoothstep(0.34, 0.42, dash) * smoothstep(1.0, 0.92, dash));
    float cover = smoothstep(-px, px * 2.5, rim); return vec4(c, 1.0) * cover + shadow * (1.0 - cover);
  }
  vec3 c; float fold = sin(a * 9.0 + sin(a * 4.0) * 1.2);
  if (v < 0.175) { float r = v / 0.175; float worn = fbm(vec2(a * 7.0, v * 22.0)), row = abs(v - 0.148), dash = abs(fract(a * 21.0) - 0.5) * 2.0; c = vec3(0.300, 0.145, 0.078) * (0.58 + 0.42 * sin(r * PI)) * (1.0 + 0.10 * fold) * (0.72 + 0.56 * worn); c *= 1.0 - 0.45 * smoothstep(0.022, 0.006, abs(v - 0.143)); c = mix(c, vec3(0.60, 0.395, 0.195) * (1.16 - 46.0 * row), smoothstep(0.009, 0.006, row) * smoothstep(0.20, 0.30, dash)); float roll = v / 0.024; c = mix(FELT * (0.36 + 0.50 * sin(clamp(roll, 0.0, 1.0) * PI)) * (0.80 + 0.40 * noise(vec2(a * 190.0, v * 120.0))), c, smoothstep(0.020, 0.027, v)); c *= mix(0.62, 1.0, smoothstep(0.024, 0.052, v) + step(v, 0.022)); }
  else { vec2 g = vec2(a, v) * 92.0, f = abs(fract(g) - 0.5) * 2.0; float over_ = mod(floor(g.x) + floor(g.y), 2.0), fine = smoothstep(0.42, 0.16, px * 92.0); c = vec3(0.205, 0.050, 0.044) * (1.0 + fine * 0.42 * ((over_ > 0.5 ? 1.0 - f.y * f.y : 1.0 - f.x * f.x) - 0.62)) * (1.0 + 0.10 * fold * exp(-(v - 0.175) * 4.0)); c *= mix(0.55, 1.0, smoothstep(0.175, 0.30, v)); }
  // 布を透かして、外の明るさが、ほんのり赤く届く
  c += vec3(0.21, 0.045, 0.026) * exp(-(a * a * 1.6 + (v - 0.86) * (v - 0.86) * 2.2)) * (0.75 + 0.45 * lit); c *= 0.86 + 0.55 * lit * exp(-v * 3.0); return vec4(c, 1.0) * (high > 0.0 && abs(a) < 1.0 ? 1.0 : smoothstep(0.0, px * 1.5, v));
}
void main() {
  ${PLACE}
  vec4 under = vec4(0.0); float fall = clamp((time - ${FALLS.toFixed(2)}) / ${(INSIDE - FALLS - 0.02).toFixed(2)}, 0.0, 1.0), rest = max(0.0, time - ${(INSIDE - 0.02).toFixed(2)});
  if (time < ${INSIDE.toFixed(2)}) { vec3 far = space(p); if (time > 0.0 && time < LANDS + 0.7) far = mix(far, CREAM, 0.80 * trail(p, time)); under = vec4(over(over(far, awake(p)), cap(p, time)), 1.0); }
  if (fall <= 0.0) { color = under; return; }
  // 帽子は、こんどは見ている人の頭に乗る。持ち上げると、ページに着いている
  float lift = arrive * arrive * (2.4 - 1.4 * arrive), high = arrive > 0.0 ? mix(-0.82, 1.28, lift) : mix(1.28, -0.82, fall * fall) - 0.10 * exp(-rest * 9.0) * sin(min(rest, 0.5) * 20.0) + 0.012 * sin(rest * 5.0) * step(0.6, rest);
  vec4 hood = inside(turn(0.10 * sin(arrive * PI) - 0.05 * (1.0 - fall)) * p, high, smoothstep(-0.8, 0.1, high)); color = under * (1.0 - hood.a) + hood;
}`;

/** 飛ぶ帽子の絵。読み終わるまでは、何も見えない 1 点だけを置いておく */
function load(gl: WebGL2RenderingContext) {
  const hats = gl.createTexture(), image = new Image(); gl.bindTexture(gl.TEXTURE_2D, hats); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  image.onload = () => {
    if (gl.isContextLost()) return;
    gl.bindTexture(gl.TEXTURE_2D, hats); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
  };
  image.src = flightUrl; return { hats };
}

/**
 * スーパーマリオ オデッセイへ：赤い帽子が飛んできて、標志の S・O・R・A を、1 文字ずつ踏んでいく。踏まれた字は、ボタンの目を開けて、跳ねる。
 * 最後に大きく跳んで、こんどは、見ている人の頭に、すっぽりかぶさる。持ち上げると、旅の案内の紙が広がっている。帰りは、この逆
 */
export const MARIO: Passage = { fragment: FRAGMENT, inside: INSIDE, soonest: 1.66, opens: 0.9, load };
