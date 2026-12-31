import bankUrl from '../../assets/worlds/kirby/bank.webp?url';
import mochiUrl from '../../assets/worlds/kirby/mochi.webp?url';
import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

/** もちが、標志の前に着く時刻・吸いこみ始めと終わり・雲に落ちる・飲みこむ・見ている人へ跳ぶ・覆いきる（秒） */
const COMES = 0.42, PULLS = 0.52, GONE = 1.08, DROPS = 1.24, GULPS = 1.36, LEAPS = 1.56, INSIDE = 2.06;
const FRAGMENT = `${HEAD}
/** もちの絵：横に 4 つ、縦に 2 段。0〜4 は口を開けていくところ、5 はほおばったところ、6 は飲みこむところ、7 は目をつむったところ */
uniform sampler2D mochi, bank;
const float COMES = ${COMES.toFixed(2)}, PULLS = ${PULLS.toFixed(2)}, GONE = ${GONE.toFixed(2)}, DROPS = ${DROPS.toFixed(2)}, GULPS = ${GULPS.toFixed(2)}, LEAPS = ${LEAPS.toFixed(2)}, INSIDE = ${INSIDE.toFixed(2)};
/** 窓の外まで広がっているように、宇宙の絵を、折り返してつなぐ */
vec2 fold(vec2 p) { vec2 q = p / vec2(aspect, 1.0); return (1.0 - abs(mod(q + 1.0, 4.0) - 2.0)) * vec2(aspect, 1.0); }
float box(vec2 d, vec2 h, float r) { vec2 q = abs(d) - h + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
/** もちの 1 コマ。d は、体のまんなかからの場所（1 が、コマの幅）、px は、その中での 1 画素 */
vec4 cell(vec2 d, float i, float px) { vec2 q = d * vec2(1.0, -1.0) + 0.5; if (min(q.x, q.y) < 0.01 || max(q.x, q.y) > 0.99) return vec4(0.0); return textureLod(mochi, (vec2(mod(i, 4.0), floor(i / 4.0)) + q) / vec2(4.0, 2.0), max(0.0, log2(px * 512.0))); }
/** 口の中の、暗いあたたかさ。light は、外の光が、皮を透かして届く度合い（ページの替わるときと同じ色。lib/kirby/cover） */
vec3 throat(vec2 p, float light) { float r = length(p - vec2(0.0, -0.04)) / length(vec2(aspect, 1.0)); return mix(mix(vec3(0.66, 0.29, 0.20), vec3(0.46, 0.17, 0.125), smoothstep(0.0, 0.45, r)), vec3(0.243, 0.078, 0.063), smoothstep(0.40, 0.95, r)) * (0.62 + 0.5 * light); }
/** 吸いこまれたあとに見える、昼の空と、雲の岸 */
vec3 day(vec2 p, float t) {
  float y = p.y * 0.5 + 0.5; vec3 c = mix(mix(vec3(0.77, 0.92, 0.99), vec3(0.39, 0.75, 0.976), smoothstep(0.18, 0.62, y)), vec3(0.18, 0.565, 0.91), smoothstep(0.55, 1.1, y)); float high = 0.60, wide = high * 5.846, near = max(pixel / high * 260.0, 1.0);
  for (int i = 0; i < 2; i++) { float f = float(i); vec2 q = vec2(p.x / wide + 0.30 + 0.37 * f + (0.006 + 0.012 * f) * t, 1.0 - (p.y + 1.04 + 0.13 * f) / high); if (q.y > 0.0) { vec4 one = textureLod(bank, vec2(fract(q.x), min(q.y, 0.66)), log2(near)); vec3 puff = mix(one.rgb / max(one.a, 0.02), vec3(0.93, 0.965, 1.0), smoothstep(0.40, 0.64, q.y)); c = mix(c, mix(puff, vec3(0.80, 0.915, 0.99), i == 0 ? 0.55 : 0.0), max(one.a, smoothstep(0.48, 0.56, q.y))); } }
  return c;
}
void main() {
  ${PLACE}
  float t = min(time, INSIDE), rest = max(0.0, time - INSIDE), px = pixel, big = 1.30 * hub.z; vec4 under = vec4(0.0);
  if (time < INSIDE && arrive <= 0.0) {
    // もちの場所：遠くの星の間から、くるくる回りながら近づいて、標志の前で止まる。宇宙を含むと、重くて、雲の上に落ちる
    vec2 seat = hub.xy - vec2(0.0, 0.46 * hub.z), low = vec2(hub.x, -0.60 + 0.30 * big * 1.18); float come = clamp(t / COMES, 0.0, 1.0), near = 1.0 - (1.0 - come) * (1.0 - come), s = clamp((t - PULLS) / (GONE - PULLS), 0.0, 1.0), full = clamp((t - GONE) / 0.10, 0.0, 1.0), drop = clamp((t - GONE - 0.02) / (DROPS - GONE - 0.02), 0.0, 1.0), rush = clamp((t - LEAPS) / (INSIDE - LEAPS), 0.0, 1.0);
    vec2 at = mix(seat + vec2(min(aspect * 0.86, hub.z * 2.3), 1.05) * (1.0 - near) + vec2(0.0, 0.34 * sin(come * 3.1416) * (1.0 - come)), low, drop * drop); at.y += 0.012 * sin(t * 9.0) * step(COMES, t) * (1.0 - full);
    float size = big * mix(0.04, 1.0, pow(near, 1.6)) * (1.0 + 0.22 * ease(0.0, 1.0, s) + 0.10 * full), spin = (1.0 - near) * 9.0, wob = t < COMES ? 0.0 : t < GONE ? 0.13 * exp(-(t - COMES) * 11.0) * cos((t - COMES) * 34.0) : t < DROPS ? 0.10 * exp(-(t - GONE) * 9.0) * cos((t - GONE) * 38.0) : t < GULPS ? -0.24 * exp(-(t - DROPS) * 13.0) * cos((t - DROPS) * 30.0) : 0.15 * exp(-(t - GULPS) * 8.0) * cos((t - GULPS) * 26.0);
    if (t > LEAPS) { float grow = max(aspect / 0.185, 1.0 / 0.15) * 1.16, k = pow(rush, 1.7), crouch = 0.16 * sin(clamp(rush / 0.22, 0.0, 1.0) * 3.1416); size = size * pow(grow / size, k); at = mix(at, vec2(0.0, 0.05 * size * ease(0.0, 0.8, rush)), ease(0.0, 0.55, rush)); wob = -crouch; }
    float frame_ = t < PULLS - 0.06 ? 0.0 : t < GONE - 0.02 ? floor(min(4.0, (t - PULLS + 0.06) / 0.13 * 4.0) + 0.5) : t < GONE + 0.04 ? 2.0 : t < GULPS ? 5.0 : t < LEAPS - 0.07 ? 6.0 : t < LEAPS + 0.05 ? 0.0 : floor(min(4.0, (rush - 0.10) / 0.34 * 4.0) + 0.5);
    vec2 d = turn(spin) * (p - at) / size; d /= vec2(1.0 - wob * 0.7, 1.0 + wob); vec4 one = cell(d, frame_, px / size); vec2 mouth = at + vec2(0.0, -0.05) * size, e = p - mouth; float r = length(e);
    // 宇宙は、1 枚の幕のように、口へ、渦を巻いて吸いこまれていく。含んだあとは、同じ絵が、腹の中に、小さく透けて見える
    float cloth = 2.75 * (1.0 - s * s * (1.55 - 0.55 * s)) + 0.0001, ragged = cloth * (1.0 + 0.055 * sin(5.0 * atan(e.y, e.x) + 9.0 * s) + 0.03 * sin(11.0 * atan(e.y, e.x) - 13.0 * s)), belly = ease(GONE + 0.02, GONE + 0.12, t) * ease(GULPS + 0.13, GULPS - 0.02, t); bool inner = t > GONE;
    vec2 from = inner ? (turn(0.5 * (t - GONE)) * (p - at)) / 0.30 + vec2(0.0, 0.1) : s > 0.0 ? mouth + turn(-(1.9 * s * s) * exp(-r * 1.3)) * e * (2.75 / cloth) : p;
    vec3 far = space(s > 0.0 ? fold(from) : from); vec4 sign_ = emblem(inner ? from * 0.92 + hub.xy : from); vec3 sheet = over(far, sign_); float held = s <= 0.0 ? 1.0 : s >= 1.0 ? 0.0 : smoothstep(px, -px, r - ragged);
    // 風の筋：口へ向かって、弧を描いて流れこむ
    float wind = 0.0; if (s > 0.0 && s < 1.0) { float a = (atan(e.y, e.x) + 0.9 * log(r + 0.02)) / TAU * 18.0, n = mod(floor(a), 18.0), run = fract(log(r + 0.05) * 0.62 + (t - PULLS) * (2.6 + 1.2 * hash(vec2(n, 3.0))) + hash(vec2(n, 7.0))); wind = smoothstep(0.46, 0.0, abs(fract(a) - 0.5)) * smoothstep(0.62, 0.80, run) * smoothstep(1.0, 0.86, run) * step(0.35, hash(vec2(n, 1.0))) * ease(0.0, 0.12, s) * ease(1.0, 0.82, s) * smoothstep(0.10 * size, 0.42 * size, r); }
    sheet = mix(sheet * mix(1.0, smoothstep(0.0, 0.34, r / size + 0.10), ease(0.0, 0.2, s)), vec3(0.93, 0.97, 1.0), wind * 0.50); sheet = mix(sheet, vec3(0.80, 0.88, 1.0), (s > 0.0 && s < 1.0) ? 0.55 * smoothstep(0.030, 0.0, abs(r - ragged + 0.016)) : 0.0);
    vec3 back_ = held < 1.0 ? day(p, t) : vec3(0.0); if (held < 1.0 && s < 1.0) back_ *= 1.0 - 0.30 * smoothstep(0.24, 0.0, r - ragged); if (held < 1.0) back_ = mix(back_, vec3(0.93, 0.97, 1.0), wind * 0.55);
    vec3 c = mix(back_, sheet, held);
    // 雲に落ちた影
    if (t > GONE) { vec2 g = (p - vec2(at.x, -0.60)) / vec2(0.30 * size, 0.055); c = mix(c, vec3(0.50, 0.66, 0.86), 0.50 * exp(-dot(g, g)) * drop * (1.0 - rush)); }
    float hole = (s > 0.0 && s < 1.0) ? smoothstep(0.015, -0.03, box(d - vec2(0.0, -0.05), vec2(0.165, 0.130), 0.12)) * held * ease(0.0, 0.2, s) : 0.0; one *= 1.0 - 0.86 * hole;
    if (belly > 0.0 && one.a > 0.0) { float body_ = smoothstep(0.315, 0.20, length((d - vec2(0.0, -0.02)) / vec2(1.04, 0.92))) * smoothstep(0.16, 0.42, luma(one.rgb)); one.rgb = mix(one.rgb, one.rgb * vec3(0.52, 0.56, 0.86) + sheet * 1.15, 0.78 * body_ * belly); }
    c = over(c, one);
    float deep = ease(0.60, 0.95, rush); if (deep > 0.0) c = mix(c, throat(p, 0.35), deep * smoothstep(0.012 * size, -0.012 * size, box(p - mouth, vec2(0.185, 0.15) * size * 0.92, 0.14 * size)));
    under = vec4(c, 1.0); if (rush < 0.999) { color = under; return; }
  }
  // 口の中。開くと、向こうのページが見える
  float k = arrive, o = k * k * (2.1 - 1.1 * k), light = 0.30 + 0.05 * sin(rest * 4.0) + 0.9 * k; vec3 c = throat(p, light); if (k <= 0.0) { color = vec4(c, 1.0); return; }
  float sway = 0.07 * sin(k * 11.0) * (1.0 - k), m = min(aspect, 1.0); vec2 h = vec2(mix(0.05, 1.72, pow(clamp(o * 1.25, 0.0, 1.0), 0.85)) * aspect * (1.0 + sway), max(0.001, 1.96 * pow(clamp(o * 1.12 - 0.02, 0.0, 1.0), 1.05)) * (1.0 - sway)); float f = box(p - vec2(0.0, -0.04), h, min(h.x, h.y) * 0.96), thick = m * (0.03 + 0.24 * k);
  // くちびる：穴の縁だけが外の光で明るく、そこから、皮の丸みに沿って、かげっていく。奥との境は、くっきりさせる
  float q = f / thick, rim = pixel * 2.0 / thick; vec3 lip = mix(vec3(1.0, 0.98, 0.94), vec3(0.965, 0.885, 0.765), smoothstep(0.0, 0.30, q)); lip = mix(lip, vec3(0.83, 0.655, 0.485), smoothstep(0.30, 1.0, q)); c = mix(c * (1.0 - 0.45 * smoothstep(1.55, 1.0, q)), lip, smoothstep(1.0 + rim, 1.0 - rim, q) * smoothstep(0.0, 0.03, k)); float gone = smoothstep(-pixel, pixel, f); color = vec4(c, 1.0) * gone;
}`;

/** 絵を読む。読み終わるまでは、何も見えない 1 点だけを置いておく */
function picture(gl: WebGL2RenderingContext, url: string) {
  const one = gl.createTexture(), image = new Image(); gl.bindTexture(gl.TEXTURE_2D, one); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  image.onload = () => {
    if (gl.isContextLost()) return;
    gl.bindTexture(gl.TEXTURE_2D, one); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
  };
  image.src = url; return one;
}

/**
 * 星之卡比 探索发现へ：小さなもちが、星の間から転がってきて、標志の前で口を開け、宇宙を、標志ごと吸いこむ。うしろから、昼の空が現れる。
 * 宇宙を含んで重くなったもちは、雲の上に落ち、ごくりと飲みこんで、こんどは、見ている人に飛びつく。口が開くと、ページに着いている。帰りは、この逆
 */
export const KIRBY: Passage = { fragment: FRAGMENT, inside: INSIDE, soonest: 2.14, opens: 0.62, load: gl => ({ mochi: picture(gl, mochiUrl), bank: picture(gl, bankUrl) }) };
