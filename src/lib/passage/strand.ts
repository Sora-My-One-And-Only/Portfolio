import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
/** 標志が、タールの中へ引きずられていく深さ */
float drag() { return 1.75 * pow(ease(1.0, 2.35, time), 1.5); }
/** タールの水面の高さ */
float level() { return mix(-1.32, 1.5, pow(clamp((time - 0.15) / 2.15, 0.0, 1.0), 1.75)); }

/** 逆さの虹。色を並べた帯を、下へ向けて曲げる */
vec3 rainbow(vec2 p) {
  float r = (length(p - vec2(0.15 * aspect, 2.35)) - 1.72) / 0.2;
  vec3 band = clamp(1.6 - abs(r * 3.0 - vec3(-0.9, 0.0, 0.9)) * 1.5, 0.0, 1.0);
  return band * smoothstep(1.0, 0.2, abs(r)) * ease(0.35, 1.1, time) * 0.2 * smoothstep(1.3, 0.1, abs(p.x) / aspect);
}

/** 時雨に濡れて、色の沈んだ表紙 */
vec3 scene(vec2 p) {
  float gloom = ease(0.0, 1.1, time);
  vec3 c = space(p);
  c = mix(c, vec3(luma(c)) * vec3(0.62, 0.8, 0.92), gloom * 0.72) * (1.0 - 0.3 * gloom) + rainbow(p);
  vec2 q = p + vec2(0.012 * sin(p.y * 9.0 + time * 3.0) * ease(0.9, 1.5, time), drag());
  // 水ぎわに立ちこめる、白い霧。黒い綱の形が、これで浮き上がる
  float far = p.y - level();
  c += vec3(0.36, 0.44, 0.49) * exp(-max(0.0, far) * 1.7) * (0.55 + 0.6 * fbm(vec2(p.x * 1.6 + time * 0.25, p.y * 2.6))) * ease(0.35, 1.25, time) * 0.62;
  return over(c, emblem(q));
}

/** 雨：奥行きの違う、細い筋 */
float rain(vec2 p) {
  float v = 0.0;
  for (float i = 0.0; i < 3.0; i++) {
    vec2 q = p * (6.0 + i * 5.0);
    q.x += q.y * 0.07;
    float lane = floor(q.x);
    q.y = q.y * 0.16 + time * (4.6 + i * 0.7) + hash(vec2(lane, i)) * 31.0;
    float seed = hash(vec2(lane, floor(q.y) + i * 9.0));
    float x = abs(fract(q.x) - 0.5);
    v += step(0.55, seed) * smoothstep(0.06, 0.0, x) * smoothstep(0.0, 0.5, fract(q.y)) * smoothstep(1.0, 0.86, fract(q.y)) * (0.5 - i * 0.12);
  }
  return v;
}

/** 点から曲線までの近さと、曲線の上の位置（0 は根もと） */
vec2 cord(vec2 p, vec2 a, vec2 b, vec2 c) {
  vec2 best = vec2(1e3, 0.0);
  vec2 from = a;
  for (int i = 1; i <= 9; i++) {
    float s = float(i) / 9.0;
    vec2 to = mix(mix(a, b, s), mix(b, c, s), s);
    vec2 e = to - from;
    float h = clamp(dot(p - from, e) / dot(e, e), 0.0, 1.0);
    vec2 away = p - from - e * h;
    float far = length(away);
    if (far < abs(best.x)) best = vec2(far * (e.x * away.y - e.y * away.x > 0.0 ? 1.0 : -1.0), s - (1.0 - h) / 9.0);
    from = to;
  }
  return best;
}

/** タールから伸びて、標志に絡みつき、引きずりこむ黒い綱 */
void cords(vec2 p, float line, inout vec3 c) {
  for (float i = 0.0; i < 8.0; i++) {
    float grow = ease(0.45 + 0.055 * mod(i * 3.0, 8.0), 1.3 + 0.03 * i, time);
    if (grow <= 0.0) continue;
    float way = i < 4.0 ? -1.0 : 1.0;
    float rank = mod(i, 4.0);
    vec3 seed = hash3(i + 3.0);
    vec2 root = vec2(way * (0.12 + rank * 0.3 + seed.x * 0.14), line - 0.12);
    vec2 hold = hub.xy + hub.z * vec2(way * (0.1 + 0.42 * seed.y) * -0.6, 0.62 - 0.36 * rank + 0.2 * seed.z) - vec2(0.0, drag());
    vec2 knee = vec2(root.x + way * (0.32 + 0.3 * seed.z) + 0.04 * sin(time * 2.6 + i * 2.0), mix(root.y, hold.y, 0.78));
    vec2 d = cord(p, root, knee, hold);
    float s = d.y / max(0.001, grow);
    if (s > 1.0) continue;
    float wide = mix(0.042, 0.009, s) * (0.75 + 0.5 * seed.x) * (1.0 + 0.16 * sin(d.y * 46.0 - time * 7.0 + i));
    float inside = smoothstep(pixel * 1.4, -pixel * 0.6, abs(d.x) - wide);
    float n = clamp(d.x / wide, -1.0, 1.0);
    vec3 skin = vec3(0.008, 0.01, 0.013) + vec3(0.5, 0.62, 0.7) * pow(max(0.0, 1.0 - abs(n - 0.42) * 2.1), 3.0) * 0.85 + vec3(0.12, 0.1, 0.2) * pow(abs(n), 5.0) * 0.6;
    c = mix(c * (1.0 - 0.4 * smoothstep(wide * 3.4, wide, abs(d.x)) * (1.0 - s)), skin, inside);
  }
}

/** ねっとりした、ゆるい波の高さ */
float heave(vec2 q) { return noise(q * 0.9 + vec2(0.0, time * 0.35)) * 0.62 + noise(q * vec2(2.1, 1.5) - vec2(time * 0.22, 0.0)) * 0.3 + noise(q * 4.3 + time * 0.2) * 0.08; }

/** 雨粒が水面に広げる輪 */
float rings(vec2 q) {
  vec2 id = floor(q), f = fract(q) - 0.5;
  float seed = hash(id), age = fract(time * 1.15 + seed * 7.0);
  float r = length(f + (vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5) * 0.4);
  return sin((r - age * 0.45) * 46.0) * smoothstep(0.09, 0.0, abs(r - age * 0.45)) * (1.0 - age);
}

vec3 tar(vec2 p, float d) {
  float z = 0.46 / (d + 0.055);
  vec2 q = vec2(p.x * z, z * 1.5 - time * 0.25);
  float e = 0.045, h = heave(q);
  float fade = 1.0 / (1.0 + z * 0.22);
  vec2 n = (h - vec2(heave(q + vec2(e, 0.0)), heave(q + vec2(0.0, e)))) / e * 0.55 * fade;
  n += rings(q * 1.6) * 0.16 * fade * (1.0 - ease(1.5, 2.1, time));
  // 黒い鏡：遠いほど、うしろの宇宙と標志をよく映す
  float glance = mix(0.13, 0.78, exp(-d * 2.7));
  vec2 back = vec2(p.x + n.x * 0.3, level() + d * 0.92 + n.y * 0.24);
  vec3 c = scene(back) * glance;
  float lit = pow(max(0.0, dot(normalize(vec3(n, 0.8)), normalize(vec3(-0.35, 0.62, 0.7)))), 34.0);
  c += vec3(0.6, 0.72, 0.8) * lit * 0.5;
  // 油の膜の、かすかな虹色
  c += (0.5 + 0.5 * cos(TAU * (h * 2.1 + n.x * 0.6 + vec3(0.0, 0.33, 0.67)))) * 0.05 * smoothstep(0.1, 0.9, length(n)) * (0.3 + glance);
  return c + vec3(0.004, 0.006, 0.008);
}

/** 冥い海の中：上の水面からの光、漂うカイラルの粒、上へ伸びる無数の綱 */
vec3 deep(vec2 p) {
  float up = p.y * 0.5 + 0.5;
  vec2 light = vec2(0.12 * sin(time * 0.4), 1.75);
  vec2 way = p - light;
  float a = atan(way.x, -way.y);
  vec3 c = mix(vec3(0.004, 0.009, 0.013), vec3(0.055, 0.115, 0.135), smoothstep(-0.2, 1.25, up));
  float shafts = noise(vec2(a * 7.0, time * 0.25)) * noise(vec2(a * 17.0 + 4.0, time * 0.35 + 7.0));
  c += vec3(0.2, 0.36, 0.4) * shafts * 0.95 * smoothstep(2.9, 0.3, length(way));
  c += vec3(0.3, 0.44, 0.46) * exp(-length(way * vec2(0.55, 1.0)) * 2.1) * 1.1;
  // 水面が近づくほど、明るくなる
  c *= 1.0 + 0.9 * ease(2.5, 4.2, time) * smoothstep(-0.6, 1.0, p.y);
  float climb = time * 0.55;
  for (float i = 0.0; i < 4.0; i++) {
    float near = 1.0 + i * 0.75;
    vec2 q = (p - vec2(0.0, 1.75)) * (4.6 / near) ;
    float sway = 0.35 * sin(q.y * 0.5 + time * 0.55 + i * 2.0) + 0.1 * sin(q.y * 1.7 - time * 0.8);
    float x = q.x / (1.0 + 0.05 * (q.y + 6.0)) + sway + i * 0.37;
    float lane = floor(x), seed = hash(vec2(lane, i + 2.0));
    float f = abs(fract(x) - 0.5 + (seed - 0.5) * 0.5);
    float wide = (0.012 + 0.03 * seed) * (0.6 + 0.35 * near);
    float rope = smoothstep(wide + 0.012 * near, wide * 0.3, f) * step(0.3, seed);
    float glow = smoothstep(0.75, 1.0, noise(vec2(lane * 7.0, q.y * 0.5 + climb * (1.4 + seed)))) ;
    float dim = smoothstep(-1.15, 0.9, p.y) * 0.75 + 0.1;
    c = mix(c, vec3(0.006, 0.01, 0.013), rope * 0.62 * smoothstep(-1.2, 0.4, p.y));
    c += rope * smoothstep(wide, 0.0, abs(f - wide * 0.4)) * vec3(0.24, 0.36, 0.4) * dim * 0.35;
    c += smoothstep(wide * 0.62, wide * 0.1, f) * step(0.3, seed) * glow * vec3(1.0, 0.68, 0.28) * 0.62;
  }
  for (float i = 0.0; i < 4.0; i++) {
    float size = 2.6 + i * 2.1;
    vec2 q = p * size + vec2(sin(time * 0.5 + i) * 0.3, climb * size * (0.55 + 0.12 * i));
    vec2 id = floor(q);
    vec3 seed = hash3(id.x * 7.13 + id.y * 31.7 + i * 17.0);
    float r = length(fract(q) - 0.25 - seed.xy * 0.5);
    float soft = mix(0.13, 0.03, i / 3.0);
    c += vec3(1.0, 0.7, 0.3) * step(0.62, seed.z) * smoothstep(soft, 0.0, r) * mix(0.16, 0.85, i / 3.0) * (0.55 + 0.45 * sin(time * 2.0 + seed.x * 40.0));
  }
  return c;
}

void main() {
  ${PLACE}
  float wave = 0.02 * sin(p.x * 2.6 + time * 1.7) + 0.05 * (noise(vec2(p.x * 1.9, time * 0.7)) - 0.5);
  float line = level() + wave;
  float under = ease(1.5, 2.35, time);
  vec3 c = vec3(0.0);
  if (under < 1.0) {
    float d = line - p.y;
    if (d < 0.0) {
      c = scene(p);
      cords(p, line, c);
      c += vec3(0.55, 0.68, 0.76) * rain(p) * 0.36 * ease(0.0, 0.35, time) * (1.0 - ease(1.7, 2.2, time));
      c *= 1.0 - 0.45 * exp(d * 22.0);
    } else {
      c = tar(p, d);
      c += vec3(0.42, 0.55, 0.62) * smoothstep(0.012, 0.0, d) * 0.35;
    }
  }
  if (under > 0.0) c = mix(c, deep(p), under * smoothstep(-0.05, 0.5, line - p.y + under));

  // 浮き上がると、黒い水が画面を伝って、幾筋にも垂れながら引いていく
  float ink = 1.0;
  if (arrive > 0.0) {
    float x = p.x * 2.4;
    float lag = 0.55 * pow(noise(vec2(x * 1.3, 3.0)), 1.6) + 0.3 * pow(noise(vec2(x * 4.2, 9.0)), 3.0);
    float fall = pow(clamp(arrive * 1.42 - lag * 0.55, 0.0, 1.0), 1.5);
    float brink = mix(1.3, -1.35, fall);
    float d = p.y - brink;
    float slope = (noise(vec2((p.x + 0.01) * 2.4 * 1.3, 3.0)) - noise(vec2((p.x - 0.01) * 2.4 * 1.3, 3.0))) * 9.0;
    ink = smoothstep(0.008, -0.008, d);
    // ふちの、もり上がった黒い水
    float lip = smoothstep(-0.1, 0.0, d) * ink;
    c = mix(c, vec3(0.008, 0.011, 0.014), lip * 0.9);
    c += vec3(0.62, 0.76, 0.84) * pow(max(0.0, 1.0 - abs(d + 0.022) / 0.02), 2.0) * ink * (0.35 + 0.65 * smoothstep(-0.6, 0.8, -slope)) * 0.6;
    // 引いたあとに、しばらく残る薄い膜
    float film = (1.0 - ink) * 0.62 * exp(-max(0.0, d) * 2.6) * (1.0 - ease(0.6, 1.0, arrive)) * (0.55 + 0.45 * noise(vec2(p.x * 26.0, p.y * 1.6 + time * 0.5)));
    c = mix(vec3(0.012, 0.018, 0.022), c, ink);
    ink = max(ink, film);
  }
  color = vec4(c, 1.0) * ink;
}`;

/**
 * DEATH STRANDING：時雨が降り、逆さの虹が架かる。黒いタールが満ちて、綱が標志に絡みつき、引きずりこむ。
 * 沈んだ先は、綱とカイラルの粒が漂う冥い海。そこから浮き上がると、黒い水が画面を伝って引き、装備庫に着く。
 */
export const STRAND: Passage = { fragment: FRAGMENT, inside: 2.4, soonest: 3.1, opens: 1.45 };
