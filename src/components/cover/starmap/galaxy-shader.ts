import { MOTE, NOISE } from '../../../lib/finale/gl';
import { FOCAL, SHEET } from './camera';
import { CLUSTERS } from './places';

/** 銀河の数。配列の大きさに使う */
export const MANY = CLUSTERS.length;

/** 銀河の円盤の絵（bake）が覆う、半径の広さ */
const SPAN = 1.3;
/** 渦の巻き方。大きいほど、きつく巻く */
const WIND = 3.1;

/** 銀河の場所と大きさ・向き・回り具合。frames の 3 本の軸で、銀河の中の座標と行き来する */
export const DISCS = `uniform vec4 discs[${MANY}]; uniform mat3 frames[${MANY}]; uniform float spins[${MANY}];`;
/** 目の位置と向き。どの描き方でも、同じ目で見る（camera.ts の basisOf と project） */
export const EYE = 'uniform vec3 eye, right, up, ahead; uniform float aspect, lift;';
export const CLIP = `
vec4 clip(vec3 p) { vec3 v = p - eye; float z = dot(v, ahead); return vec4(dot(v, right) * ${FOCAL} / aspect, dot(v, up) * ${FOCAL} + lift * z, 0.0, z); }`;

/**
 * 円盤を真上から見た絵を、はじめに 1 度だけ焼く：r はガスの明るさ、g は塵の帯、b は星の生まれる赤い所、a は古い星のなめらかな光。
 * 座標を、中心ほど余計に回してからむらを取ると、むらが渦に沿って伸びる。
 */
export const BAKE = `#version 300 es
precision highp float; in vec2 uv; out vec4 color;
${NOISE}
vec2 turn(vec2 p, float a) { return vec2(cos(a) * p.x - sin(a) * p.y, sin(a) * p.x + cos(a) * p.y); }
void main() {
  vec2 p = (uv * 2.0 - 1.0) * ${SPAN}; float r = length(p) + 1e-4;
  vec2 q = turn(p, -${WIND} * log(r + 0.05));
  float bent = fbm(q * 3.1 + 7.0) - 0.5, fine = fbm(q * 9.0 + bent * 2.0), thread = fbm(q * 21.0 + fine * 3.0);
  float a = atan(q.y, q.x) + bent * 1.5;
  float major = pow(0.5 + 0.5 * cos(a * 2.0), 2.6), minor = pow(0.5 + 0.5 * cos(a * 2.0 + 2.6), 5.0) * smoothstep(0.25, 0.6, r);
  float reach = exp(-r * 1.15) * smoothstep(1.12, 0.58, r + 0.16 * bent) * smoothstep(0.02, 0.2, r);
  float arms = (major + 0.5 * minor) * reach;
  float gas = arms * (0.25 + 1.5 * fine * fine + 0.9 * smoothstep(0.45, 0.75, thread));
  // 塵は、腕の内側の縁に沿った、細い帯になる
  float edge = pow(0.5 + 0.5 * cos(a * 2.0 + 0.85), 6.0) * smoothstep(1.0, 0.5, r) * smoothstep(0.06, 0.16, r);
  float dust = edge * smoothstep(0.3, 0.6, fbm(q * 13.0 + 3.0)) * 1.3 + 0.45 * smoothstep(0.55, 0.8, fbm(q * 17.0 + 31.0)) * reach * 2.0;
  float born = arms * smoothstep(0.68, 0.9, noise(p * 74.0 + 11.0)) * smoothstep(0.48, 0.72, fbm(p * 9.0)) * 3.4;
  float old = exp(-r * 3.4) * smoothstep(1.1, 0.5, r) * (0.8 + 0.4 * major);
  color = vec4(gas * 1.5, dust, born, old);
}`;

/**
 * 銀河を、奥から順に重ねる。それぞれ、円盤の中を目から奥へ進みながら、光を足し、塵の分だけ、うしろを暗くする。
 * くり返しの中では、となりの画素との差を使う関数（texture・fwidth）を呼ばない：Windows では、くり返しがすべて展開され、組み立てに何秒もかかって、画面ごと描けなくなる。
 * 代わりに、1 画素の広さ（pixel）から、細かさを計算する
 */
export const GAS = `#version 300 es
precision highp float; in vec2 uv; out vec4 color;
${EYE}
${DISCS}
${NOISE}
uniform sampler2D map; uniform float birth, pixel; uniform highp int count; uniform highp int order[${MANY}]; uniform vec3 hues[${MANY * 4}];
const int STEPS = 24; const float THICK = 0.13;
vec2 lay(vec3 p, float a) { return vec2(cos(a) * p.x - sin(a) * p.z, sin(a) * p.x + cos(a) * p.z) / ${SPAN} * 0.5 + 0.5; }
// ガスの色は、銀河ごとに違う。大きなむらに沿って移り変わる
vec3 tone(int k, float r, float rich, float drift) {
  vec3 c = mix(hues[k * 4], hues[k * 4 + 1], smoothstep(0.12, 0.42, r));
  c = mix(c, hues[k * 4 + 2], smoothstep(0.42, 0.7, drift) * smoothstep(0.25, 0.6, r));
  c = mix(c, hues[k * 4 + 3], smoothstep(0.5, 0.24, drift) * smoothstep(0.3, 0.6, r) * 0.75);
  return mix(c, mix(vec3(0.8, 0.9, 1.0), hues[k * 4], 0.35), smoothstep(0.3, 1.1, rich) * 0.6);
}
vec3 disc(int k, vec3 way, out float left) {
  left = 1.0; vec3 o = (eye - discs[k].xyz) * frames[k] / discs[k].w, d = way * frames[k]; float mid = -dot(o, d), miss = dot(o, o) - mid * mid;
  if (miss > 1.75 || mid < -1.35) return vec3(0.0);
  vec3 sum = vec3(0.0); float slope = abs(d.y) < 1e-3 ? 1e-3 : d.y;
  float a = (THICK - o.y) / slope, b = (-THICK - o.y) / slope, from = max(0.0, min(a, b)), to = max(a, b);
  // 円盤の外を回る分は省く
  float flat2 = max(dot(d.xz, d.xz), 1e-5), over = -dot(o.xz, d.xz) / flat2, off = length(o.xz + d.xz * over), half_ = off < ${SPAN} ? sqrt((${SPAN} * ${SPAN} - off * off) / flat2) : -1.0;
  from = max(from, over - half_); to = min(to, over + half_);
  if (to > from && half_ > 0.0) {
    float fine = log2(max(1.0, float(textureSize(map, 0).x) / ${2 * SPAN} * pixel * (from + to) * 0.5 / sqrt(max(abs(d.y), 0.08))));
    // 円盤の面に近いほど、細かく進む
    float yFrom = (o.y + slope * from) / THICK, yTo = (o.y + slope * to) / THICK, vFrom = sign(yFrom) * sqrt(abs(yFrom)), vTo = sign(yTo) * sqrt(abs(yTo)), dv = (vTo - vFrom) / float(STEPS);
    for (int i = 0; i < STEPS; i++) {
      float v = vFrom + dv * (float(i) + 0.5), stride = 2.0 * abs(v) * abs(dv) * THICK / abs(slope);
      vec3 p = o + d * ((sign(v) * v * v * THICK - o.y) / slope); vec2 at = lay(p, spins[k]);
      float r = length(p.xz); vec4 m = textureLod(map, at, fine);
      vec2 turned = at * 5.2 + float(k) * 3.7; float drift = noise(turned + 3.0) * 0.65 + noise(turned * 2.1) * 0.35;
      float thin = 0.009 + 0.017 * r, flat_ = exp(-p.y * p.y / (thin * thin)) / thin, wide = exp(-abs(p.y) / (0.028 + 0.05 * exp(-r * 6.0))) / 0.05;
      left *= exp(-stride * m.g * flat_ * 0.95);
      vec3 light = tone(k, r, m.r, drift) * m.r * flat_ * 0.62 + mix(vec3(1.0, 0.24, 0.42), hues[k * 4 + 3], 0.4) * m.b * flat_ * 0.4 + mix(vec3(1.0, 0.8, 0.56), mix(vec3(0.72, 0.8, 1.0), hues[k * 4], 0.4), smoothstep(0.1, 0.7, r)) * m.a * wide * 0.42;
      sum += light * left * stride;
    }
  }
  // 真ん中のふくらみ
  vec3 e = o * vec3(1.0, 1.5, 1.0), g = d * vec3(1.0, 1.5, 1.0); float near = max(0.0, -dot(e, g) / dot(g, g)), apart = dot(e + g * near, e + g * near);
  return sum + (vec3(1.0, 0.77, 0.5) * exp(-apart * 68.0) * 0.62 + vec3(1.0, 0.93, 0.8) * exp(-apart * 620.0) * 0.8 + hues[k * 4] * exp(-apart * 9.0) * 0.08) * mix(1.0, left, 0.6);
}
void main() {
  vec3 way = normalize(ahead * ${FOCAL} + right * (uv.x * 2.0 - 1.0) * aspect + up * (uv.y * 2.0 - 1.0 - lift)), sum = vec3(0.0025, 0.0035, 0.011);
  for (int i = 0; i < count; i++) { float left; vec3 light = disc(order[i], way, left); sum = sum * left + light; }
  color = vec4(1.0 - exp(-sum * birth * 1.55), 1.0);
}`;

/** 銀河 1 つずつを包む、うすい膜の半径。外へ引くと、膜を通りぬけて、宇宙が 1 つの泡に見える */
const BUBBLE = 1.13;
/** はるか遠くに浮かぶ、名もない宇宙の数 */
const OTHERS = 13;

/** 銀河の絵の上に、さっきまで中にいた宇宙を、1 枚の薄い膜として置く。引いていくと、膜はねじれて、銀河の渦に溶ける */
export const COMPOSE = `#version 300 es
precision highp float; in vec2 uv; out vec4 color;
${EYE}
${DISCS}
uniform sampler2D gas, sheet, map; uniform float phase, wide, veil, start, time, others, pixel, clear; uniform highp int count; uniform vec4 film;
vec3 rainbow(float t) { return mix(vec3(0.42, 0.62, 1.0), 0.5 + 0.5 * cos(6.2832 * (t + vec3(0.02, 0.36, 0.62))), 0.42); }
// 泡の膜。まっすぐ見ると透け、縁ほど光る。左上の遠い光を受けて、片側だけが明るい
vec3 skin(vec3 c, float R, vec3 way, float line, out float d) {
  vec3 oc = eye - c; float along = -dot(oc, way); vec3 near = oc + way * along; d = length(near) / R; if (along < 0.0) { d = 9.0; return vec3(0.0); }
  // Skip the iridescence and rim lighting beyond the antialiased edge.
  float f = 1.5 * pixel * along / R;
  if (d >= 1.0 + f) return vec3(0.0);
  vec3 n = near / max(length(near), 1e-4); float inside = 1.0 - smoothstep(1.0 - f, 1.0 + f, d), sun = 0.5 + 0.5 * dot(n, normalize(-right * 0.6 + up * 0.8));
  float rim = pow(min(d, 1.0), 11.0) * 0.32 + exp(-max(0.0, 1.0 - d) * line) * 0.5;
  return rainbow(d * 1.3 + atan(dot(n, up), dot(n, right)) * 0.32 + time * 0.012) * rim * inside * (0.12 + 0.88 * sun * sun * sun);
}
vec3 universes(vec3 way) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < ${OTHERS}; i++) {
    float n = float(i), a = n * 2.39996 + 0.7, far = 5.0 + 3.6 * fract(n * 0.618), R = 0.3 + 0.62 * fract(n * 0.7549 + 0.2); vec3 at = vec3(sin(a) * far, -0.6 - 6.2 * fract(n * 0.5698 + 0.35), cos(a) * far);
    float d; vec3 film = skin(at, R, way, 60.0, d); if (d > 1.02) continue;
    // 真横を向くと 1 本の線になるので、こちらへ傾ける
    vec3 axis = vec3(sin(n * 4.7), 1.1, cos(n * 7.9)), ours = normalize(eye - at); axis = normalize(axis * sign(dot(axis, ours)) + ours * 1.1); vec3 side = normalize(cross(axis, vec3(0.3, 0.2, 1.0))), front = cross(side, axis);
    vec3 p = eye + way * (dot(at - eye, axis) / dot(way, axis)) - at; vec2 q = vec2(dot(p, side), dot(p, front)) / (R * 0.82); float turned = time * 0.03 * (mod(n, 2.0) * 2.0 - 1.0) + n; q = vec2(cos(turned) * q.x - sin(turned) * q.y, sin(turned) * q.x + cos(turned) * q.y);
    vec4 m = textureLod(map, q / ${SPAN} * 0.5 + 0.5, 1.5); float r = length(q);
    vec3 dye = mix(mix(vec3(0.2, 0.5, 1.0), vec3(0.72, 0.3, 1.0), fract(n * 0.37)), vec3(0.1, 0.8, 0.75), step(0.7, fract(n * 0.53)));
    sum += film + (dye * m.r * 0.9 + vec3(1.0, 0.82, 0.62) * (m.a * 0.35 + exp(-r * r * 60.0) * 0.6)) * step(r, ${SPAN}) * 0.6;
  }
  return sum;
}
void main() {
  vec2 q = uv * 2.0 - 1.0;
  vec3 c = texture(gas, uv).rgb;
  vec3 ray = ahead * ${FOCAL} + right * q.x * aspect + up * (q.y - lift);
  vec3 way = normalize(ray); float d;
  if (others > 0.0) {
    c += universes(way) * others * (1.0 - smoothstep(0.02, 0.3, dot(c, vec3(0.4))));
    for (int i = 0; i < count; i++) { float R = ${BUBBLE} * discs[i].w; c += skin(discs[i].xyz, R, way, 70.0, d) * smoothstep(R, R * 1.32, distance(eye, discs[i].xyz)) * others; }
  }
  float t = ray.y < 0.0 ? (film.y - eye.y) / ray.y : -1.0;
  if (t > 0.0 && phase < 1.0) {
    vec3 p = eye + ray * t - film.xyz; float sa = sin(start), ca = cos(start);
    vec2 s = vec2(ca * p.x - sa * p.z, -sa * p.x - ca * p.z) / (${SHEET} * film.w);
    float r = length(s), go = smoothstep(0.0, 0.85, phase);
    // 外の縁ほど遅れて回るので、渦になる
    float a = 5.5 * go * go * exp(-r * 0.42); vec2 w = vec2(cos(a) * s.x - sin(a) * s.y, sin(a) * s.x + cos(a) * s.y);
    float rim = mix(wide * 1.5 + 0.6, 2.4, smoothstep(0.0, 0.5, phase)), keep = smoothstep(rim * 1.25, rim * 0.35, r) * (1.0 - smoothstep(0.3, 0.82, phase));
    keep = max(keep, 1.0 - smoothstep(0.0, 0.14, phase));
    vec3 seen = textureLod(sheet, w / vec2(wide, 1.0) * 0.5 + 0.5, 0.0).rgb;
    c = mix(c, seen, keep);
  }
  // clear が 1 のときは、光のない所を透かす（入口のボタンの中の銀河）
  color = vec4(c * veil, mix(veil, max(c.r, max(c.g, c.b)) * veil, clear));
}`;

/** 星。番号だけから場所を決めるので、形のデータは要らない。FAR 個は、はるか遠くの星。ほかは、銀河 1 つずつに、同じ数だけ散らす */
export const FAR = 1500;
export const STARS_VERTEX = `#version 300 es
precision highp float;
${EYE}
${DISCS}
uniform float scale, birth, veil, clear; uniform vec2 pixels; uniform highp int distant; uniform vec3 hues[${MANY * 4}]; out vec4 tint; out float soft; out vec2 spot;
${CLIP}${MOTE}
vec3 hash(float n) { vec3 p = fract(vec3(n) * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yzx + 33.33); return fract((p.xxy + p.yzz) * p.zyx); }
void main() {
  int star = mote(); spot = corner();
  int k = gl_InstanceID; float id = float(star) + float(k) * 20011.0, own = 1.0; vec3 h = hash(id + 0.5), g = hash(id * 1.37 + 911.0); vec3 p; vec3 c; float size, power;
  if (distant == 1) {
    float z = h.x * 2.0 - 1.0, a = h.y * 6.2832; p = eye + vec3(sqrt(1.0 - z * z) * cos(a), z, sqrt(1.0 - z * z) * sin(a)) * 9.0;
    bool galaxy = star < 60; size = galaxy ? 5.0 + 9.0 * g.x * g.x : 1.0 + 1.1 * g.x * g.x; power = galaxy ? 0.1 + 0.1 * g.y : 0.16 + 0.7 * pow(h.z, 4.0);
    c = mix(vec3(1.0, 0.78, 0.6), vec3(0.6, 0.74, 1.0), g.z); soft = galaxy ? 1.0 : 0.0;
  } else {
    float r = 0.1 - log(1.0 - h.x * 0.97) * 0.3, core = step(g.z, 0.05);
    r = mix(r, abs(g.x - 0.5) * 0.36, core); if (r > 1.12) r = 0.2 + 0.9 * fract(r * 7.0);
    // 渦の腕に集まる。古い星ほど、腕から離れて散らばる
    float arm = floor(h.y * 2.0) * 3.14159, off = (h.z + g.x + g.y - 1.5) * mix(0.62, 1.5, step(0.72, fract(h.y * 37.0)));
    float a = arm + off + ${WIND} * log(r + 0.05), tall = (0.012 + 0.05 * exp(-r * 9.0)) * (h.z + fract(g.y * 9.0) + fract(g.x * 13.0) - 1.5);
    a = mix(a, h.y * 6.2832, core); vec2 q = vec2(cos(a), sin(a)) * r;
    float spin = spins[k]; p = vec3(cos(spin) * q.x + sin(spin) * q.y, tall, -sin(spin) * q.x + cos(spin) * q.y); p = discs[k].xyz + frames[k] * p * discs[k].w; own = discs[k].w;
    float big = pow(fract(h.x * 91.0 + g.y), 26.0);
    size = 1.0 + 0.9 * g.y + 3.6 * big; power = (0.1 + 0.46 * pow(g.x, 3.0) + 0.55 * big) * (1.0 - 0.6 * core) * smoothstep(0.05, 0.34, r);
    c = mix(vec3(1.0, 0.8, 0.56), mix(vec3(0.58, 0.72, 1.0), vec3(0.92, 0.95, 1.0), g.x), smoothstep(0.04, 0.4, r)); c = mix(c, hues[k * 4 + 2] * 1.1, 0.42 * smoothstep(0.15, 0.5, r)); c = mix(c, hues[k * 4 + 3], step(0.965, h.z) * step(0.2, r)); soft = big > 0.3 ? 0.5 : 0.0;
  }
  gl_Position = clip(p); float deep = gl_Position.w;
  if (deep < 0.03) { gl_Position = vec4(2.0, 2.0, 0.0, 1.0); tint = vec4(0.0); return; }
  float near = distant == 1 ? 1.0 : clamp(1.6 * own / deep, 0.45, 5.0);
  gl_Position.xy += spot * max(1.0, size * scale * near + (soft > 0.0 ? 2.0 : 0.6)) / pixels * deep;
  tint = vec4(c * power * birth * veil * smoothstep(0.03, 0.2, deep), clear);
}`;
export const STARS_FRAGMENT = `#version 300 es
precision highp float; in vec4 tint; in float soft; in vec2 spot; out vec4 color;
void main() {
  float r = length(spot);
  float light = soft > 0.9 ? exp(-r * r * 5.0) * (1.0 - r * r) : soft > 0.4 ? exp(-r * r * 16.0) + 0.22 * exp(-r * 4.0) * max(0.0, 1.0 - r) : smoothstep(1.0, 0.25, r);
  vec3 c = tint.rgb * max(light, 0.0); color = vec4(c, max(c.r, max(c.g, c.b)) * tint.a);
}`;

/** 行き先の真下。円盤のガスが、球の光を受けて、そこだけほのかに染まる */
export const glowVertex = (count: number) => `#version 300 es
precision highp float;
${EYE}
${DISCS}
uniform vec4 marks[${count}]; uniform vec3 tones[${count}]; uniform highp int homes[${count}]; uniform float veil; out vec2 q; out vec3 tone;
${CLIP}
void main() {
  q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0; vec4 m = marks[gl_InstanceID]; tone = tones[gl_InstanceID] * m.w * veil * (0.24 + 0.4 * m.z);
  int k = homes[gl_InstanceID]; gl_Position = clip(discs[k].xyz + frames[k] * vec3(m.x + q.x * 0.26, 0.0, m.y + q.y * 0.26) * discs[k].w);
}`;
export const GLOW_FRAGMENT = `#version 300 es
precision highp float; in vec2 q; in vec3 tone; out vec4 color;
void main() { float r = min(1.0, dot(q, q)); color = vec4(tone * exp(-r * 4.0) * (1.0 - r), 0.0); }`;
