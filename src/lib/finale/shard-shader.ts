import { NOISE } from './gl';

/**
 * 割れた画面のかけら。ひびが入るまでは、すき間なく並んで、ふつうの画面に見える。
 * 穴になる分は、手前へはじけて落ちる。残りは、穴に近いものから順にはがれ、渦を巻いて吸い込まれる。
 */
export const SHARD_VERTEX = `#version 300 es
in vec2 at; in vec3 edges, seams; in vec4 own; // own = かけらの真ん中・くせ・穴か
uniform vec2 middle;
uniform float aspect, crack, broke, suck, time;
out vec2 place; out vec3 rim; flat out vec3 seam; out float lit; out float loose; flat out float habit; flat out vec2 heart;
${NOISE}
vec2 polar(vec2 p, float r, float a) { return p + r * vec2(cos(a), sin(a)); }
mat3 tumble(vec3 axis, float a) {
  float c = cos(a), s = sin(a), t = 1.0 - c; vec3 k = normalize(axis);
  return mat3(t*k.x*k.x+c, t*k.x*k.y+s*k.z, t*k.x*k.z-s*k.y, t*k.x*k.y-s*k.z, t*k.y*k.y+c, t*k.y*k.z+s*k.x, t*k.x*k.z+s*k.y, t*k.y*k.z-s*k.x, t*k.z*k.z+c);
}
void main() {
  place = at; rim = edges; seam = seams; habit = own.z; heart = own.xy; lit = 0.0; loose = 0.0;
  vec3 h = hash3(own.z + 0.013);
  vec2 c = own.xy, arm = at - c, away = c - middle;
  float far = length(away);
  vec2 dir = away / max(far, 1e-4);
  vec2 p = at; float depth = 1.0;
  if (own.w > 0.5) {
    if (broke > 0.0) {
      float t = broke;
      vec3 bit = tumble(vec3(h.x - 0.5, h.y - 0.5, 0.35), t * (3.0 + 7.0 * h.z)) * vec3(arm, 0.0);
      float z = t * (0.7 + 2.6 * h.y) + bit.z * 2.0;
      c += dir * t * (0.35 + 0.75 * h.x) + vec2(0.0, 1.55 * t * t - 0.3 * t);
      p = middle + (c + bit.xy - middle) * (1.0 + z * 0.55);
      lit = bit.z * 9.0 + 0.12; loose = 1.0;
      if (t > 1.9) p = vec2(-9.0);
    }
  } else {
    // 割れた衝撃で、押し広げられて戻る
    if (broke > 0.0) p += dir * 0.02 * exp(-broke * 5.0) * cos(broke * 21.0) * exp(-far * 1.6);
    float on = smoothstep(0.0, 0.1, crack - far);
    lit = on * (h.x - 0.5) * 0.12;
    if (suck > 0.0) {
      // はがれる前から、近い所ほど、ゆっくり回り始める
      float r1 = length(at - middle), a1 = atan(at.y - middle.y, at.x - middle.x), a0 = atan(away.y, away.x);
      float drift = suck * suck * 0.012 / (0.14 + far);
      float start = 0.35 + 2.7 * far + 0.75 * h.x;
      float lasts = 1.5 + 0.9 * far;
      float t = (suck - start) / lasts;
      // 穴に近い側から先に引き伸ばされる
      float lead = clamp(t + (far - r1) * 1.3 * smoothstep(0.0, 0.35, t), 0.0, 1.0);
      float whole = clamp(t, 0.0, 1.0);
      float pull = pow(lead, 1.9), pulled = pow(whole, 1.9);
      vec2 flow = polar(middle, r1 * (1.0 - pull), a1 + drift + 4.6 * pull + 0.8 * pull * pull);
      vec3 bit = tumble(vec3(h.y - 0.5, h.z - 0.5, 0.3), whole * (2.0 + 6.0 * h.x)) * vec3(arm, 0.0);
      float shrink = 1.0 - 0.8 * pulled;
      vec2 solid = polar(middle, far * (1.0 - pulled), a0 + drift + 4.6 * pulled + 0.8 * pulled * pulled) + bit.xy * shrink * (1.0 + 0.9 * bit.z * whole);
      p = mix(flow, solid, 0.5 * smoothstep(0.0, 0.18, whole));
      loose = smoothstep(0.0, 0.12, whole);
      lit += loose * bit.z * 7.0;
      if (whole >= 1.0) p = vec2(-9.0);
    }
  }
  gl_Position = vec4(p.x / aspect * 2.0 - 1.0, p.y * 2.0 - 1.0, 0.0, 1.0);
}`;

/** ばらばらになったかけらは、少しずつ違う世界を映している（印刷のずれた漫画・網点・青い夜・まだ何も起きていないページ） */
export const SHARD_FRAGMENT = `#version 300 es
precision highp float;
in vec2 place; in vec3 rim; flat in vec3 seam; in float lit; in float loose; flat in float habit; flat in vec2 heart;
out vec4 color;
uniform sampler2D scene, page, rabbit;
uniform vec2 middle;
uniform float aspect, crack, broke, suck, time, unit, worlds;
${NOISE}
float grey(vec3 c) { return dot(c, vec3(0.3, 0.55, 0.15)); }
float dots(vec2 p, float turn, float amount, float pitch) {
  vec2 q = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * p / pitch;
  return smoothstep(0.08, -0.08, length(fract(q) - 0.5) - 0.72 * sqrt(clamp(amount, 0.0, 1.0)));
}
// 大きなひびに沿ってこぼれる、細かい欠けの縁まで
float chips(vec2 p) {
  vec2 q = p * vec2(30.0, 24.0) + 1.5 * noise(p * 9.0), base = floor(q), f = fract(q), near, to = vec2(0.0);
  float best = 9.0, edge = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y), o = g + vec2(hash(base + g), hash(base + g + 31.0)) - f;
    if (dot(o, o) < best) { best = dot(o, o); near = g; to = o; }
  }
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = near + vec2(x, y), o = g + vec2(hash(base + g), hash(base + g + 31.0)) - f;
    if (dot(to - o, to - o) > 1e-5) edge = min(edge, dot(0.5 * (to + o), normalize(o - to)));
  }
  return edge / 27.0 / unit;
}
void main() {
  vec3 h = hash3(habit + 0.013);
  float far = length(place - middle);
  float cracked = smoothstep(0.0, 0.05, crack - far - 0.05 * noise(place * 14.0));
  // ガラスが傾いて、中の景色が少しずれる
  vec2 p = place + (h.xy - 0.5) * (0.016 * cracked + 0.03 * loose);
  vec2 uv = p / vec2(aspect, 1.0);
  vec4 base = texture(scene, uv);
  // いちばん近いひびまでの px と、その濃さ。つながっている辺は数えない
  vec3 off = rim / unit + 900.0 * step(seam, vec3(0.001));
  float d = min(off.x, min(off.y, off.z));
  float deep = off.x <= d ? seam.x : off.y <= d ? seam.y : seam.z;

  // かけらごとに別々の時に、別の世界へ切り替わる
  float turn = floor(time * 1.3 + h.x * 7.0);
  float pick = hash(vec2(habit * 91.0, turn));
  float shift = worlds * step(hash(vec2(turn, habit * 37.0)), worlds);
  if (shift > 0.0) {
    vec2 slip = vec2(0.006 + 0.007 * h.z, 0.002) * (h.y < 0.5 ? 1.0 : -1.0);
    vec3 split = vec3(texture(scene, uv + slip).r, base.g, texture(scene, uv - slip).b);
    float g = clamp(grey(split) * 3.2, 0.0, 1.0);
    vec2 face = (p - heart) / 0.34 + 0.5;
    vec2 seen = step(h.z, 0.55) * texture(rabbit, clamp(face, 0.0, 1.0)).rg * step(max(abs(face.x - 0.5), abs(face.y - 0.5)), 0.5);
    vec3 other;
    if (pick < 0.26) {
      // 網点の漫画。青緑と紅の版がずれている
      vec3 ink = vec3(0.93, 0.89, 0.8);
      ink *= mix(vec3(1.0), vec3(0.1, 0.62, 0.7), dots(p + slip, 0.26, g * 0.8 + 0.12, 0.013));
      ink *= mix(vec3(1.0), vec3(0.86, 0.12, 0.34), dots(p - slip, 1.31, 0.75 - g * 0.5, 0.013));
      other = ink * (1.0 - 0.92 * seen.r);
    } else if (pick < 0.5) {
      other = mix(vec3(0.03, 0.02, 0.1), vec3(0.16, 0.72, 0.82), smoothstep(0.1, 0.9, g + 0.18 * step(0.5, fract((p.x + p.y) * 62.0))));
      other = mix(other, vec3(0.9, 0.16, 0.44), seen.r * 0.9);
    } else if (pick < 0.72) {
      vec3 clean = vec3(texture(page, uv + slip).r, texture(page, uv).g, texture(page, uv - slip).b);
      other = clean * vec3(0.8, 0.86, 0.92);
    } else if (pick < 0.86) {
      other = mix(vec3(0.86, 0.66, 0.12), vec3(0.05, 0.03, 0.05), max(seen.r, dots(p, 0.6, g, 0.017)));
    } else other = split * 1.5 + vec3(0.02, 0.0, 0.05);
    base.rgb = mix(base.rgb, other * 0.82, shift > 0.0 ? 1.0 : 0.0); base.a = 1.0;
  }

  // ひび：黒い筋と、その片側にだけ乗る光
  float thin = deep * (0.35 + 2.1 * noise(place * 23.0) * mix(1.0, 0.5, clamp(far * 1.4, 0.0, 1.0)));
  float gap = cracked * smoothstep(thin + 0.8, thin - 0.4, d);
  float gleam = cracked * smoothstep(1.7, 0.0, abs(d - thin - 0.9)) * step(0.5, fract(habit * 7.0)) * deep * smoothstep(0.42, 0.75, noise(place * 9.0 + 5.0));
  // 割れ目の近くは、ガラスが白く濁る
  float frost = cracked * deep * exp(-d * 0.16) * smoothstep(0.35, 0.8, fbm(place * 60.0)) * exp(-far * 2.2);
  // ひびの脇は細かく欠け、ぶつかった芯は粉々になる。どこも同じには欠けない
  float core = smoothstep(0.075, 0.02, far + 0.03 * noise(place * 30.0));
  float crumb = max(core, deep * smoothstep(0.022 / unit, 0.0, d) * smoothstep(0.52, 0.7, noise(place * 7.0 + 3.0))) * cracked;
  if (crumb > 0.02 && loose < 0.5) {
    float e = chips(place);
    gap = max(gap, crumb * smoothstep(1.5, 0.2, e) * 0.85);
    gleam = max(gleam, crumb * smoothstep(1.6, 0.0, abs(e - 2.2)) * 0.45);
    base.rgb *= 1.0 + crumb * (hash(floor(place * 41.0)) - 0.5) * 0.35;
  }
  base.rgb = base.rgb * (1.0 - gap * 0.94) + vec3(0.95, 0.74, 0.7) * (gleam * 0.75 + frost * 0.35);
  base.a = max(base.a, max(gap, max(gleam * 0.7, frost * 0.35)));
  // 傾いた面の照り返し
  base.rgb += base.rgb * lit * 1.4 + vec3(0.9, 0.75, 0.72) * max(0.0, lit) * 0.09;
  // 離れたかけらの縁は、ずれた色で光る
  if (loose > 0.0) {
    vec3 tint = h.z < 0.4 ? vec3(0.2, 0.85, 0.95) : h.z < 0.75 ? vec3(0.95, 0.16, 0.42) : vec3(1.0, 0.9, 0.78);
    base.rgb = mix(base.rgb, tint * 0.9, loose * smoothstep(2.6, 0.8, d) * (0.35 + 0.65 * worlds));
  }
  color = base;
}`;
