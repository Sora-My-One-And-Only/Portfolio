import { CYBER_AIR } from './cyber-air';
import { CYBER_FACADE } from './cyber-facade';
import { CYBER_WALLS } from './cyber-walls';

/** 路面に映す、縦の看板の数（近いほうから） */
export const WET = 10;

/**
 * 2077 の景色：雨の夜の大通りを、低く飛びながら進み続ける。
 * 街は、四角い区画を順に調べて描く（形を持たないので、どこまで進んでも終わらない）。
 * 壁のでこぼこは cyber-walls.ts、当たった壁の色は cyber-facade.ts。通りに張り出した看板・電線・渡り廊下・空の車は、この上に重ねて描く（cyber-hang.ts）。
 * ads は、GPT が描いた架空の広告（横 3 枚 × 縦 2 枚）、hare は、それを乗っ取ったうさぎの広告（同じ並び。scripts/make-cyber-eggs.py）
 */
export const CYBER_SCENE = `#version 300 es
precision highp float;
precision highp int;
in vec2 uv; out vec4 color;
uniform sampler2D ads, hare, things;
uniform float lift;
// 彩蛋（cyber-ads.ts）。aimed は、指している広告：区画の番地（x・y）、面の向き、何枚目か。heat は、その乱れの強さ、hacked は、広告がうさぎの絵に替わっているか
uniform vec4 aimed;
uniform float heat, hacked;
// 路面に映す縦の看板：場所（x・y・z）と、どの絵か。小数のところは、高さの半分（10 で割ってある）
uniform vec4 blades[${WET}];
${CYBER_AIR}
/** 箱に当たるまでの距離と、当たった面の向き */
float box(vec3 ro, vec3 inv, vec3 mid, vec3 half_, out vec3 n) {
  vec3 a = (mid - ro) * inv, b = abs(inv) * half_;
  vec3 near = a - b, away = a + b;
  float t = max(max(near.x, near.y), near.z);
  if (t > min(min(away.x, away.y), away.z) || t < 0.0) return -1.0;
  n = -sign(inv) * step(vec3(t), near);
  return t;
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

${CYBER_WALLS}${CYBER_FACADE}
/** 区画を 1 つずつ進んで、最初に当たる建物を探す。reach より遠くは調べない */
Hit city(vec3 ro, vec3 rd, float reach) {
  vec3 inv = 1.0 / (rd + vec3(1e-5));
  vec2 id = floor(ro.xz / CELL), stride = sign(rd.xz);
  vec2 cross = ((id + max(stride, 0.0)) * CELL - ro.xz) * inv.xz, delta = abs(CELL * inv.xz);
  float t0 = 0.0;
  if (mod(id.x, 5.0) == 0.0) {
    // 大通りの上には何も建っていないので、両側の建物の列まで、ひと息に飛ぶ
    float rows = max(0.0, ceil((cross.x - cross.y) / delta.y));
    t0 = cross.x;
    id += stride * vec2(1.0, rows);
    cross += delta * vec2(1.0, rows);
  }
  for (int i = 0; i < 40; i++) {
    float low = ro.y + rd.y * (rd.y > 0.0 ? t0 : min(cross.x, cross.y));
    if (t0 > reach || low > 180.0) break;
    vec4 b = plan(id, 0);
    // 屋根より上を通りすぎる線は、箱を調べるまでもない
    if (low < b.z && !(mod(id.x, 5.0) == 0.0 || mod(id.y, 6.0) == 0.0)) {
      vec2 mid = (id + 0.5) * CELL;
      vec3 n, m;
      float t = box(ro, inv, vec3(mid.x, b.x * 0.5, mid.y), vec3(b.y, b.x * 0.5, b.y), n);
      float u = box(ro, inv, vec3(mid.x, b.z * 0.5, mid.y), vec3(b.y * 0.62, b.z * 0.5, b.y * 0.62), m);
      bool tower = u > 0.0 && (t < 0.0 || u < t);
      if (tower) { t = u; n = m; b.x = b.z; b.y *= 0.62; }
      if (t > 0.0) return Hit(t, n, id, b.y, b.x, b.w, tower, abs(n.y) > 0.5 ? 2 : 1);
    }
    if (cross.x < cross.y) { t0 = cross.x; cross.x += delta.x; id.x += stride.x; } else { t0 = cross.y; cross.y += delta.y; id.y += stride.y; }
  }
  return Hit(1e4, vec3(0.0), id, 0.0, 0.0, 0.0, false, 0);
}

/** 路面。x は、通りの真ん中からの距離（m）。返すのは塗りの明るさで、wet は、映りこみの強さに掛ける */
vec3 ground(vec3 p, float x, float spot, out float wet) {
  float row = floor(p.z / CELL), f = p.z - row * CELL, aside = abs(x) - 6.9;
  bool crossing = mod(row, 6.0) == 0.0;
  float soft = spot * 1.5 + 0.01;
  // 横の通りと交わる手前と向こうに、横断歩道
  float near = mod(row + 1.0, 6.0) == 0.0 ? CELL - f : mod(row - 1.0, 6.0) == 0.0 ? f : 1e3;
  float zebra = smoothstep(soft, -soft, abs(near - 2.4) - 1.5) * smoothstep(-soft, soft, 0.27 - abs(mod(x, 1.1) - 0.55)) * smoothstep(soft, -soft, aside + 0.3);
  float lane = (smoothstep(0.10 + spot, 0.0, abs(abs(x) - 0.22)) + smoothstep(0.08 + spot, 0.0, abs(abs(x) - 5.6)) * step(0.5, fract(p.z * 0.12))) * step(4.6, near) * (crossing ? 0.0 : 1.0);
  wet = 1.0;
  vec3 c = YELLOW * lane * 0.16 + vec3(0.62, 0.66, 0.70) * zebra * 0.10 / (1.0 + spot * 8.0);
  if (!crossing && aside > -0.35) {
    // 縁石と、敷石の歩道。敷石は、映りこみが鈍い
    float curb = smoothstep(-soft, soft, aside) * smoothstep(soft, -soft, aside - 0.17), walk = smoothstep(-soft, soft, aside - 0.17);
    float joints = max(smoothstep(0.03 + soft, 0.0, abs(mod(aside, 0.62) - 0.31) - 0.0), smoothstep(0.03 + soft, 0.0, abs(mod(p.z, 1.24) - 0.62))) * smoothstep(0.12, 0.03, spot);
    c += vec3(0.055, 0.060, 0.066) * curb + vec3(0.026, 0.030, 0.034) * walk * (1.0 - 0.7 * joints);
    wet = mix(1.0, 0.42 + 0.3 * joints, max(curb, walk)) * (1.0 - 0.6 * smoothstep(soft, -soft, abs(aside + 0.08) - 0.07));
  }
  return c;
}

void main() {
  vec3 eye = vec3(CELL * 0.5 + 1.6 * sin(clock * 0.11), lift + 0.25 * sin(clock * 0.37), travel), rd = gaze(uv);
  float down = rd.y < 0.0 ? -eye.y / rd.y : 1e5, before = 0.0, puddle = 0.0, calm = 0.0;
  Hit h = city(eye, rd, min(down, 430.0));
  bool road = down < h.t;
  vec3 from = eye, look = rd, blade = vec3(0.0);
  float shown = 0.0;
  if (road) {
    // 濡れた路面には、街がさかさに映る。うねりを升目ごとの乱数にすると、映った灯りが四角くざらつく
    before = down;
    vec3 p = eye + rd * down;
    // 遠くでは、1 画素に波がいくつも入る。そのまま映すと、灯りが粒になってちらつくので、波をならして、映るものをぼかす
    calm = smoothstep(0.16, 1.1, down * pixel / max(-rd.y, 0.004));
    float rough = 0.5 * sin(p.x * 5.3 + 1.7 * sin(p.z * 1.9)) * sin(p.z * 4.1 + 1.3 * sin(p.x * 2.3 + clock * 0.6)) * (1.0 - calm);
    puddle = smoothstep(0.25, 0.7, 0.5 + 0.5 * sin(p.x * 0.7 + sin(p.z * 0.23) * 2.0) * sin(p.z * 0.31));
    vec3 n = normalize(vec3((rough * 0.05 + 0.02 * sin(p.z * 3.0 + clock * 2.0) * (1.0 - calm)) * (1.0 - puddle * 0.8), 1.0, rough * 0.10 * (1.0 - puddle * 0.8)));
    from = p + vec3(0.0, 0.01, 0.0);
    look = reflect(rd, n);
    h = city(from, look, 260.0);
    // 張り出した看板は、壁より手前に映る
    float best = h.t;
    vec3 found = vec3(-1.0);
    for (int i = 0; i < ${WET}; i++) {
      float s = (blades[i].z - from.z) / look.z, tall = fract(blades[i].w) * 10.0;
      vec2 q = (from.xy + look.xy * s - blades[i].xy) / vec2(tall * 0.25, tall);
      if (s > 0.0 && s < best && max(abs(q.x), abs(q.y)) < 1.0) { best = s; found = vec3(q, floor(blades[i].w)); }
    }
    if (found.z >= 0.0) {
      shown = best;
      vec2 st = (vec2(found.z, 0.0) + vec2(found.x, -found.y) * 0.5 + 0.5) * vec2(1.0 / 8.0, 4.0 / 9.0);
      vec3 ink = textureLod(things, st, clamp(log2((before + best) * pixel * 110.0 + best * 4.0 * calm), 0.0, 5.0)).rgb;
      vec3 there = from + look * best;
      blade = ink * (0.7 + 1.3 * max(ink.r, max(ink.g, ink.b))) * power(vec2(there.x < CELL * 0.5 ? -1.0 : 1.0, floor(there.z / CELL)));
    }
  }
  vec3 c = shown > 0.0 ? blade : h.kind == 1 ? facade(h, from, look, before, road ? 0.0 : 1.0, h.t * 0.05 * calm) : h.kind == 2 ? vec3(0.006, 0.01, 0.014) : sky(look);
  if (h.kind == 0 && shown == 0.0 && glow < 0.99) c += stars(look) * (1.0 - glow) * (road ? 0.5 : 1.0);
  if (h.kind > 0 || shown > 0.0) c = fogged(c, look, shown > 0.0 ? shown : h.t);
  if (road) {
    vec3 p = eye + rd * down;
    float graze = pow(1.0 - max(-rd.y, 0.0), 3.0), wet;
    vec3 paint = ground(p, p.x - CELL * 0.5, down * pixel, wet);
    c = vec3(0.008, 0.011, 0.014) + c * mix(0.20, 0.85, graze) * mix(0.62, 1.0, puddle) * wet + paint * mix(0.25, 1.0, glow);
    c = fogged(c, vec3(rd.x, 0.0, rd.z), down);
  }
  color = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 1.9)), 1.0);
}`;
