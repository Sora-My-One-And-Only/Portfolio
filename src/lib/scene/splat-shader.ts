import { HARE_GLSL } from './splat-hare';
import { FINGERS, INK, SHAPES } from './splat-ink';

/** 高さを入れておける、いちばん高い所（px）。2 つの 8 ビットに分けて持つ */
const TOP = '128.0';
/** 同時に描ける数：兔・波紋・動いている粒・貼り紙・地図 */
export const MOST = { hares: 3, rings: 14, beads: 24, decals: 8, maps: 5 };

const EVEN = `
/** なめらかに読む（3 次の B スプライン。4 回読むだけで、ふちにも反射にも角が立たない）。lod は整数にする */
vec4 even(sampler2D t, vec2 grid_, vec2 at, float lod) {
  vec2 size = max(floor(grid_ / exp2(lod)), 1.0), p = at * size - 0.5, i = floor(p), f = p - i, f2 = f * f, f3 = f2 * f, w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0, w3 = f3 / 6.0, w2 = 1.0 - w0 - w1 - w3, a = w0 + w1, b = w2 + w3, u = (i - 0.5 + w1 / a) / size, v = (i + 1.5 + w3 / b) / size;
  return a.y * (a.x * textureLod(t, u, lod) + b.x * textureLod(t, vec2(v.x, u.y), lod)) + b.y * (a.x * textureLod(t, vec2(u.x, v.y), lod) + b.x * textureLod(t, v, lod));
}
/** 量（0.5 がふち）から、ふちが切り立った丸みへ */
float dome(float a) { float x = clamp(a * 2.0 - 1.0, 0.0, 1.0); return sqrt(x * (2.0 - x)); }
/** 墨の量から、厚い液体の高さへ。いちばん細かい所と、だんだん広くぼかした所を重ねて、ふちの丸い、ひと続きの形にする */
float swell(sampler2D ink, vec2 grid, vec2 at, vec3 lods, float unit, vec2 p, out float cover, out float team) {
  vec2 a = even(ink, grid, at, 0.0).rg, b = even(ink, grid, at, lods.x).rg, c = even(ink, grid, at, lods.y).rg, d = even(ink, grid, at, lods.z).rg; cover = clamp(a.x + a.y, 0.0, 1.0); team = (a.x - a.y) / max(a.x + a.y, 0.02);
  // 明るい墨と濃い墨がぶつかる所は、押し合って、細い畝になる
  float meet = 1.0 - smoothstep(0.0, 0.9, abs((b.x - b.y) / max(b.x + b.y, 0.05))), wet = dome(b.x + b.y);
  return unit * (2.6 * dome(a.x + a.y) + 4.6 * wet + 7.0 * dome(c.x + c.y) + 5.0 * dome(d.x + d.y) + 3.2 * meet * wet + wet * (2.8 * noise(p / (165.0 * unit) + 3.7) + 1.1 * noise(p / (61.0 * unit) - 8.1)));
}
`;

/** 1 枚目：いま見えている範囲の、墨の高さと種類 */
export const RELIEF = `#version 300 es
precision highp float;
in vec2 uv; layout(location=0) out vec4 form; layout(location=1) out vec4 coat;
uniform sampler2D ink, word0, word1; uniform vec4 view, spot0, spot1; uniform vec2 wall, grid; uniform float unit; uniform vec3 lods, deep, light; uniform vec4 hares[${MOST.hares * 7}], rings[${MOST.rings}], beads[${MOST.beads}]; uniform int many, ringing, falling;
${SHAPES}${HARE_GLSL}${EVEN}
/** 鼓起した題名の字：R は字、G は黒いふちまで。spot は場所と大きさ、up は、ふくらみ具合 */
void word(sampler2D t, vec4 spot, vec2 p, inout float high, inout float cover, inout vec4 k) {
  float up = fract(spot.w) * 1.25; vec2 size = vec2(spot.z, floor(spot.w)), at = (p - spot.xy) / max(size, 1.0); if (spot.z < 1.0 || any(lessThan(at, vec2(0.0))) || any(greaterThan(at, vec2(1.0)))) return;
  vec2 grid_ = vec2(textureSize(t, 0)); float swollen = (1.0 - up) * 0.62; vec4 a = even(t, grid_, at, 0.0), b = even(t, grid_, at, 3.0), c = even(t, grid_, at, 4.0); float face = smoothstep(0.42, 0.58, a.r - swollen), rim = max(face, smoothstep(0.42, 0.58, a.g - swollen));
  high += unit * (3.4 * dome(a.g - swollen) + (2.6 * dome(a.r) + 5.4 * dome(b.r * 1.18) + 7.0 * dome(c.r * 1.42)) * face); k = mix(k, vec4(mix(vec3(0.05, 0.045, 0.07), vec3(0.97, 0.97, 0.98), face), 1.0), rim); cover = max(cover, rim);
}
void main() {
  vec2 p = view.xy + uv * view.zw; float cover, team, high = swell(ink, grid, p / wall, lods, unit, p, cover, team); cover = smoothstep(0.42, 0.58, cover); team = 0.5 + 0.5 * team; vec4 k = vec4(0.0);
  // 垂れる粒・飛ぶ粒
  for (int i = 0; i < falling; i++) { vec4 b = beads[i]; float r = abs(b.z), d = length(p - b.xy) - r; if (d > 3.0 * unit) continue; float in_ = smoothstep(0.7, -0.7, d); high = mix(high, max(high, r * 0.9 * mound(d, r)) + 0.35 * r * mound(d, r), in_); team = mix(team, b.w, in_); cover = max(cover, in_); }
  // 波紋：墨の上だけ
  for (int i = 0; i < ringing; i++) { vec4 r = rings[i]; float d = length((p - r.xy) * vec2(1.0, 1.25)), front = r.z * 165.0 * unit, off = (d - front) / (13.0 * unit); if (abs(off) > 3.4) continue; high += cover * r.w * unit * cos(off * 1.9) * exp(-off * off * 0.42); }
  word(word0, spot0, p, high, cover, k); word(word1, spot1, p, high, cover, k);
  // 墨の兔：まわりの墨と、なめらかにつながる。dip より下は、墨の中に沈んでいる
  for (int i = 0; i < many; i++) {
    vec4 h0 = hares[i * 7], h1 = hares[i * 7 + 1], h2 = hares[i * 7 + 2], h3 = hares[i * 7 + 3], last = hares[i * 7 + 6]; vec2 q = p - h0.xy; float s = sin(h0.w), c_ = cos(h0.w); q = vec2(c_ * q.x + s * q.y, -s * q.x + c_ * q.y) / h0.z; if (abs(q.x) > 3.2 || q.y < -3.4 || q.y > min(3.6, last.y + 0.5)) continue;
    float tall_; vec4 own; float d_ = hare(q, h1, h2, h3, hares[i * 7 + 4], hares[i * 7 + 5], last.w, deep, tall_, own), px = unit / h0.z, sea = q.y - last.y + 0.03 * sin(q.x * 6.0 + last.y * 9.0), near = exp(-max(d_, 0.0) * 9.0); d_ = max(d_, sea);
    float in_ = smoothstep(px, -px, d_) * last.z, foot = exp(-max(d_, 0.0) * 7.0) * smoothstep(0.48, 0.15, sea) * step(last.x, 0.5) * last.z, lap = exp(-sea * sea * 160.0) * near * step(last.y, 3.0) * last.z;
    high = mix(high + (foot * 0.05 * h1.x + lap * 0.085) * h0.z * step(0.5, cover), max(high * 0.55, 0.0) + last.x + tall_ * h0.z * 0.62 * smoothstep(0.02, -0.30, sea), in_); cover = max(cover, in_); team = mix(team, 1.0, in_); k = mix(k, vec4(own.rgb, 1.0), in_ * own.a); k.a = mix(k.a, own.a, in_ * (1.0 - own.a));
  }
  high = clamp(high, 0.0, ${TOP} - 0.1) / ${TOP}; float up = floor(high * 255.0) / 255.0; form = vec4(up, (high - up) * 255.0, cover, team); coat = k;
}`;

/** 2 枚目：光を当てて、色を付ける。壁は、海報を貼り重ねた、白い街の壁 */
export const LIGHT = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D form, coat, ink, paper, bend, sheet, stickers; uniform vec4 view, tide; uniform vec2 wall, size, span; uniform float unit, mapLod; uniform vec3 light, deep, light2, deep2; uniform vec4 decals[${MOST.decals * 2}], maps[${MOST.maps}]; uniform float tops[${MOST.maps}]; uniform int stuck, mapped;
${INK}
float tall(ivec2 i) { vec2 h = texelFetch(form, clamp(i, ivec2(0), ivec2(size) - 1), 0).rg; return (h.x + h.y / 255.0) * ${TOP}; }
float hash_(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float soft_(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash_(i), hash_(i + vec2(1, 0)), f.x), mix(hash_(i + vec2(0, 1)), hash_(i + vec2(1, 1)), f.x), f.y); }
/** 貼り紙の絵は、赤に明るさ、緑と青に、明るい墨・濃い墨の色の濃さを持つ。どの組の色でも、墨とそろう */
vec4 stick(vec2 p, vec4 a, vec4 b, vec3 la, vec3 de) {
  vec2 q = p - a.xy; float s = sin(b.x), c = cos(b.x); q = vec2(c * q.x + s * q.y, -s * q.x + c * q.y) / a.zw; if (abs(q.x) > 1.0 || abs(q.y) > 1.0) return vec4(0.0);
  vec2 cell = vec2(mod(b.y, 4.0), floor(b.y / 4.0)), at = (cell + clamp(q * 0.5 + 0.5, 0.004, 0.996)) / vec2(4.0, 2.0); vec4 t = textureLod(stickers, at, max(0.0, log2(512.0 / (2.0 * a.z)) - 0.35)); vec3 o = t.rgb / max(t.a, 0.004); return vec4(mix(mix(vec3(o.r), la, o.g), de, o.b), t.a * b.z);
}
void main() {
  ivec2 i = ivec2(uv * size); vec4 f = texelFetch(form, i, 0), k = texelFetch(coat, i, 0); vec2 p = view.xy + uv * view.zw; float step_ = view.z / size.x;
  // 色の替わり目：押した所から、新しい組が広がる
  vec3 la = light, de = deep; float edge = 0.0; if (tide.z > 0.0) { float far = tide.z - length(p - tide.xy) + (soft_(p / (90.0 * unit)) - 0.5) * 150.0 * unit + (soft_(p / (28.0 * unit)) - 0.5) * 34.0 * unit, on = smoothstep(-1.5, 1.5, far); la = mix(la, light2, on); de = mix(de, deep2, on); edge = exp(-abs(far) / (9.0 * unit)); }
  // 向き：となりの 8 点から取る（上下左右の 4 点だけだと、ふちの細い反射が、点線に見える）
  float nw = tall(i + ivec2(-1, -1)), no = tall(i + ivec2(0, -1)), ne = tall(i + ivec2(1, -1)), we = tall(i + ivec2(-1, 0)), ea = tall(i + ivec2(1, 0)), sw = tall(i + ivec2(-1, 1)), so = tall(i + ivec2(0, 1)), se = tall(i + ivec2(1, 1)); vec3 n = normalize(vec3((nw + 2.0 * we + sw - ne - 2.0 * ea - se) / (8.0 * step_), (sw + 2.0 * so + se - nw - 2.0 * no - ne) / (8.0 * step_), 1.0));
  // 壁：晒された白い紙。しわは、光の向きで見せる
  vec2 q = p / span; vec3 base = texture(paper, q).rgb, bent = texture(bend, q).rgb * 2.0 - 1.0; float row = floor(p.y / (1500.0 * unit)); vec2 at = vec2(p.x + 640.0 * unit * row, p.y) / (1500.0 * unit);
  vec3 stone = mix(vec3(dot(base, vec3(0.34, 0.5, 0.16))), base, 0.35) * vec3(0.985, 1.0, 1.03) * 1.02; stone *= 1.0 + 0.24 * dot(bent.xy, vec2(-0.55, 0.83)); stone *= textureGrad(sheet, at, vec2(step_ / (1500.0 * unit), 0.0), vec2(0.0, step_ / (1500.0 * unit))).rgb;
  for (int j = 0; j < stuck; j++) { vec4 a = decals[j * 2], c = decals[j * 2 + 1]; if (c.w > 0.5) continue; vec4 lay = stick(p, a, c, la, de), under = stick(p + vec2(-2.0, -4.0) * unit, a, c, la, de); stone = mix(stone * (1.0 - 0.34 * under.a), lay.rgb * (0.93 + 0.16 * dot(bent.xy, vec2(-0.55, 0.83))), lay.a); }
  // 墨のかたまりが、壁に落とす影
  float near = log2(max(unit, 0.3)); vec2 shade = textureLod(ink, (p + vec2(-7.0, -11.0) * unit) / wall, near + 3.0).rg, close = textureLod(ink, (p + vec2(-1.5, -3.0) * unit) / wall, near + 1.6).rg;
  // 高いもの（字・兔・墨のふち）が、うしろに落とす短い影
  float here = tall(i), dark = 0.0; for (int j = 1; j <= 5; j++) { float far = float(j) * 5.0 * unit; dark = max(dark, clamp((tall(i + ivec2(vec2(-0.50, -0.86) * far / step_)) - here - far * 0.62) / (9.0 * unit), 0.0, 1.0) * (1.0 - float(j) * 0.11)); }
  stone *= mix(vec3(1.0), vec3(0.52, 0.50, 0.62), 0.62 * smoothstep(0.10, 0.95, shade.x + shade.y)) * mix(vec3(1.0), vec3(0.42, 0.38, 0.50), 0.6 * smoothstep(0.22, 0.7, close.x + close.y)) * (1.0 - 0.42 * dark);
  vec3 body = mix(de, la, smoothstep(0.42, 0.58, f.a)) * (1.0 - 0.34 * dark); body += (0.4 + 0.6 * body) * 0.55 * edge; vec3 c = mix(stone, gloss(n, body, 1.0), f.b); c = mix(c, gloss(n, k.rgb, 1.0), k.a);
  for (int j = 0; j < stuck; j++) { vec4 a = decals[j * 2], e = decals[j * 2 + 1]; if (e.w < 0.5) continue; vec4 lay = stick(p, a, e, la, de), under = stick(p + vec2(-5.0, -9.0) * unit, a, e, la, de); c = mix(c * (1.0 - 0.30 * under.a), lay.rgb, lay.a); }
  // お礼の章：塗ってきた壁を、章ごとに縮めた、5 枚のシール
  for (int j = 0; j < mapped; j++) {
    vec4 m = maps[j]; float lean = 0.016 * (2.0 - float(j)) * (mod(float(j), 2.0) * 2.0 - 1.0) + 0.012, s = sin(lean), e = cos(lean), rim = 7.0 * unit; vec2 o = p - m.xy - 0.5 * m.zw; if (abs(o.x) > m.z || abs(o.y) > m.w * 1.4) continue; o = vec2(e * o.x + s * o.y, -s * o.x + e * o.y); vec2 half_ = 0.5 * m.zw, d = abs(o) - half_ - rim + 9.0 * unit, below = abs(o + vec2(-3.0, -6.0) * unit) - half_ - rim + 9.0 * unit; float card = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 9.0 * unit, fall_ = length(max(below, 0.0)) + min(max(below.x, below.y), 0.0) - 9.0 * unit;
    c *= 1.0 - 0.42 * smoothstep(7.0 * unit, -5.0 * unit, fall_) * smoothstep(-0.7, 0.7, card); vec2 g = o / m.zw + 0.5, a = textureLod(ink, vec2(g.x, (tops[j] + g.y * m.w / m.z * wall.x) / wall.y), mapLod).rg; float full = smoothstep(0.40, 0.60, a.x + a.y), team = smoothstep(0.4, 0.6, a.x / max(a.x + a.y, 0.02)), in_ = smoothstep(0.7, -0.7, max(abs(o.x) - half_.x, abs(o.y) - half_.y));
    c = mix(c, mix(vec3(0.985), mix(vec3(0.86, 0.86, 0.88), mix(de, la, team), full), in_), smoothstep(0.7, -0.7, card));
  }
  color = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

/** ページの前にかぶさる墨（絵の入れ替わり・ページの入れ替わり）の 1 枚目と 2 枚目。上から流れ落ちて、消えていく */
export const SHEET_RELIEF = `#version 300 es
precision highp float;
in vec2 uv; layout(location=0) out vec4 form; layout(location=1) out vec4 coat;
uniform sampler2D ink; uniform vec2 wall, grid; uniform float unit, drain; uniform vec3 lods;
${SHAPES}${FINGERS}${EVEN}
void main() {
  vec2 p = uv * wall; float cover, team, high = swell(ink, grid, p / wall, lods, unit, p, cover, team), left = 1.0;
  if (drain > 0.0) { float d = drained(p, wall.y, drain, unit), e = -d / unit; left = smoothstep(0.7, -0.7, d); high = high * dome(0.5 + 0.5 * clamp(e / 19.0, -1.0, 1.0)) + unit * 6.0 * exp(-abs(e - 9.0) / 11.0) * step(0.0, e); }
  cover = smoothstep(0.42, 0.58, cover) * left; high = clamp(high, 0.0, ${TOP} - 0.1) / ${TOP}; float up = floor(high * 255.0) / 255.0; form = vec4(up, (high - up) * 255.0, cover, 0.5 + 0.5 * team); coat = vec4(0.0);
}`;
export const SHEET_LIGHT = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D form; uniform vec2 wall, size; uniform float unit; uniform vec3 light, deep;
${INK}
vec4 at(ivec2 i) { return texelFetch(form, clamp(i, ivec2(0), ivec2(size) - 1), 0); }
float tall(ivec2 i) { vec2 h = at(i).rg; return (h.x + h.y / 255.0) * ${TOP}; }
void main() {
  ivec2 i = ivec2(uv * size); vec4 f = at(i); float step_ = wall.x / size.x; vec3 n = normalize(vec3((tall(i - ivec2(1, 0)) - tall(i + ivec2(1, 0))) / (2.0 * step_), (tall(i + ivec2(0, 1)) - tall(i - ivec2(0, 1))) / (2.0 * step_), 1.0));
  float under = at(i + ivec2(vec2(-4.0, -8.0) * unit / step_)).b; vec3 c = clamp(gloss(n, mix(deep, light, smoothstep(0.42, 0.58, f.a)), 1.0), 0.0, 1.0); float a = max(f.b, 0.34 * under); color = vec4(c * f.b, a);
}`;
