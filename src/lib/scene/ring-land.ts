import den from '../../assets/textures/ring/den.webp';
import floorDeep from '../../assets/textures/ring/floor-deep.webp';
import floor from '../../assets/textures/ring/floor.webp';
import gateDeep from '../../assets/textures/ring/gate-deep.webp';
import gate from '../../assets/textures/ring/gate.webp';
import lights from '../../assets/textures/ring/lights.webp';
import restDeep from '../../assets/textures/ring/rest-deep.webp';
import rest from '../../assets/textures/ring/rest.webp';
import treeDeep from '../../assets/textures/ring/tree-deep.webp';
import tree from '../../assets/textures/ring/tree.webp';
import vistaDeep from '../../assets/textures/ring/vista-deep.webp';
import vistaTallDeep from '../../assets/textures/ring/vista-tall-deep.webp';
import vistaTall from '../../assets/textures/ring/vista-tall.webp';
import vista from '../../assets/textures/ring/vista.webp';
import { plates, type Framing } from './plates';
import { ringPainter, ringPins } from './ring-eggs';
import { TALL } from './ring-ground';
import { RING_GAP } from './ring-mist';
import { WALL_BEND, WALL_LIGHT, WALL_LIVE, WALL_NEEDS, wallUniforms } from './ring-wall';
import type { SceneSpec } from './runner';

/**
 * ELDEN RING の世界の背景。どこにいても、金色の大樹の光が届く。
 * 表紙は大樹を望む崖、プロフィールは崩れた聖堂の祝福、作品は上に地図の紙が重なり、記事は霧でふさがれた広間の入口、
 * 連絡先は石畳に書かれた金のサイン、お礼は大樹の足もと。場面から場面へは、金色の霧が通りすぎて替わる。
 * 絵の作り方は scripts/scenes/ring_land.py と ring_paint.py、まとめ方は scripts/make-ring-art.py。隠してある物は ring-eggs.ts
 */

/** 連絡先のサインに手をかざしている間は 1。石畳のサインが強く光る */
export const summon = { near: 0 };
let called = 0;
let framings: readonly Framing[] = [];

const NEEDS = `
uniform float called;
const vec3 GOLD = vec3(1.0, 0.64, 0.22);
/** 光る所（side が 0）と、風で揺れる所（side が 1）。横に 2 枚、場面の順に縦へ並んでいる */
float lit(int i, vec2 q, float side) {
  float row = ${TALL ? 'i == 0 ? 5.0 : ' : ''}float(i);
  return texture(lights, vec2((clamp(q.x, 0.002, 0.998) + side) * 0.5, 1.0 - (row + 1.0 - clamp(q.y, 0.004, 0.996)) / 6.0)).r;
}
/** 祝福：地面から立ちのぼる、細い金の光の束 */
vec3 grace(vec2 d) {
  if (abs(d.x) > 1.4 || d.y < -0.7 || d.y > 1.7) return vec3(0.0);
  float up = max(d.y, 0.0), ray = 0.0;
  for (float k = 0.0; k < 6.0; k++) {
    vec3 h = hash3(k + 3.0);
    float tall = 0.60 + 0.70 * h.z + 0.10 * sin(clock * (0.9 + h.y) + k * 2.0);
    float x = (h.x - 0.5) * 1.1 * pow(up, 1.7) + 0.06 * up * sin(up * (5.0 + 4.0 * h.y) - clock * (1.3 + h.z) + k);
    float w = 0.010 + 0.028 * max(0.0, 1.0 - up / tall);
    ray += exp(-(d.x - x) * (d.x - x) / (w * w)) * smoothstep(tall, tall * 0.2, up) * smoothstep(-0.03, 0.04, d.y);
  }
  float fade = smoothstep(1.4, 0.5, abs(d.x)) * smoothstep(-0.7, -0.1, d.y) * smoothstep(1.7, 1.0, d.y);
  return (vec3(1.0, 0.80, 0.42) * ray * 0.75 + GOLD * (0.50 * exp(-length(d - vec2(0.0, 0.16)) * 4.0) + 0.25 * exp(-length(d * vec2(0.6, 3.0)) * 2.4))) * fade;
}
/** 大樹から散る葉。奥の層ほど小さく、ゆっくり落ちる。葉は、ひるがえるたびに細くなって光る */
vec3 falling(vec2 p) {
  vec3 c = vec3(0.0);
  for (float k = 0.0; k < 3.0; k++) {
    vec2 g = p * (2.1 + k * 1.3) + vec2(0.17, 0.12) * (1.0 + 0.3 * k) * clock + vec2(k * 17.3, 0.12 * sin(clock * 0.4 + p.x * 2.0));
    vec2 id = floor(g);
    vec3 h = hash3(mod(id.x * 7.3 + id.y * 131.7 + k * 57.0, 977.0));
    if (h.x < 0.66) continue;
    float flip = cos(clock * (0.7 + h.y) + h.z * 40.0);
    vec2 d = turn(clock * (0.3 + 0.5 * h.z) + h.y * 30.0) * (fract(g) - 0.5 - (h.yz - 0.5) * 0.62);
    float leaf = smoothstep(1.0, 0.55, length(d / vec2(0.058, 0.010 + 0.022 * abs(flip))));
    c += mix(vec3(0.55, 0.27, 0.05), vec3(1.0, 0.80, 0.38), 0.5 + 0.5 * flip) * leaf * (0.95 - 0.2 * k);
  }
  return c;
}
${RING_GAP}
${WALL_NEEDS}`;

const LIVE = `
  float g = lit(i, q, 0.0);
  // 大樹も、サインも、息をするように、ゆっくり明るくなる
  if (i != 2) c += c * g * (0.03 + 0.09 * (0.5 + 0.5 * sin(clock * 0.9 + q.x * 5.0 - q.y * 3.0)));
  if (i == 0) c += grace((q - ${TALL ? 'vec2(0.450, 0.170)' : 'vec2(0.543, 0.030)'}) * vec2(WIDE, 1.0) / ${TALL ? '0.09' : '0.17'});
  if (i == 1) c += grace((q - vec2(0.5, 0.115)) * vec2(WIDE, 1.0) / 0.19);
  ${WALL_LIVE}
  if (i == 2 && g > 0.01) {
    // 入口をふさぐ、金色の霧。下から上へ、絶えず流れる
    vec2 m = vec2(q.x * WIDE, q.y);
    vec2 bow = vec2(noise(m * 3.0 + vec2(clock * 0.06, 4.0)), noise(m * 3.0 + vec2(8.0, -clock * 0.05))) - 0.5;
    float drift = fbm(vec2(m.x * 3.4 + bow.x * 1.8, m.y * 5.2 - clock * 0.10 + bow.y * 1.8));
    float fine = fbm(vec2(m.x * 8.0 + drift * 2.4, m.y * 4.0 - clock * 0.22));
    c = mix(c, mix(vec3(0.23, 0.130, 0.036), vec3(0.96, 0.68, 0.28), smoothstep(0.28, 0.76, drift * 0.68 + fine * 0.32)), g * 0.92);
  }
  // サインは、石畳の前まで来てから灯る。前の章の文章が、まだ上に残っている間は、暗いまま
  if (i == 3) c *= mix(0.26, 1.0, part(3.95, 4.42));
  // 縦長の画面では、光が画面いっぱいに寄って白く飛ぶので、弱める
  if (i == 3) c = mix(c, pow(max(c, 0.0), vec3(1.05, 1.25, 1.8)) * mix(0.66, 0.94, g), smoothstep(1.25, 0.85, aspect));
  if (i == 3) c += c * g * called * 0.3 + c * called * 0.5 * exp(-dot((q - vec2(0.5, 0.45)) * vec2(WIDE, 1.5), (q - vec2(0.5, 0.45)) * vec2(WIDE, 1.5)) * 11.0);`;

const BEND = `
  ${WALL_BEND}
  // 草と木だけが、風で揺れる
  q += lit(i, q, 1.0) * vec2(sin(clock * 1.2 + q.x * 38.0 + q.y * 17.0), 0.35 * cos(clock * 1.0 + q.x * 27.0)) * 0.0011;
  // 大樹の葉は、もっとゆっくり
  if (i == 0 || i == 4) q += lit(i, q, 0.0) * smoothstep(0.42, 0.62, q.y) * vec2(sin(clock * 0.6 + q.y * 26.0 + q.x * 11.0), cos(clock * 0.5 + q.x * 24.0)) * 0.0010;
  // 湖の水面
  if (i == 4) q.x += smoothstep(0.165, 0.10, q.y) * 0.0026 * sin(q.y * 420.0 + clock * 0.9 + 3.0 * noise(vec2(q.x * 9.0, q.y * 30.0 + clock * 0.2)));`;

/** 金色の霧の切れ目が、絵の上を通りすぎて、次の場面に替わる */
const CUT = `
  float gap = gapAt(uv, t);
  c = mix(a.rgb, b.rgb, smoothstep(-0.09, 0.09, gap));
  c += GOLD * 0.20 * exp(-gap * gap * 80.0) * smoothstep(0.0, 0.2, t) * smoothstep(1.0, 0.8, t);`;

const OVER = `
  // 文字を置く所だけ、暗く沈める
  float x = p.x / aspect, tall = smoothstep(1.25, 0.85, aspect);
  float about = part(0.55, 1.0) * (1.0 - part(2.5, 2.8)), foes = part(2.5, 2.9) * (1.0 - part(3.5, 4.0)), call = part(3.6, 4.1) * (1.0 - part(4.55, 4.95)), last = part(4.6, 5.0);
  c *= 1.0 - about * max(0.66 * smoothstep(0.24, 0.46, abs(x)), 0.62 * tall);
  // まぼろしの壁の奥が見えている間は、そこだけ明るい
  float inside = foes > 0.0 ? ${WALL_LIGHT} : 0.0;
  c *= 1.0 - foes * max(0.60 * smoothstep(0.10, -0.22, p.y) * (1.0 - 0.5 * inside), mix(0.58 * smoothstep(-0.20, -0.46, x) * (1.0 - 0.85 * inside), 0.66, tall));
  c *= 1.0 - call * (0.56 * smoothstep(0.12, 0.62, p.y) + 0.50 * smoothstep(-0.28, -0.62, p.y));
  c *= 1.0 - last * 0.62 * smoothstep(-0.20, -0.56, p.y);
  float many = max(1.0 - part(0.2, 0.9), last);
  if (many > 0.0) c += falling(p) * many * 0.85;`;

export const RING_LAND: SceneSpec = plates({
  plates: [
    { art: TALL ? vistaTall : vista, depth: TALL ? vistaTallDeep : vistaDeep },
    { art: rest, depth: restDeep, relief: 0.8 },
    { art: gate, depth: gateDeep, focus: 0.615, relief: 0.45 },
    { art: floor, depth: floorDeep, relief: 0.35 },
    { art: tree, depth: treeDeep, relief: 0.8 },
  ],
  // 作品の章は、上に地図の紙が重なるので、その裏で、聖堂から霧の入口へ替えておく
  stops: [{ plate: 0 }, { plate: 1 }, { plate: 1, zoom: 1.08 }, { plate: 2 }, { plate: 3 }, { plate: 4 }],
  turn: [0.42, 1.12],
  live: LIVE,
  bend: BEND,
  cut: CUT,
  over: OVER,
  needs: NEEDS,
  extras: { lights, den },
  aside: [0.030, 0.027, 0.018, 0.55],
  finish: { glow: 0.20, corner: 0.22 },
  uniforms(put, gl) {
    called += (summon.near - called) * 0.07;
    gl.uniform1f(put('called'), called);
    wallUniforms(put, gl, framings.find(({ plate }) => plate === 2));
  },
  paint(gl, views) {
    framings = views;
    return ringPainter(gl, views);
  },
  pins: ringPins,
});
