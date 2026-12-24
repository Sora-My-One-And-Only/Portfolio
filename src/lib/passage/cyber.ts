import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

/** 侵入の暗号に使う文字。1 枚の細長い絵にして、シェーダーから 1 字ずつ取り出す */
const GLYPHS = '0123456789ABCDEF';
const GLYPH = { width: 32, height: 48 };

const FRAGMENT = `${HEAD}
uniform sampler2D glyphs;
/** 回廊を進んだ距離 */
uniform float run;
const vec3 YELLOW = vec3(0.988, 0.933, 0.04), RED = vec3(1.0, 0.13, 0.2), CYAN = vec3(0.1, 0.92, 1.0);

float glyph(vec2 q, float id, float lod) {
  if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) return 0.0;
  return textureLod(glyphs, vec2((clamp(q.x, 0.04, 0.96) + mod(floor(id), 16.0)) / 16.0, 1.0 - q.y), lod).r;
}

/** 侵入されて、横の帯ごとにずれる表紙。色の版もずれる */
vec3 torn(vec2 p) {
  float beat = floor(time * 14.0);
  float force = ease(0.0, 0.5, time);
  float band = floor(p.y * 9.0 + 0.5 * sin(beat));
  float fine = floor(p.y * 46.0);
  float shift = (hash(vec2(band, beat)) - 0.5) * step(0.52, hash(vec2(band + 7.0, beat))) * 0.42 + (hash(vec2(fine, beat)) - 0.5) * 0.05;
  vec2 q = p + vec2(shift * force * force, 0.0);
  float apart = (0.006 + 0.03 * abs(shift)) * force;
  vec3 c = vec3(over(space(q), emblem(q + vec2(apart, 0.0))).r, over(space(q), emblem(q)).g, over(space(q), emblem(q - vec2(apart, 0.0))).b);
  return mix(c, c * mix(vec3(1.0), vec3(1.1, 0.72, 0.8), 0.6), force);
}

/** 塔の高さ。真ん中は、通り抜けるために空けておく */
float tower(vec2 id, float ceiling) {
  float aside = abs(id.x + 0.5);
  if (aside < 1.6) return 0.0;
  float h = hash(id * 0.71 + ceiling * 37.0);
  return min(1.95, 0.35 + h * h * 2.6 + max(0.0, aside - 3.0) * 0.22);
}

/** 情報の要塞：上下から塔がせり出した、暗い回廊を飛ぶ */
vec3 fortress(vec2 p) {
  p = turn(0.1 * sin(run * 0.055) - 0.35 * arrive) * p;
  vec3 from = vec3(0.35 * sin(run * 0.09), 0.18 * sin(run * 0.07), run);
  vec3 way = normalize(vec3(p, 1.12));
  const float FLOOR = 2.15;
  vec2 id = floor(from.xz), go = sign(way.xz);
  vec2 stride = 1.0 / max(abs(way.xz), 1e-4);
  vec2 side = (id + max(go, 0.0) - from.xz) * go * stride;
  float t = 0.0;
  bool hit = false, wall = false, along = false;
  float top = 0.0, up = 1.0, tall = 0.0;
  for (int i = 0; i < 52; i++) {
    bool x = side.x < side.y;
    float enter = min(side.x, side.y);
    id += x ? vec2(go.x, 0.0) : vec2(0.0, go.y);
    side += x ? vec2(stride.x, 0.0) : vec2(0.0, stride.y);
    float leave = min(side.x, side.y);
    float low = tower(id, 0.0), high = tower(id, 1.0);
    float y0 = from.y + way.y * enter, y1 = from.y + way.y * leave;
    if (y0 < low - FLOOR || y0 > FLOOR - high) { hit = wall = true; along = x; t = enter; up = y0 < 0.0 ? 1.0 : -1.0; tall = up > 0.0 ? low : high; break; }
    if (y1 < low - FLOOR || y1 > FLOOR - high) { hit = true; up = way.y < 0.0 ? 1.0 : -1.0; tall = up > 0.0 ? low : high; t = ((tall - FLOOR) * up - from.y) / way.y; break; }
    if (enter > 46.0) break;
  }
  float glow = exp(-length(p * vec2(1.0, 1.35)) * 3.0);
  vec3 haze = vec3(0.13, 0.012, 0.03) + mix(RED * 0.55, YELLOW, 0.55) * glow * 1.15;
  if (!hit) return haze;

  vec3 at = from + way * t;
  float lod = clamp(log2(t * 1.6), 0.0, 4.0);
  float seed = hash(id + up * 11.0);
  vec3 tint = seed > 0.9 ? YELLOW : seed > 0.72 ? CYAN : RED;
  vec3 c = vec3(0.02, 0.006, 0.014) + tint * 0.02;
  float wide = 0.012 + t * pixel * 1.3;
  if (wall) {
    // 左右の壁で、文字が裏返しにならない向きにそろえる
    float u = along ? (go.x > 0.0 ? 1.0 - fract(at.z) : fract(at.z)) : fract(at.x);
    float height = at.y * up + FLOOR;
    // 壁を流れ落ちる暗号
    vec2 g = vec2(u * 5.0, at.y * 3.4);
    float lane = floor(g.x);
    float drift = hash(vec2(lane, seed * 91.0));
    float scroll = g.y + time * (0.8 + 2.6 * drift);
    float row = floor(scroll);
    float letter = glyph(vec2((fract(g.x) - 0.12) / 0.76, (fract(scroll) - 0.1) / 0.8), hash(vec2(lane + row * 3.0, seed * 50.0 + row)) * 16.0, lod);
    float lively = pow(fract(row * 0.137 + drift * 5.0), 3.0);
    c += tint * letter * (0.12 + 1.25 * lively) * smoothstep(0.0, 0.25, tall - height + 0.15);
    float edge = min(min(u, 1.0 - u), abs(tall - height));
    c += tint * (smoothstep(wide, wide * 0.25, edge) * 0.95 + exp(-edge * 26.0) * 0.16);
  } else {
    vec2 f = fract(at.xz);
    float edge = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
    bool street = tall < 0.01;
    vec3 line = street ? RED * 0.6 : tint;
    c += line * (smoothstep(wide, wide * 0.25, edge) * (street ? 0.55 : 1.0) + exp(-edge * 22.0) * 0.1);
    // 足もとの線の上を、信号が走り抜ける
    float signal = fract(at.z * 0.055 - time * (1.0 + hash(vec2(id.x, up)) * 1.2) + hash(vec2(id.x, up + 5.0)));
    if (street) c += mix(CYAN, YELLOW, step(0.5, hash(vec2(id.x, up * 3.0)))) * smoothstep(0.86, 1.0, signal) * smoothstep(0.06, 0.0, abs(f.x - 0.5)) * 1.6;
  }
  return mix(haze, c, exp(-t * 0.062));
}

/** 目の横をかすめて飛ぶ、情報の粒 */
vec3 packets(vec2 p) {
  float a = atan(p.y, p.x) / TAU, r = length(p);
  vec3 c = vec3(0.0);
  for (float i = 0.0; i < 2.0; i++) {
    float lane = floor(a * (90.0 + i * 70.0));
    float seed = hash(vec2(lane, i + 4.0));
    float f = abs(fract(a * (90.0 + i * 70.0)) - 0.5);
    float s = fract(log(r + 0.02) * 0.42 - time * (0.75 + seed * 0.7) + seed * 9.0);
    c += (seed > 0.6 ? CYAN : seed > 0.3 ? RED : YELLOW) * step(0.78, hash(vec2(lane, i + 9.0))) * smoothstep(0.32, 0.0, f) * smoothstep(0.9, 1.0, s) * smoothstep(0.12, 0.7, r);
  }
  return c * ease(0.8, 1.5, time) * 0.8;
}

/** 黄色い板の、段のついた斜めの割れ目 */
float seam(float y) {
  float step_ = floor(y * 2.2 + 0.35);
  return y * 0.27 + 0.11 * (mod(step_, 2.0) * 2.0 - 1.0) + 0.02 * step_;
}

void main() {
  ${PLACE}
  vec3 c = vec3(0.0);
  // 標志から外へ、升目が 1 つずつ暗号に置きかわり、抜けて、奥の回廊が見える
  const vec2 CELL = vec2(0.078, 0.056);
  vec2 id = floor(p / CELL), f = fract(p / CELL);
  vec2 middle = (id + 0.5) * CELL;
  float state = (time - 0.42) * 1.55 - length((middle - hub.xy) * vec2(0.8, 1.0)) * 0.62 - hash(id) * 0.26;
  if (state < 0.0) c = torn(p);
  else {
    float open = smoothstep(0.42, 0.62, state);
    float lit = 1.0 - smoothstep(0.0, 0.16, state);
    vec3 behind = open > 0.0 || state > 0.4 ? fortress(p) + packets(p) : vec3(0.0);
    vec2 q = abs(f - 0.5) * 2.0;
    // 抜けるときは、升目が縮んで消える
    float keep = step(max(q.x, q.y), 1.0 - open) * step(open, 0.999);
    if (keep > 0.0) {
      vec3 seen = over(space(middle), emblem(middle));
      float change = floor(time * 11.0 + hash(id + 5.0) * 9.0);
      float code = hash(id + change * 0.37) * 256.0;
      float left = step(f.x, 0.5);
      vec2 g = vec2((fract(f.x * 2.0) - 0.14 * left - 0.06) / 0.8, (f.y - 0.14) / 0.72);
      float letter = glyph(g, left > 0.5 ? code / 16.0 : code, 0.0);
      vec3 ink = mix(YELLOW, RED, step(0.62, hash(id + 2.0)));
      float bright = luma(seen);
      vec3 cell = mix(vec3(0.03, 0.008, 0.016) + seen * 0.18, seen, lit);
      cell += ink * letter * (0.22 + 1.1 * bright + 0.5 * smoothstep(0.1, 0.3, state) * (1.0 - open)) * smoothstep(0.03, 0.14, state);
      cell += ink * smoothstep(0.9, 1.0, max(q.x, q.y)) * 0.16;
      c = cell;
    } else c = behind;
  }

  float solid = 1.0;
  if (arrive > 0.0) {
    // 黄色い板が、奥から突っこんでくる。画面を埋めたら、斜めに割れて、街が開く
    float come = clamp(arrive / 0.44, 0.0, 1.0);
    float size = 0.018 * exp(5.5 * come);
    float lean = p.x - p.y * 0.27;
    vec2 plate = abs(vec2(lean, p.y)) - size * vec2(1.25, 0.72);
    float board = max(plate.x, plate.y);
    float notch = max(abs(lean - size * 0.86) - size * 0.22, abs(p.y - size * 0.72) - size * 0.13);
    board = max(board, -notch);
    float on = smoothstep(pixel, -pixel, board);
    vec3 face = YELLOW * (0.94 + 0.06 * smoothstep(-1.0, 1.0, p.y));
    // 板に刷られた、細い線と目盛り
    vec2 b = vec2(lean, p.y) / size;
    float print = smoothstep(0.004, 0.0, abs(abs(b.y) - 0.6) - 0.004) * step(abs(b.x), 1.1);
    print = max(print, step(0.62, abs(b.y)) * step(abs(b.y), 0.66) * step(0.55, fract(b.x * 16.0)) * step(-0.2, b.x) * step(b.x, 0.7));
    face = mix(face, vec3(0.03), print * 0.9);
    vec3 trim = mix(CYAN, RED, step(0.0, p.x));
    // 板のあとを追ってくる、枠だけの残像
    for (float i = 1.0; i < 5.0; i++) {
      float follow = 0.018 * exp(5.5 * max(0.0, come - i * 0.045));
      vec2 e = abs(vec2(lean, p.y)) - follow * vec2(1.25, 0.72) * (1.0 + 0.16 * i);
      c += mix(YELLOW, i < 3.0 ? RED : CYAN, 0.25 * i) * smoothstep(0.016 * (0.3 + follow), 0.0, abs(max(e.x, e.y))) * (0.75 - 0.14 * i) * step(0.02, come);
    }
    c = mix(c, trim, smoothstep(0.022 * (0.3 + size), 0.0, abs(board)) * (1.0 - on) * step(0.02, come));
    c = mix(c, face, on);
    float split = clamp((arrive - 0.46) / 0.54, 0.0, 1.0);
    if (split > 0.0) {
      float gap = (aspect * 1.12 + 0.6) * (1.0 - pow(1.0 - split, 2.6)) * 1.15;
      float lead = seam(p.y);
      float l = lead - gap - p.x, r = p.x - lead - gap;
      float d = max(l, r);
      solid = smoothstep(-pixel, pixel, d);
      float strip = smoothstep(0.03, 0.026, abs(d - 0.045)) * solid;
      c = mix(c, vec3(0.025), strip);
      // 割れ目の外側に、ずれて刷られた色
      float ghost = smoothstep(-0.026 - pixel, -0.026 + pixel, d) * (1.0 - solid);
      c = mix(c, l > r ? CYAN : RED, ghost);
      solid = max(solid, ghost);
    }
  }
  color = vec4(c, 1.0) * solid;
}`;

/** 進む速さは、入口ではゆっくり、中へ入ると一気に上がる */
const RUSH = 9.5;
const travelled = (time: number) => {
  const s = Math.max(0, time - 0.5);
  return RUSH * (s * s) / (s + 0.7);
};

/**
 * Cyberpunk 2077：標志が侵入され、画面が升目ごとに暗号へ置きかわる。抜けた先は、塔のせり出す情報の回廊。
 * 奥から黄色い板が突っこんできて、斜めに割れると、雨の夜の街に着く。
 */
export const CYBER: Passage = {
  fragment: FRAGMENT,
  inside: 2.1,
  soonest: 3,
  opens: 1.35,
  load(gl) {
    const sheet = document.createElement('canvas');
    sheet.width = GLYPH.width * GLYPHS.length;
    sheet.height = GLYPH.height;
    const pen = sheet.getContext('2d')!;
    pen.fillStyle = '#fff';
    pen.font = `600 ${GLYPH.height * 0.92}px "Chakra Petch", "JetBrains Mono", Consolas, monospace`;
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    [...GLYPHS].forEach((letter, i) => pen.fillText(letter, (i + 0.5) * GLYPH.width, GLYPH.height * 0.54, GLYPH.width));
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return { glyphs: texture };
  },
  uniforms(put, gl, { time }) {
    gl.uniform1f(put('run'), travelled(time));
  },
};
