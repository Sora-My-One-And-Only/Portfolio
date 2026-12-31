import stoneUrl from '../../assets/surfaces/gpt/concrete-board-base.webp';
import { dice } from '../stage/maths';
import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

/** 飛んできた石の壁が、目の前で止まって、画面がふさがる時刻 */
const INSIDE = 1.86;
/** 止まった壁の、横長の石の段：下の端・上の端・左右の合わせ目・開き始める遅れ（ページの入れ替わり lib/control/cover と同じ動き） */
const ROWS = (() => { const tall = Array.from({ length: 9 }, (_, i) => 0.75 + 0.6 * dice(i, 14)), all = tall.reduce((a, b) => a + b, 0); let y = -1.04; return tall.map((h, i) => { const top = y + h / all * 2.08, one = [y, top, (i % 2 ? 1 : -1) * (0.10 + 0.34 * dice(i, 5)), 0.20 * dice(i, 11) + Math.abs(i - 4) * 0.018]; y = top; return `vec4(${one.map(v => v.toFixed(4)).join(', ')})`; }).join(', '); })();
const FRAGMENT = `${HEAD}
uniform sampler2D stone;
const float INSIDE = ${INSIDE.toFixed(2)}, EYE = 2.6, DEEP = 11.0;
const vec2 CELL = vec2(0.20, 0.25);
const vec4 ROWS[9] = vec4[9](${ROWS});
const vec3 HOT = vec3(1.0, 0.10, 0.08);
/** 動き出しは重く、ぴたりと止まる */
float slam(float a, float b, float x) { float k = clamp((x - a) / (b - a), 0.0, 1.0); return k * k * (0.3 + 0.7 * k); }
/** 打ちっぱなしの石。wide は、1 画素が、もとの絵の何割にあたるか */
vec3 concrete(vec2 q, float wide) { float s = dot(textureLod(stone, q, max(0.0, log2(wide * 1024.0))).rgb, vec3(0.3, 0.55, 0.15)); return pow(s, 1.55) * vec3(0.62, 0.65, 0.71); }

/** cell の石：場所（左・下・右・上。升の数で数える）と番号。広間のまわりのほかは、となりとつないで、大きさをまちまちにする */
vec4 blockOf(vec2 cell, out float id) {
  vec2 big = floor(cell * 0.5), a = cell, b = vec2(1.0); float kind = hash(big + 7.3); vec2 far = abs(cell + 0.5);
  if (far.x > 3.0 || far.y > 4.0) { if (kind < 0.34) { a = big * 2.0; b = vec2(2.0); } else if (kind < 0.62) { a.y = big.y * 2.0; b.y = 2.0; } else if (kind < 0.84) { a.x = big.x * 2.0; b.x = 2.0; } }
  id = hash(a * 1.37 + 3.1); return vec4(a, a + b);
}
/** 動き出す時刻。標志のまわりから、外へ広がる */
float lateOf(vec2 m, float id) { return 0.03 + 0.17 * length(m) + 0.10 * fract(id * 17.3); }
/** 石の、いまの高さ（手前が正） */
float heightOf(vec4 box, float id, float t) {
  vec2 c = (box.xy + box.zw) * 0.5, m = c * CELL; float late = lateOf(m, id), z = (floor(id * 7.0) / 7.0 - 0.36) * 0.62 * slam(late, late + 0.30, t); vec2 q = abs(c);
  // 真ん中の石は、奥へ引っこんで、赤い光への、段のある通り道になる
  float ring = q.x < 1.0 && q.y < 2.0 ? 0.0 : q.x < 2.0 && q.y < 3.0 ? 1.0 : q.x < 3.0 && q.y < 4.0 ? 2.0 : 9.0; if (ring > 2.5) return z;
  float from = 0.60 + 0.07 * ring + 0.10 * fract(id * 31.7), goal = ring < 0.5 ? -70.0 : ring < 1.5 ? -5.4 - 2.6 * fract(id * 5.3) : -1.5 - 1.7 * fract(id * 5.3); return mix(z, goal, slam(from, from + 0.42, t));
}
/** 止まった壁の面。q は、画面いっぱいで ±aspect × ±1。押した標志が、白い塗料で塗ってある */
vec3 board(vec2 q, vec4 row, float glow, float px) {
  vec3 c = mix(vec3(0.155, 0.163, 0.178), concrete(q * 0.44 + row.x * 3.7, px * 0.44), 0.62); vec2 s = q / 0.80 * vec2(0.5, -0.5) + 0.5; vec4 m = textureLod(mark, s, 0.0) * step(max(abs(s.x - 0.5), abs(s.y - 0.5)), 0.5); c = mix(c, vec3(0.90, 0.91, 0.92) * (0.55 + 0.9 * c.g), smoothstep(0.16, 0.62, luma(m.rgb)) * 0.92);
  c *= 0.80 + 0.26 * q.y - 0.14 * q.x / aspect; float up = row.y - q.y, low = q.y - row.x; c = mix(c, c + 0.16, smoothstep(0.004 + px, 0.004, up)); c *= mix(0.34, 1.0, smoothstep(0.0, 0.008 + px, low)); c *= mix(0.45, 1.0, smoothstep(0.0, 0.004 + px, abs(q.x - row.z * aspect))); return c + HOT * glow;
}
vec4 rowAt(float y) { vec4 one = ROWS[0]; for (int i = 0; i < 9; i++) if (y >= ROWS[i].x) one = ROWS[i]; return one; }

void main() {
  ${PLACE}
  float t = min(time, INSIDE);
  if (time >= INSIDE) {
    // 着いたあと：石の段が、ひと段ずつ、左右へ引かれて開く。すき間からは、赤い光がもれる
    vec4 row = rowAt(p.y); float k = slam(row.w * 0.9, row.w * 0.9 + 0.66, arrive), seam = row.z * aspect, left = seam - (seam + aspect + 0.05) * k, right = seam + (aspect + 0.05 - seam) * k; bool shut = p.x < left || p.x > right; float gap = shut ? 0.0 : min(p.x - left, right - p.x);
    if (shut) { bool l = p.x < left; vec2 q = vec2(l ? p.x + (seam + aspect + 0.05) * k : p.x - (aspect + 0.05 - seam) * k, p.y); color = vec4(board(q, row, 0.0, pixel), 1.0); return; }
    vec3 light = vec3(1.0, 0.16, 0.12) * exp(-gap / 0.07) * 0.9 * (1.0 - ease(0.7, 1.0, arrive)); color = vec4(light, luma(light) * 2.0); return;
  }
  // 目の場所。真ん中の穴の正面へ寄ってから、中へ飛びこむ
  float ez = EYE - (EYE + DEEP + 2.0) * slam(0.94, 1.50, t); vec2 e = hub.xy * ease(0.74, 1.10, t); vec2 dir = p + vec2(1.3e-5, 1.7e-5);
  float u = max(0.0, (ez - 0.42) / EYE), z = 0.0, id = 0.0; vec2 at = e + dir * u - hub.xy, cell = floor(at / CELL), way = sign(dir), next = ((cell + step(0.0, dir)) * CELL - at) / dir + u, skip = CELL / abs(dir); vec4 box = vec4(0.0); int hit = 0, axis = 0;
  if (ez > -DEEP) for (int i = 0; i < 46; i++) {
    box = blockOf(cell, id); z = heightOf(box, id, t);
    if (i > 0 && ez - u * EYE < z - 1e-4) { hit = 2; break; }
    float end = min(next.x, next.y), top = (ez - z) / EYE; if (z > -DEEP && top <= end && top >= u - 1e-4) { u = top; hit = 1; break; }
    if (ez - end * EYE < -DEEP) break;
    if (next.x < next.y) { cell.x += way.x; u = next.x; next.x += skip.x; axis = 0; } else { cell.y += way.y; u = next.y; next.y += skip.y; axis = 1; }
  }
  float lit = ease(0.62, 0.90, t), far = length(p), cut_ = 0.0; at = e + dir * u; float deep = ez - u * EYE, px = pixel * u;
  // 何もない奥：赤い光。芯だけが白い
  vec3 c = mix(vec3(0.30, 0.004, 0.012), vec3(0.95, 0.13, 0.10), exp(-far * 1.7)) * lit + vec3(1.0, 0.82, 0.74) * exp(-far * far * 16.0) * lit * (1.0 - 0.6 * ease(1.1, 1.4, t));
  if (hit > 0) {
    vec2 q = at - hub.xy; vec4 r = box * CELL.xyxy; vec3 tone; float red = smoothstep(0.35, -7.0, deep) * lit;
    if (hit == 1) {
      // 正面：はじめは、表紙の絵のまま。動いたあとで、石の色になる
      float late = lateOf((r.xy + r.zw) * 0.5, id); cut_ = ease(late - 0.05, late + 0.05, t); tone = concrete(q * 0.62 + id * 5.0, px * 0.62) * (0.66 + 0.42 * fract(id * 9.1)) * (0.92 + 0.16 * p.y); tone = mix(over(space(at), emblem(at)), tone, ease(late + 0.10, late + 0.42, t));
      vec2 a = q - r.xy, b = r.zw - q; float edge = min(min(a.x, a.y), min(b.x, b.y)); vec2 hole = min(a, b) - 0.034; tone *= 1.0 - 0.75 * smoothstep(0.0062 + px, 0.0062, length(hole)) * ease(late + 0.2, late + 0.42, t);
      // 上と左の石のほうが手前なら、その影が落ちる
      float n1, n2; vec4 up = blockOf(vec2(cell.x, box.w), n1), side = blockOf(vec2(box.x - 1.0, cell.y), n2); float h1 = heightOf(up, n1, t) - z, h2 = heightOf(side, n2, t) - z; tone *= 1.0 - 0.62 * max(smoothstep(min(h1, 0.5) * 0.52, 0.0, b.y) * step(0.01, h1), smoothstep(min(h2, 0.5) * 0.40, 0.0, a.x) * step(0.01, h2));
      tone += 0.10 * cut_ * smoothstep(0.004 + px, 0.003, b.y); tone *= 1.0 - 0.72 * cut_ * smoothstep(0.0035 + px, 0.001, edge); c = tone + HOT * 0.55 * cut_ * exp(-edge / 0.006) * (1.0 - ease(late + 0.12, late + 0.34, t)) + HOT * 0.10 * smoothstep(-1.0, -5.0, z) * lit;
    } else {
      vec2 g = axis == 0 ? vec2(q.y, deep) : vec2(q.x, deep); float face = axis == 0 ? (way.x > 0.0 ? 0.80 : 0.36) : (way.y > 0.0 ? 0.24 : 1.0); tone = concrete(g.yx * vec2(0.40, 0.62) + id * 3.0, px * 0.9) * face * mix(1.0, 0.35, smoothstep(0.1, -2.5, deep));
      c = tone + vec3(1.0, 0.055, 0.045) * (0.22 + 1.5 * tone) * red * 1.25 + vec3(1.0, 0.34, 0.26) * pow(red, 4.0) * 0.30;
    }
  }
  // 奥から飛んできて、目の前でぴたりと止まる、石の壁
  float go = slam(1.24, 1.77, t), s = 1.0 + 10.0 * (1.0 - go); vec2 q = p * s; q.y += 0.012 * sin((t - 1.77) * 90.0) * exp(-(t - 1.77) * 26.0) * step(1.77, t); float shown = step(1.24, t) * step(-0.4 + ez, -DEEP);
  if (shown > 0.5 && abs(q.y) < 1.04 && abs(q.x) < aspect + 0.05) { vec4 row = rowAt(q.y); c = board(q, row, 0.0, pixel * s) * mix(0.30, 1.0, go * go) + HOT * 0.30 * (1.0 - go) * (0.3 + 0.7 * exp(-min(1.04 - abs(q.y), aspect + 0.05 - abs(q.x)) * 3.0)); }
  color = vec4(c, 1.0);
}`;

/** 石の絵。届くまでは、ただの灰色 */
function load(gl: WebGL2RenderingContext) {
  const stone = gl.createTexture()!, image = new Image(); gl.bindTexture(gl.TEXTURE_2D, stone); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([150, 150, 150, 255]));
  image.onload = () => { if (gl.isContextLost()) return; gl.bindTexture(gl.TEXTURE_2D, stone); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }; image.src = stoneUrl;
  return { stone };
}

/**
 * CONTROL：標志と宇宙の絵に、細い切れ目が入って、赤い光がもれ、画面ぜんたいが、大小の石になって、出たり引っこんだりする。
 * 真ん中の石が奥へ引っこむと、赤い光への通り道ができる。飛びこんで抜けた先で、石の壁が飛んできて、目の前で止まる。
 * 壁には、押した標志が、白い塗料で塗ってあり、それが、ひと段ずつ、左右へ開くと、ページが見える
 */
export const CONTROL: Passage = { fragment: FRAGMENT, inside: INSIDE, soonest: 2.05, opens: 0.95, load };
