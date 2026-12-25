import { BANKS } from './strand-fog';
import { GRASP } from './strand-grasp';
import { PRESSED } from './strand-prints';
import { SCAN } from './strand-scan';

/** 1 つの章で進む距離と、陸が終わって黒い海になる所 */
export const STRIDE = 95;
const SHORE = 356;

/**
 * DEATH STRANDING の景色：曇り空の下の、苔と岩の谷。章を進むほど谷を奥へ歩き、最後は、黒いタールの海に出る。
 * 走査（オドラデク。strand-scan.ts）が地面を走ると、傾きに合わせて、歩ける所は青、足もとの悪い所は黄、登れない所は赤の印が立つ。
 * relief は、まえもって作った起伏のむら（strand-terrain.ts）、ground は GPT が描いた岩肌（苔は、ここで生やす）
 */
export const STRAND_SCENE = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D ground, relief;
uniform float clock, aspect, pixel, travel, pulse, tilt, veil, side, open, dusk, stirred, sink;
uniform vec4 banks[${BANKS}];
const float SHORE = ${SHORE}.0;
const float WATER = -1.25;

float path(float z) { return 9.0 * sin(z * 0.021) + 5.0 * sin(z * 0.047 + 1.3); }
float bump(vec2 p, float lod) { return textureLod(relief, p, lod).r; }

float height(vec2 p, float lod) {
  float off = p.x - path(p.y);
  float wall = smoothstep(5.0, 52.0, abs(off));
  float h = pow(bump(p / 230.0, lod), 1.7) * 74.0 * wall;
  h += (bump(p / 41.0 + 0.31, lod) - 0.5) * mix(2.4, 13.0, wall);
  h += (bump(p / 8.7 + 0.17, lod) - 0.5) * mix(0.7, 1.9, wall);
  // 谷の底を、沢が縫って流れる
  float brook = off - 8.0 * sin(p.y * 0.043 + 0.6) - 5.0;
  h -= 2.3 * exp(-brook * brook / 16.0);
  return mix(h, -5.0, smoothstep(SHORE - 105.0, SHORE - 6.0, p.y + (bump(p / 90.0, 0.0) - 0.5) * 46.0));
}

vec3 sky(vec3 rd) {
  float up = max(rd.y, 0.0);
  vec3 c = mix(vec3(0.84, 0.875, 0.885), vec3(0.40, 0.49, 0.545), pow(smoothstep(0.0, 0.75, up), 0.75));
  vec2 p = rd.xz / (up + 0.16);
  float cloud = bump(p * 0.05 + clock * 0.0016, 1.0) * 0.6 + bump(p * 0.13 - clock * 0.0022, 1.0) * 0.4;
  c = mix(c, vec3(0.93, 0.95, 0.95), smoothstep(0.42, 0.72, cloud) * 0.6 * smoothstep(0.0, 0.2, up));
  c = mix(c, vec3(0.33, 0.41, 0.46), smoothstep(0.5, 0.2, cloud) * 0.42 * smoothstep(0.02, 0.35, up));
  return c;
}

${SCAN}
${PRESSED}

/** 文章のうしろに集まる霧の濃さ。縁はむらに合わせて崩し、ゆっくり流す（まっすぐな縁だと、板に見える） */
float bank(vec2 p) {
  float drift = bump(p * 0.13 + clock * vec2(0.0035, 0.001), 1.0) * 0.6 + bump(p * 0.34 - clock * vec2(0.005, 0.0), 1.0) * 0.4 - 0.45;
  float thick = 0.0;
  for (int i = 0; i < ${BANKS}; i++) {
    if (banks[i].z <= 0.0) break;
    // 角を大きく丸める
    float round_ = min(0.2, min(banks[i].z, banks[i].w));
    vec2 d = abs(p - banks[i].xy) - banks[i].zw + round_;
    float away = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - round_;
    // 文章のすぐうしろは濃く、その外は、流れるむらに沿って、うすく長く引く
    float near = smoothstep(0.17, -0.01, away + max(drift, 0.0) * 0.12);
    float wisp = smoothstep(0.46, 0.04, away + drift * 0.75);
    thick = max(thick, near + (1.0 - near) * wisp * 0.72);
  }
  return thick;
}

void main() {
  vec2 screen = uv * 2.0 - 1.0;
  vec3 eye = vec3(path(travel) * 0.72, 5.6 - sink, travel);
  float ahead = (path(travel + 60.0) * 0.72 - eye.x) / 60.0;
  vec3 rd = normalize(vec3((screen.x - side) * aspect * 0.6 + ahead, (screen.y - tilt) * 0.6, 1.0));

  // 地面までの道のり。遠いほど、粗く測る
  float t = 1.0, gap = 1.0, before = 1.0;
  bool land = false;
  float roof = rd.y > 0.0 ? (72.0 - eye.y) / rd.y : 1e5;
  float far = min(330.0, roof);
  for (int i = 0; i < 110; i++) {
    vec3 p = eye + rd * t;
    gap = p.y - height(p.xz, clamp(log2(t * 0.045), 0.0, 4.0));
    if (gap < 0.0015 * t) { land = true; break; }
    before = t;
    t += max(0.12, gap * 0.42) + t * 0.0022;
    if (t > far) break;
  }
  if (land) for (int i = 0; i < 5; i++) {
    float mid = (before + t) * 0.5;
    vec3 p = eye + rd * mid;
    if (p.y < height(p.xz, clamp(log2(mid * 0.045), 0.0, 4.0))) t = mid; else before = mid;
  }
  float pool = rd.y < 0.0 ? (WATER - eye.y) / rd.y : 1e5;
  bool wet = pool < (land ? t : 1e4);
  if (wet) t = pool;

  vec3 facing = vec3(0.0, 1.0, 0.0);
  vec3 air = sky(rd);
  vec3 c = air;
  float sea = smoothstep(SHORE - 60.0, SHORE + 20.0, eye.z + rd.z * t);
  if (wet) {
    vec3 p = eye + rd * t;
    float lod = clamp(log2(t * 0.02), 0.0, 6.0);
    vec2 q = p.xz * vec2(0.055, 0.12);
    vec2 slide = vec2(clock * 0.012, clock * 0.02);
    float swell = mix(0.16, 0.05, sea) / (1.0 + t * 0.02);
    vec3 n = normalize(vec3((bump(q + slide, lod) - bump(q + slide + vec2(0.012, 0), lod)) * swell * 26.0, 1.0,
                            (bump(q - slide, lod) - bump(q - slide + vec2(0, 0.012), lod)) * swell * 26.0));
    // 手の跡：へこんだ縁が、空を映して光る
    vec3 mark = stirred > 0.0 ? pressed(p.xz, t * pixel * 1.2 / HAND) : vec3(0.0);
    n = normalize(vec3(n.x - mark.x, n.y, n.z - mark.y));
    vec3 back = reflect(rd, n);
    float graze = pow(1.0 - max(dot(-rd, n), 0.0), 4.0);
    vec3 bed = mix(vec3(0.12, 0.17, 0.17), vec3(0.006, 0.008, 0.011), sea);
    c = mix(bed, sky(vec3(back.x, abs(back.y), back.z)), mix(0.14 + 0.7 * graze, 0.012 + 0.5 * graze * graze, sea) * (1.0 - 0.8 * mark.z) + min(0.62, dot(mark.xy, mark.xy) * 0.9));
    // 雨粒の輪
    vec2 cell = floor(p.xz * 0.8), f = fract(p.xz * 0.8) - 0.5;
    float seed = fract(sin(dot(cell, vec2(12.7, 78.2))) * 43758.5);
    float age = fract(clock * 0.7 + seed);
    c += (1.0 - age) * (1.0 - age) * mix(0.16, 0.045, sea) * smoothstep(0.07, 0.0, abs(length(f) - age * 0.45)) * step(0.55, seed) * smoothstep(46.0, 8.0, t);
  } else if (land) {
    vec3 p = eye + rd * t;
    float e = 0.05 + t * 0.0028;
    float lod = clamp(log2(t * 0.03), 0.0, 4.0);
    float h = height(p.xz, lod);
    vec3 n = normalize(vec3(h - height(p.xz + vec2(e, 0), lod), e, h - height(p.xz + vec2(0, e), lod)));
    facing = n;
    // くぼみほど暗い（まわりをならした高さとの差から）
    float hollow = clamp(0.62 + (h - height(p.xz, 4.6)) * 0.17, 0.34, 1.12);
    float grain = clamp(log2(t * pixel * 1024.0 / 5.0) - 0.4, 0.0, 9.0);
    vec3 w = pow(abs(n), vec3(5.0)); w /= w.x + w.y + w.z;
    vec3 rock = textureLod(ground, p.xz / 7.0, grain).rgb * w.y + textureLod(ground, p.zy / 9.0, grain).rgb * w.x + textureLod(ground, p.xy / 9.0, grain).rgb * w.z;
    rock = mix(rock, textureLod(ground, p.xz / 31.0, max(0.0, grain - 2.0)).rgb, 0.35);
    float moss = smoothstep(0.70, 0.97, n.y) * smoothstep(0.30, 0.68, bump(p.xz / 26.0, 1.0) + (bump(p.xz / 5.0, lod) - 0.5) * 0.5);
    float light = dot(rock, vec3(0.3, 0.6, 0.1));
    rock = mix(rock * vec3(1.02, 1.0, 1.0), vec3(0.40, 0.46, 0.22) * (0.16 + light * 2.4), moss * 0.8);
    float day = 0.52 + 0.48 * n.y + 0.55 * max(0.0, dot(n, normalize(vec3(-0.55, 0.5, 0.35))));
    c = rock * day * hollow * 2.25;
    c *= mix(0.5, 1.0, smoothstep(WATER, WATER + 0.9, p.y));
  }
  if (land || wet) c = scan(c, eye + rd * t, facing, eye, rd, t);
  float reach = (land || wet) ? t : 1e4;
  float fog = 1.0 - exp(-pow(reach / mix(150.0, 260.0, sea), 1.6));
  // 海の果ては、空の下の端と同じ色にして、水平線を霧に溶かす
  c = mix(c, mix(vec3(0.76, 0.807, 0.828), sky(vec3(rd.x, 0.0, rd.z)), sea), fog * ((land || wet) ? 1.0 : 0.0));

  // 章ごとの目印の光（配達先の柱）
  vec2 flat_ = normalize(rd.xz);
  for (int i = 1; i < 4; i++) {
    vec2 at = vec2(0.0, float(i) * ${STRIDE}.0 + 42.0);
    at.x = path(at.y) * 0.9 + (i == 2 ? -9.0 : 8.0);
    vec2 to = at - eye.xz;
    float along = dot(to, flat_);
    if (along < 4.0 || along > reach * length(rd.xz)) continue;
    float beside = abs(to.x * flat_.y - to.y * flat_.x);
    float y = eye.y + rd.y / length(rd.xz) * along;
    float thick = 0.10 + along * pixel * 0.8;
    float glow = smoothstep(thick, 0.0, beside) + 0.22 * exp(-beside * 1.4);
    c = mix(c, vec3(1.0, 0.56, 0.12), glow * smoothstep(46.0, 6.0, y) * smoothstep(-2.0, 0.5, y) * exp(-along * 0.009) * 0.9);
  }

  // 海の上の、さかさの虹。雲に溶けるように、幅を広く、縁をやわらかくする
  float beach = smoothstep(SHORE - 60.0, SHORE + 8.0, eye.z);
  if (beach > 0.0) {
    float arc = (length(vec2((screen.x - 0.34) * aspect, screen.y - 1.62)) - 1.24) * 9.0;
    vec3 bow = exp(-pow(vec3(arc + 0.42, arc, arc - 0.42) * 1.5, vec3(2.0)));
    float cloud = 0.45 + 0.75 * bump(screen * vec2(0.16, 0.1) + clock * 0.002, 2.0);
    c += (bow - 0.12 * dot(bow, vec3(1.0))) * 0.17 * (1.0 - dusk) * cloud * beach * smoothstep(0.0, 0.12, rd.y);
  }
  // 日が暮れる。水平線のあたりにだけ、明るさを残す
  c = mix(c, c * mix(vec3(0.05, 0.075, 0.11), vec3(0.20, 0.27, 0.34), exp(-abs(rd.y) * 7.0)), dusk);
  // open の分だけ、右の半分の霧を晴らす（立体映像を映す所）
  c = mix(c, vec3(0.79, 0.83, 0.85), veil * (1.0 - open * smoothstep(0.34, 0.66, uv.x)));
  c = mix(c, vec3(0.845, 0.88, 0.895), 0.94 * bank(vec2(uv.x * aspect, uv.y)));
  color = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 1.12)), 1.0);
}`;

/** 仕上げ：雨脚。粒のようなざらつきは足さない */
export const STRAND_FINISH = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D view;
uniform float clock, aspect, veil, drag;
${GRASP}
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float rain(vec2 p, float size, float speed) {
  p.x += p.y * 0.055;
  p *= vec2(size, size * 0.075);
  float lane = floor(p.x);
  p.y += clock * speed * (0.8 + 0.5 * hash(vec2(lane, 3.0)));
  float seed = hash(vec2(lane, floor(p.y)));
  vec2 f = fract(p) - vec2(0.5, 0.0);
  return step(0.80, seed) * smoothstep(0.055, 0.0, abs(f.x + (seed - 0.9) * 3.0)) * smoothstep(0.0, 0.2, f.y) * smoothstep(0.75, 0.3, f.y);
}
void main() {
  vec3 c = texture(view, uv).rgb;
  vec3 soft = textureLod(view, uv, 4.5).rgb;
  c = mix(c, max(c, soft), 0.16);
  if (drag > 0.0) c = grasp(c, vec2((uv.x - 0.5) * aspect, uv.y), 1.0 / float(textureSize(view, 0).y));
  vec2 p = vec2(uv.x * aspect, uv.y);
  float drops = rain(p, 46.0, 3.0) * 0.16 + rain(p + 3.7, 88.0, 4.4) * 0.10;
  c = mix(c, vec3(0.94, 0.97, 0.98), drops * (1.0 - veil));
  c *= 1.0 - 0.16 * pow(length((uv - 0.5) * vec2(1.0, 0.8)) * 1.35, 3.0);
  // 見えないほどのゆらぎ。空のなめらかな濃淡が、縞に見えないようにする
  c += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  color = vec4(c, 1.0);
}`;
