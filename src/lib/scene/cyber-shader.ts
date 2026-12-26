/**
 * 2077 の景色：雨の夜の大通りを、低く飛びながら進み続ける。
 * 街は、四角い区画を順に調べて描く（形を持たないので、どこまで進んでも終わらない）。
 * ads は、GPT が描いた架空の広告（横 3 枚 × 縦 2 枚）、hare は、それを乗っ取ったうさぎの広告（同じ並び。scripts/make-cyber-eggs.py）
 */
export const CYBER_SCENE = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D ads, hare;
uniform float clock, aspect, pixel, travel, lift, side, tilt;
// 彩蛋（cyber-ads.ts）。aimed は、指している広告：区画の番地（x・y）、面の向き、何枚目か。heat は、その乱れの強さ、hacked は、広告がうさぎの絵に替わっているか
uniform vec4 aimed;
uniform float heat, hacked;
// 停電。cut は、はじまった所（x・z）、灯りの消えた輪の広がり、灯りが戻った所の手前の端（カメラからの奥行き）。glow は、街の灯りが空を照らす明るさ
uniform vec4 cut;
uniform float glow;
const float CELL = 17.0;
const vec3 YELLOW = vec3(1.0, 0.86, 0.02), CYAN = vec3(0.10, 0.92, 1.0), RED = vec3(1.0, 0.10, 0.20), PINK = vec3(1.0, 0.08, 0.55);

float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }

bool street(vec2 id) { return mod(id.x, 5.0) == 0.0 || mod(id.y, 6.0) == 0.0; }
vec3 neon(float k) { return k < 0.3 ? CYAN : k < 0.55 ? YELLOW : k < 0.8 ? RED : PINK; }

/** 箱に当たるまでの距離と、当たった面の向き */
float box(vec3 ro, vec3 inv, vec3 mid, vec3 half_, out vec3 n) {
  vec3 a = (mid - ro) * inv, b = abs(inv) * half_;
  vec3 near = a - b, away = a + b;
  float t = max(max(near.x, near.y), near.z);
  if (t > min(min(away.x, away.y), away.z) || t < 0.0) return -1.0;
  n = -sign(inv) * step(vec3(t), near);
  return t;
}

vec3 haze(vec3 rd) {
  float low = exp(-max(rd.y, 0.0) * 4.2);
  vec3 c = mix(vec3(0.010, 0.017, 0.032), vec3(0.035, 0.135, 0.165), low);
  c += vec3(0.17, 0.045, 0.05) * exp(-max(rd.y, 0.0) * 11.0) * (0.5 + 0.5 * rd.x);
  return mix(vec3(0.007, 0.012, 0.028) + vec3(0.010, 0.022, 0.044) * low, c, glow);
}

/** その区画に、電気が来ているか */
float power(vec2 id) {
  if (cut.z <= 0.0) return 1.0;
  vec2 mid = (id + 0.5) * CELL;
  float k = hash(id + 6.1);
  float gone = smoothstep(0.0, 16.0, cut.z - length(mid - cut.xy) - k * 24.0);
  return 1.0 - gone * smoothstep(20.0, 0.0, mid.y - travel - cut.w - k * 30.0);
}

/** 街の灯りが消えて、はじめて見える星と、天の川 */
vec3 stars(vec3 rd) {
  vec2 p = rd.xy / (abs(rd.z) + 0.25) * 30.0;
  float bend = p.y * 0.62 + p.x * 0.5 - 9.0 + 2.2 * sin(p.x * 0.21) + 1.1 * sin(p.y * 0.37 + 1.0);
  float river = exp(-bend * bend * 0.018);
  vec3 c = vec3(0.055, 0.070, 0.115) * river * (0.75 + 0.25 * sin(p.x * 0.9 + 1.7 * sin(p.y * 0.6)));
  for (int i = 0; i < 3; i++) {
    vec2 cell = floor(p), f = fract(p) - 0.5;
    float k = hash(cell + float(i) * 31.0), much = fract(k * 57.0);
    vec2 at = (vec2(hash(cell + 3.1), hash(cell + 8.7)) - 0.5) * 0.7;
    float wide = max(0.05, pixel * 34.0 * exp2(float(i)));
    float beam = smoothstep(wide * (0.55 + 0.9 * much * much), 0.0, length(f - at)) * step(0.90 - 0.30 * river, k);
    c += mix(vec3(0.72, 0.84, 1.0), vec3(1.0, 0.86, 0.70), fract(k * 91.0)) * beam * (0.14 + 1.5 * pow(much, 5.0)) * (0.8 + 0.2 * sin(clock * (2.0 + much * 3.0) + k * 90.0));
    p = p * 1.9 + 7.3;
  }
  return c;
}

vec3 facade(vec3 p, vec3 n, vec2 id, float t, float tall) {
  float seed = hash(id), other = hash(id + 7.7);
  float across = abs(n.x) > 0.5 ? p.z : p.x;
  vec2 pitch = vec2(mix(0.9, 1.9, other), mix(1.5, 2.3, seed));
  vec2 w = vec2(across, p.y) / pitch;
  vec2 cell = floor(w), f = fract(w);
  float on = hash(cell + id * 13.1);
  float busy = mix(0.60, 0.88, hash(id + 2.2));
  // 縁を、画素の大きさに合わせてなめらかにする
  vec2 thin = max(vec2(t * pixel * 1.6) / pitch, 0.004);
  vec2 pane = smoothstep(-thin, thin, vec2(0.34, 0.27) - abs(f - vec2(0.5, 0.53)));
  float glass = pane.x * pane.y;
  vec3 lamp = mix(vec3(1.0, 0.66, 0.30), vec3(0.42, 0.90, 1.0), step(0.55, fract(on * 7.0 + seed)));
  float shine = step(busy, on) * (0.3 + 0.9 * fract(on * 31.0));
  // 近い窓は、のっぺりした色の板に見えるので、天井の灯りから下へ暗くし、桟を入れる
  float near = smoothstep(60.0, 18.0, t);
  shine *= mix(1.0, (0.35 + 0.95 * f.y * f.y) * (1.0 - 0.8 * smoothstep(thin.x + 0.02, 0.0, abs(f.x - 0.5))), near);
  // 遠い窓は、1 つずつ描くとちらつくので、ならした明るさにする
  float far = smoothstep(0.25, 0.9, t * pixel * 1.5 / pitch.x);
  float live = power(id);
  vec3 c = (vec3(0.012, 0.017, 0.022) + vec3(0.010, 0.016, 0.02) * f.y) * mix(0.35, 1.0, live);
  c += lamp * mix(glass * shine, 0.42 * (1.0 - busy), far) * 0.75 * live;
  // 停電の間に見えるのは、ろうそくの窓だけ
  c += vec3(1.0, 0.50, 0.16) * glass * step(0.984, on) * (1.0 - live) * (1.0 - far) * (0.24 + 0.05 * sin(clock * 7.0 + on * 900.0));
  // 階の途中の光る帯と、角の灯り
  float band = fract(p.y / mix(9.0, 23.0, other));
  c += neon(fract(seed * 5.0)) * smoothstep(0.02 + t * pixel * 0.1, 0.0, abs(band - 0.5)) * step(0.62, seed) * 0.9 * live;
  c *= 0.35 + 0.65 * smoothstep(0.0, 12.0, p.y);

  // 広告。大通りに面した壁と、交差点に向いた壁に出す
  vec2 centre = (id + 0.5) * CELL;
  float local = abs(n.x) > 0.5 ? (p.z - centre.y) * -n.x : (p.x - centre.x) * n.z;
  for (int i = 0; i < 2; i++) {
    float k = hash(id + vec2(float(i) * 3.3 + 0.4, abs(n.x) * 5.0));
    if (k < 0.34) continue;
    float size = mix(3.4, 5.9, fract(k * 17.0));
    float y = float(i) * 14.0 + mix(7.5, 12.0, fract(k * 5.0));
    if (y + size > tall) continue;
    vec2 q = vec2(local - (fract(k * 23.0) - 0.5) * 3.0, p.y - y) / size;
    float edge = max(abs(q.x), abs(q.y));
    if (edge < 1.0) {
      float pick = floor(fract(k * 61.0) * 6.0);
      float slip = step(0.93, hash(vec2(floor(q.y * 14.0), floor(clock * 9.0 + k * 50.0)))) * step(0.72, fract(clock * 0.21 + k * 9.0)) * 0.12;
      // 指されると、信号が乱れて、もう片方の広告が、帯になってのぞく
      float mine = heat * step(abs(id.x - aimed.x) + abs(id.y - aimed.y) + abs(step(0.5, abs(n.z)) - aimed.z) + abs(float(i) - aimed.w), 0.5);
      float strip = hash(vec2(floor(q.y * 9.0), floor(clock * 7.0) + 3.0));
      slip += mine * (strip - 0.5) * 0.30 * step(0.55, fract(strip * 7.0));
      vec2 st = clamp(vec2(q.x + slip, -q.y) * 0.5 + 0.5, 0.008, 0.992);
      vec2 where = (st + vec2(mod(pick, 3.0), floor(pick / 3.0))) / vec2(3.0, 2.0);
      float fine = max(0.0, log2(t * pixel * 512.0 / size) - 0.6);
      vec3 ad = abs(hacked - step(1.0 - mine * 0.62, strip)) < 0.5 ? textureLod(ads, where, fine).rgb : textureLod(hare, where, fine).rgb * 0.8;
      float lines = 0.86 + 0.14 * sin(p.y * 38.0) * (1.0 - far);
      vec3 rim = neon(fract(k * 41.0));
      c = vec3(0.012, 0.02, 0.028) * mix(0.35, 1.0, live) + (rim * 0.035 + ad * 1.9 * lines + rim * smoothstep(0.96, 0.985, edge) * (1.2 + 0.9 * mine)) * live;
    } else {
      c += neon(fract(k * 41.0)) * 0.05 * exp(-(edge - 1.0) * 3.0) * live;
    }
  }
  return c;
}

/** 区画を 1 つずつ進んで、最初に当たる建物を探す */
float city(vec3 ro, vec3 rd, int most, out vec3 c) {
  vec3 inv = 1.0 / (rd + vec3(1e-5));
  vec2 id = floor(ro.xz / CELL), stride = sign(rd.xz);
  vec2 cross = ((id + max(stride, 0.0)) * CELL - ro.xz) * inv.xz, delta = abs(CELL * inv.xz);
  c = haze(rd);
  for (int i = 0; i < most; i++) {
    if (!street(id)) {
      float seed = hash(id + 0.7);
      float tall = 15.0 + 62.0 * seed * seed + (mod(id.x, 5.0) == 1.0 || mod(id.x, 5.0) == 4.0 ? 9.0 : 24.0 * hash(id + 4.1));
      vec2 mid = (id + 0.5) * CELL;
      float wide = CELL * mix(0.43, 0.485, hash(id + 9.0));
      vec3 n, m;
      float t = box(ro, inv, vec3(mid.x, tall * 0.5, mid.y), vec3(wide, tall * 0.5, wide), n);
      float top = tall * (1.25 + 0.5 * hash(id + 5.0));
      float u = box(ro, inv, vec3(mid.x, top * 0.5, mid.y), vec3(wide * 0.62, top * 0.5, wide * 0.62), m);
      if (u > 0.0 && (t < 0.0 || u < t)) { t = u; n = m; }
      if (t > 0.0) {
        vec3 p = ro + rd * t;
        c = abs(n.y) > 0.5 ? vec3(0.006, 0.01, 0.014) : facade(p, n, id, t, top);
        float fog = 1.0 - exp(-pow(t / 165.0, 1.25));
        c = mix(c, haze(normalize(vec3(rd.x, max(0.0, rd.y) * 0.6, rd.z))) * 1.25, fog);
        return t;
      }
    }
    if (cross.x < cross.y) { cross.x += delta.x; id.x += stride.x; } else { cross.y += delta.y; id.y += stride.y; }
    if (min(cross.x, cross.y) > 520.0) break;
  }
  return 1e4;
}

void main() {
  vec2 screen = uv * 2.0 - 1.0;
  vec3 eye = vec3(CELL * 0.5 + 1.6 * sin(clock * 0.11), lift + 0.25 * sin(clock * 0.37), travel);
  vec3 rd = normalize(vec3((screen.x - side) * aspect * 0.72, (screen.y - tilt) * 0.72, 1.0));
  float roll = 0.018 * sin(clock * 0.17);
  rd.xy = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * rd.xy;

  vec3 c;
  float t = city(eye, rd, 58, c);
  if (t > 9e3 && glow < 0.99) c += stars(rd) * (1.0 - glow);
  float down = rd.y < 0.0 ? -eye.y / rd.y : 1e5;
  if (down < t) {
    t = down;
    vec3 p = eye + rd * t;
    // 路面のうねり。升目ごとの乱数にすると、映った灯りが四角くざらつく
    float rough = 0.5 * sin(p.x * 5.3 + 1.7 * sin(p.z * 1.9)) * sin(p.z * 4.1 + 1.3 * sin(p.x * 2.3 + clock * 0.6));
    float puddle = smoothstep(0.25, 0.7, 0.5 + 0.5 * sin(p.x * 0.7 + sin(p.z * 0.23) * 2.0) * sin(p.z * 0.31));
    vec3 n = normalize(vec3((rough * 0.05 + 0.02 * sin(p.z * 3.0 + clock * 2.0)) * (1.0 - puddle * 0.8), 1.0, rough * 0.10 * (1.0 - puddle * 0.8)));
    vec3 mirror;
    vec3 bounce = reflect(rd, n);
    if (city(p + vec3(0, 0.01, 0), bounce, 22, mirror) > 9e3 && glow < 0.99) mirror += stars(bounce) * (1.0 - glow) * 0.5;
    float graze = pow(1.0 - max(-rd.y, 0.0), 3.0);
    c = vec3(0.008, 0.011, 0.014) + mirror * mix(0.20, 0.85, graze) * mix(0.62, 1.0, puddle);
    // 車線と、走り去る車の赤と白の筋
    float x = p.x - CELL * 0.5;
    float lane = smoothstep(0.10 + t * pixel, 0.0, abs(abs(x) - 0.22)) + smoothstep(0.08 + t * pixel, 0.0, abs(abs(x) - 5.6)) * step(0.5, fract(p.z * 0.12));
    c += YELLOW * lane * 0.16 * mix(0.25, 1.0, glow);
    c = mix(c, haze(vec3(rd.x, 0.0, rd.z)) * 1.25, 1.0 - exp(-pow(t / 165.0, 1.25)));
  }

  // 空を行き交う車。前は白、うしろは赤
  for (int i = 0; i < 14; i++) {
    float k = float(i);
    float way = mod(k, 2.0) * 2.0 - 1.0;
    float z = mod(hash(vec2(k, 1.0)) * 260.0 + clock * (9.0 + 11.0 * hash(vec2(k, 2.0))) * way, 260.0) + 6.0;
    vec3 at = vec3(CELL * 0.5 + way * (2.6 + 2.6 * hash(vec2(k, 3.0))), 9.0 + floor(hash(vec2(k, 4.0)) * 4.0) * 6.5, eye.z + z);
    if (z > t * rd.z) continue;
    vec3 to = at - eye;
    float along = dot(to, rd);
    vec3 miss = to - rd * along;
    miss.x = max(0.0, abs(miss.x) - 0.42);
    float d = length(miss * vec3(1.0, 1.7, 1.0)) / (1.0 + along * 0.004);
    c += (way < 0.0 ? vec3(0.95, 0.98, 1.0) : RED) * (0.016 / (0.012 + d * d * 2.2)) * exp(-along * 0.011) * 0.8;
  }
  color = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 1.9)), 1.0);
}`;

/** 仕上げ：看板の光のにじみ・色ずれ・雨。粒のようなざらつきは足さない。文章を読む章では暗く落とす */
export const CYBER_FINISH = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D view;
uniform float clock, aspect, dim, wet;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float rain(vec2 p, float size, float speed) {
  p.x += p.y * 0.12;
  p *= vec2(size, size * 0.06);
  float lane = floor(p.x);
  p.y += clock * speed * (0.8 + 0.5 * hash(vec2(lane, 3.0)));
  float seed = hash(vec2(lane, floor(p.y)));
  vec2 f = fract(p) - vec2(0.5, 0.0);
  return step(0.72, seed) * smoothstep(0.06, 0.0, abs(f.x + (seed - 0.86) * 2.4)) * smoothstep(0.0, 0.15, f.y) * smoothstep(0.7, 0.25, f.y);
}
void main() {
  vec2 away = (uv - 0.5) * 0.0035;
  vec3 c = vec3(texture(view, uv + away).r, texture(view, uv).g, texture(view, uv - away).b);
  vec3 glow = textureLod(view, uv, 3.0).rgb * 0.30 + textureLod(view, uv, 5.0).rgb * 0.42 + textureLod(view, uv, 6.5).rgb * 0.35;
  c += glow * glow * 1.15;
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec3 lit = 0.25 + glow * 1.6;
  c += lit * (rain(p, 40.0, 4.6) * 0.16 + rain(p + 5.1, 78.0, 6.2) * 0.10) * wet;
  c *= 1.0 - 0.5 * pow(length(uv - 0.5) * 1.25, 3.0);
  c *= 1.0 - dim;
  // 見えないほどのゆらぎ。暗い空のなめらかな濃淡が、縞に見えないようにする
  c += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  color = vec4(c, 1.0);
}`;
