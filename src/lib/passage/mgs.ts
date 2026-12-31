import kraftUrl from '../../assets/surfaces/gpt/card-kraft-base.webp';
import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

/** 見ている人が、箱をかぶりきって、宇宙がのぞき穴の中にしか見えなくなる時刻 */
const INSIDE = 1.50;
const FRAGMENT = `${HEAD}
uniform sampler2D kraft;
const float INSIDE = ${INSIDE.toFixed(2)}, EYE = 3.2, GAIN = 0.884;
const vec3 RED = vec3(0.66, 0.10, 0.08);
/** 段ボールの紙（明るさは、足し算のできる目盛り）。wide は、1 画素が、絵の何割にあたるか */
vec3 paper(vec2 q, float wide) { return pow(textureLod(kraft, q, max(0.0, log2(wide * 1024.0))).rgb, vec3(2.2)); }
/** 画面の明るさに直す */
vec3 seen(vec3 c) { c = clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0); return pow(c, vec3(1.0 / 2.2)); }
float pill(vec2 p, float w, float r) { return length(vec2(max(abs(p.x) - w, 0.0), p.y)) - r; }
float bar(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0)); }
float cross_(vec2 p, float r) { p = abs(p); return length(p - vec2(min(p.x + p.y, r) * 0.5)); }
/** 刷ってある、うさぎの顔（耳 2 本と、丸い顔） */
float rabbit(vec2 p) { p.x = abs(p.x); float ear = length((turn(-0.16) * (p - vec2(0.052, 0.120))) / vec2(0.036, 0.095)); return min(length(p / vec2(1.12, 1.0)) - 0.105, (ear - 1.0) * 0.036); }
float slam(float a, float b, float x) { float k = clamp((x - a) / (b - a), 0.0, 1.0); return k * k * (0.35 + 0.65 * k); }

/** 標志にかぶさる箱。空から落ちてきて、中で目を開け、標志ごと跳び上がっていく。a は、箱の濃さ */
vec4 box(vec2 p, float t) {
  float S = hub.z, fall = slam(0.0, 0.32, t), off = clamp((t - 0.94) / 0.26, 0.0, 1.0), after = max(0.0, t - 0.32), hop = 0.11 * S * exp(-after * 9.0) * abs(sin(after * 17.0)), crouch = 0.07 * ease(0.82, 0.93, t) * (1.0 - ease(0.94, 0.99, t));
  vec3 b = vec3(0.90, 0.88 - crouch, 0.80) * S, mid = vec3(hub.x, hub.y + (1.0 - fall) * (2.5 - hub.y) + hop - crouch * S + off * off * 3.1, 0.0);
  float yaw = 0.40 - 1.5 * (1.0 - fall) + 0.09 * exp(-max(0.0, t - 0.44) * 6.0) * sin((t - 0.44) * 38.0) * step(0.44, t) + 1.4 * off * off, roll = 0.16 * (1.0 - fall) + 0.05 * exp(-after * 8.0) * sin(after * 22.0) - 0.12 * off;
  vec3 o = vec3(0.0, 0.0, EYE) - mid, d = vec3(p, -EYE); o.xy = turn(roll) * o.xy; d.xy = turn(roll) * d.xy; o.xz = turn(-yaw) * o.xz; d.xz = turn(-yaw) * d.xz;
  vec3 u = (-sign(d) * b - o) / d, v = (sign(d) * b - o) / d; float near = max(max(u.x, u.y), u.z), far = min(min(v.x, v.y), v.z), gap = far - near, a = clamp(gap / max(fwidth(gap), 1e-5) + 0.5, 0.0, 1.0); if (gap < 0.0) return vec4(0.0);
  vec3 h = o + d * near; bool below = near == u.y; if (below) h = o + d * far;
  bool front = abs(abs(h.z) - b.z) < abs(abs(h.x) - b.x); vec2 q = (front ? vec2(h.x * sign(h.z), h.y) : vec2(-h.z * sign(h.x), h.y)) / S; float px = pixel / S * 1.2, top = b.y / S;
  vec3 c = paper(q * 0.62 + (front ? 0.13 : 0.57), px * 0.62) * vec3(0.62, 0.58, 0.52); c *= 0.93 + 0.07 * sin(q.x * 120.0) * smoothstep(0.02, 0.004, px);
  if (below) return vec4(seen(c * 0.10), 1.0) * a;
  // 赤い帯・持ち手の穴・刷った印
  float line = 0.52 + 0.012 * sin(q.x * 9.0 + (front ? 0.0 : 2.0)), band = max(line - q.y, q.y - line - 0.20); c = mix(c, RED * (0.74 + 0.26 * sin(q.y * 46.0 + q.x * 5.0)), smoothstep(px, -px, band)); c *= 1.0 - 0.35 * smoothstep(0.05, 0.0, band) * smoothstep(-px, px, band);
  if (front) { float ink = min(rabbit(q - vec2(0.0, -0.46)), 9.0); c *= mix(1.0, 0.30, smoothstep(px, -px, ink) * 0.86); for (int i = 0; i < 2; i++) { vec2 r = q - vec2(-0.66 + 0.13 * float(i), -0.66); float up = min(bar(r, vec2(0.0, -0.07), vec2(0.0, 0.06)), bar(vec2(abs(r.x), r.y), vec2(0.0, 0.07), vec2(0.045, 0.02))) - 0.010; c *= mix(1.0, 0.34, smoothstep(px, -px, up)); }
    float slot = pill(q - vec2(0.0, 0.12), 0.205, 0.088), open = ease(0.46, 0.52, t); c *= 1.0 + 0.5 * smoothstep(0.018, 0.0, abs(slot - 0.008)); c = mix(c, vec3(0.004), smoothstep(px, -px, slot)); if (slot < 0.0) { float look = 0.030 * (ease(0.60, 0.64, t) - ease(0.72, 0.76, t) * 2.0 + ease(0.84, 0.88, t)); vec2 e = q - vec2(look, 0.12); e.y /= max(open, 0.05); float l = cross_(e + vec2(0.105, 0.0), 0.075) - 0.013, r = cross_(e - vec2(0.105, 0.0), 0.075) - 0.013; c = mix(c, vec3(1.3, 0.10, 0.08), smoothstep(px, -px, l) * open); c = mix(c, vec3(0.95, 0.94, 0.90), smoothstep(px, -px, r) * open); } }
  else { float x = cross_(q - vec2(0.02, -0.16), 0.36) - 0.030 - 0.012 * noise(q * 26.0); c = mix(c, RED * 0.72, smoothstep(px * 2.0, -px * 2.0, x) * 0.88); }
  // 角の光と、下の切り口
  float side = (front ? b.x : b.z) / S - abs(q.x); c *= 1.0 + 0.55 * smoothstep(0.012, 0.0, side); c = mix(c, vec3(0.62, 0.44, 0.24) * (0.55 + 0.45 * step(0.0, sin(q.x * 150.0))), smoothstep(0.018 + px, 0.018, q.y + top)); c *= (front ? 1.10 : 0.40) * (0.86 + 0.36 * q.y - 0.16 * q.x); return vec4(seen(c), 1.0) * a;
}
/** 気づいた印。箱の上で、ぽんと跳ねる */
vec4 alert(vec2 p, float t) {
  float k = clamp((t - 0.54) / 0.09, 0.0, 1.0), gone = ease(0.86, 0.94, t), s = hub.z * 0.225 * (k + 0.34 * sin(k * 3.14159)) * (1.0 - gone); if (s < 0.004) return vec4(0.0);
  vec2 q = turn(-0.10) * (p - hub.xy - vec2(hub.z * 0.06, hub.z * 1.27)) / s; float w = mix(0.13, 0.22, clamp(q.y * 0.6 + 0.4, 0.0, 1.0)), d = min(max(abs(q.x) - w, max(-0.22 - q.y, q.y - 0.92)), length(q + vec2(0.0, 0.55)) - 0.19), px = pixel / s; float a = smoothstep(px, -px, d), glow = exp(-max(d, 0.0) * 5.0) * 0.30; return vec4(vec3(1.0, 0.16, 0.12) * (a + glow), a);
}

/** のぞき穴の向こう：歩くうちに、宇宙が、夕暮れの谷に替わる */
float ridge(float x, float n) { return (noise(vec2(x * 1.7, n)) * 0.62 + noise(vec2(x * 4.9, n + 5.0)) * 0.26 + noise(vec2(x * 13.0, n + 9.0)) * 0.12) - 0.5; }
vec3 valley(vec2 p, float walk) {
  vec3 c = mix(vec3(0.90, 0.56, 0.32), vec3(0.40, 0.24, 0.33), smoothstep(-0.10, 0.42, p.y)); c = mix(c, vec3(0.09, 0.11, 0.22), smoothstep(0.30, 1.0, p.y)); float x = p.x + walk * 0.05; c = mix(c, vec3(0.27, 0.25, 0.31), smoothstep(pixel, -pixel, p.y - 0.12 - 0.34 * ridge(x, 1.0))); x += walk * 0.09; c = mix(c, vec3(0.16, 0.14, 0.17), smoothstep(pixel, -pixel, p.y + 0.06 - 0.26 * ridge(x, 4.0)));
  vec2 l = p - vec2(aspect * 0.34 - walk * 0.10, 0.10); c += vec3(0.85, 0.93, 1.0) * (0.9 * exp(-dot(l, l) * 160.0) + 0.16 * exp(-length(l) * 7.0)); x += walk * 0.24; return mix(c, vec3(0.055, 0.045, 0.045), smoothstep(pixel, -pixel, p.y + 0.30 - 0.20 * ridge(x, 8.0)));
}
/** かぶった箱の内側（ページの、章が替わるときの箱 lib/stage/mgs/inside と同じ形・同じ光）。edge は、下の縁までの高さ、hole は、穴の濃さ */
vec3 hood(vec2 p, float k, vec3 sway, out float edge, out float hole) {
  const float HALF = 0.33, UP = 0.292, LONG = 0.1023, ROUND = 0.0442, NEAR = 0.30; float wide = min(0.3445, 0.262 * aspect), low = mix(-UP, wide / aspect + 0.10, k), px = pixel * wide / aspect; p = turn(-sway.z) * (p / aspect * wide) - sway.xy; float side = abs(p.x) / HALF, d, dim, rim, up = low + UP; vec2 at;
  if (side <= 1.0) { edge = p.y - low; at = vec2(p.x, p.y - up); d = pill(at, LONG, ROUND); dim = 1.0; rim = abs(edge) < 0.005 ? 1.0 : 0.0; } else { float y = p.y / side, z = NEAR / side; edge = y - low; y -= up; at = vec2(z + 0.4, y); dim = 0.42; d = length(vec2(HALF - LONG, y)) + (NEAR - z) * 1.2; rim = abs(edge) < 0.005 / side ? 1.0 : 0.0; }
  hole = side <= 1.0 ? smoothstep(px, -px, d) : 0.0; float light = 0.020 + 0.60 * exp(-max(d, 0.0) / 0.052) + 0.105 * exp(-max(d, 0.0) / 0.20); light *= dim * (0.94 + 0.06 * sin(at.x * 900.0) * smoothstep(0.003, 0.0008, px)); light += 0.10 * exp(-max(edge, 0.0) / 0.035) * smoothstep(-UP, -UP + 0.10, low);
  vec3 a = paper(at / vec2(0.698, 0.831) + 0.31, px / 0.698) * GAIN, sun = vec3(0.9, 0.95, 1.0), c = a * light * sun * 1.5; float lip = side <= 1.0 ? smoothstep(0.0085, 0.0065, d) : 0.0, wave = 0.55 + 0.45 * smoothstep(-0.3, 0.5, sin((abs(at.y) > 0.040 ? p.x : at.y) * 950.0)); edge /= px; return seen(mix(c, a * sun * 1.15 * wave, max(lip, rim * 0.55)));
}

void main() {
  ${PLACE}
  float t = min(time, INSIDE), walk = max(0.0, time - INSIDE) + max(0.0, t - 1.18) * 0.6;
  vec3 c = space(p); if (t < 0.36) c = over(c, emblem(p)); vec4 under = vec4(c, 1.0);
  if (time < 1.18) { under.rgb = over(under.rgb, box(p, t)); under.rgb = over(under.rgb, alert(p, t)); color = under; return; }
  // 跳び上がった箱が、こんどは、見ている人の上へ落ちてくる。中で歩いて、着いた所で持ち上げる
  float fall = slam(1.18, 1.46, t), lift = ease(0.24, 1.0, arrive), thud = exp(-max(0.0, time - 1.46) * 13.0) * step(1.46, time), still = 1.0 - ease(0.0, 0.16, arrive), beat = sin((time - 1.50) / 0.27 * 3.14159) * ease(1.50, 1.73, time) * still, edge, hole;
  vec3 wall = hood(p, time < INSIDE ? 1.0 - fall : pow(lift, 1.7), vec3(0.006 * beat, 0.022 * thud + 0.007 * abs(beat), 0.012 * beat), edge, hole);
  if (time >= INSIDE) under = vec4(0.0); vec3 look = mix(space(p + vec2(walk * 0.22, 0.0)), valley(p, walk * 2.0), ease(1.60, 2.06, time)); float shut = time < INSIDE ? ease(1.30, 1.46, t) : 1.0 - ease(0.02, 0.24, arrive);
  vec4 through = mix(under, vec4(look, 1.0), shut), inner = vec4(wall, 1.0) * (1.0 - hole) + through * hole; color = mix(under, inner, clamp(edge + 0.5, 0.0, 1.0));
}`;

/** 段ボールの紙の絵。読み終わるまでは、紙の色の 1 点だけを置いておく */
function load(gl: WebGL2RenderingContext) {
  const texture = gl.createTexture();
  const fill = (source: ImageBitmap | null) => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    if (source) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); gl.generateMipmap(gl.TEXTURE_2D); }
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([196, 152, 98, 255]));
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, source ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
  };
  fill(null);
  fetch(kraftUrl).then(answer => answer.blob()).then(createImageBitmap).then(image => { fill(image); image.close(); }).catch(() => {});
  return { kraft: texture };
}

/**
 * 合金装备5：空から落ちてきた段ボール箱が、標志にすぽっとかぶさる。穴の中で目が開き、「！」で跳び上がって消えると、
 * こんどは、見ている人の上に落ちてくる。穴の向こうの宇宙が、歩くうちに夕暮れの谷になり、箱を持ち上げると、ページに着いている。
 */
export const MGS: Passage = { fragment: FRAGMENT, inside: INSIDE, soonest: 2.4, opens: 1.15, load };
