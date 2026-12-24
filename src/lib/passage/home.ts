import { picture } from '../finale/gl';
import { MARK } from '../mark-shape';
import { paintMark, sheetOf } from '../rabbit-fx/paint';
import { STRAIGHT } from '../rabbit-gaze';
import { smooth, HEAD, PLACE } from './shared';
import type { Passage } from './types';

/** 切り紙と切り紙の間 */
const GAP = 0.55;
/** 穴へ向かって進み始める時刻と、速さの伸び方 */
const STARTS = 0.85;
const walk = (time: number) => {
  const s = Math.max(0, time - STARTS);
  return (1.75 * s * s) / (s + 0.8);
};
/** 飛んでいるうさぎが、ページの標志に重なる所（arrive） */
const TOUCHES = 0.82;
/** うさぎの形を写しておく画布の大きさ */
const TOY = 1024;
/** 入口の標志の色 */
const WHITE = [0.957, 0.969, 0.984];
/** 着き始めたときに、まだ前に残しておく紙の枚数 */
const LEFT = 6;

const FRAGMENT = `${HEAD}
uniform float cam, last;
uniform vec3 paper, accent;
/** うさぎ：目からの遠さ・傾き・横と縦のずれ */
uniform vec4 hare;
/** うさぎの形（lib/mark-shape.ts。枠はなし） */
uniform sampler2D toy;
/** 降りる所：ページの標志の六角形の真ん中・大きさ・そこへ寄った割合 */
uniform vec4 seat;
/** ページの標志の色と、染みた割合 */
uniform vec4 ink;
/** 六角形の枠を引いた割合と、うさぎの濃さ */
uniform vec2 drawn;

const float GAP = ${GAP.toFixed(2)};
/** 標志の画布の中での、六角形の真ん中と大きさ（lib/ident の 120 の升目に合わせる） */
vec2 heart() { return hub.xy + vec2(0.0, 0.2604) * hub.z; }
float ring() { return 0.552 * hub.z; }
const vec2 SQUARE = vec2(0.977, 1.0);

float hex(vec2 q, float r) { q = abs(q); return max(q.x, dot(q, vec2(0.5, 0.8660254))) - r * 0.8660254; }

/** 紙のトンネルの曲がり */
vec2 bend(float z) { float far = max(0.0, z - 1.0); return vec2(sin(far * 0.9), 1.0 - cos(far * 0.7)) * 0.16 * smoothstep(0.0, 3.0, far); }

/** k 枚目の紙に開いた穴。正なら紙の上。形は、六角形・ぎざぎざに裁った六角形・ボタンの丸。y は、裁ち方を除いた形（縫い目は、こちらに沿わせる） */
vec2 opening(vec2 q, float k) {
  q = turn(k * 0.19 + 0.03 * sin(time * 0.6 + k)) * q;
  float r = 0.43 + 0.035 * sin(k * 1.7);
  float kind = mod(k, 3.0);
  float a = atan(q.y, q.x) / TAU;
  float s = kind < 1.5 ? hex(q, r) : length(q) - r * 0.92;
  return vec2(s + (kind < 0.5 ? 0.0 : kind < 1.5 ? 0.014 * abs(fract(a * 54.0) * 2.0 - 1.0) : 0.017 * abs(sin(a * TAU * 9.0))), s);
}

/** 夜の配色では、着く先の紙が暗いので、奥へ行くほど暗くする */
float night() { return 1.0 - smoothstep(0.2, 0.6, luma(paper)); }

/** 紙の色：表紙の宇宙の藍から、差し色を通って、ページの紙の色へ */
vec3 dye(float k) {
  vec3 c = k < 1.5 ? vec3(0.17, 0.13, 0.42) : k < 2.5 ? vec3(0.33, 0.22, 0.62) : k < 3.5 ? mix(accent, vec3(0.3, 0.42, 0.86), 0.45) : k < 4.5 ? vec3(0.36, 0.66, 0.82) : k < 5.5 ? vec3(0.7, 0.62, 0.88) : mix(accent, vec3(0.72, 0.84, 0.93), 0.72 + 0.2 * sin(k * 2.1));
  c *= mix(1.0, mix(0.85, 0.34, smoothstep(2.0, 6.0, k)), night());
  return mix(c, paper, smoothstep(3.5, 9.0, k) * 0.86);
}

/** 紙の地：細かい繊維と、ゆるいむら */
float fibre(vec2 q) { return (noise(q * vec2(150.0, 46.0)) - 0.5) * 0.055 + (fbm(q * 5.0) - 0.5) * 0.1; }

/** 紙に型押しした、うさぎのボタンの目。正なら、へこんだ線の上 */
float buttons(vec2 q, float k) {
  q = turn(0.5 + k) * q / 0.36;
  q.x += 0.5 * mod(floor(q.y), 2.0);
  vec2 f = (fract(q) - 0.5) * 2.0;
  f = turn(hash(floor(q) + k) * 1.4) * f;
  float ringed = abs(length(f) - 0.42) - 0.045;
  vec2 x = abs(abs(f.x) - abs(f.y)) * vec2(0.7071);
  float cross_ = max(x.x - 0.04, max(abs(f.x), abs(f.y)) - 0.2);
  return -min(ringed, cross_);
}

vec3 sheet(vec2 q, float k, float s, float hem, float shadow, float far) {
  vec3 c = dye(k);
  c *= 1.0 + fibre(q + k * 3.1);
  vec2 g = abs(fract(q * 9.0) - 0.5);
  float line = smoothstep(0.485, 0.497, max(g.x, g.y));
  c = mix(c, mix(vec3(1.0), accent, 0.3 + 0.4 * luma(paper)), line * 0.1);
  float soft = 0.012 + pixel * far * 5.0;
  float dent = smoothstep(-soft, soft, buttons(q, k)), lift = smoothstep(-soft, soft, buttons(q + vec2(-0.004, 0.005), k));
  float room = smoothstep(0.05, 0.12, s) * smoothstep(0.25, 0.7, far);
  c *= 1.0 - 0.13 * dent * room;
  c += vec3(0.22) * max(0.0, lift - dent) * room;
  // 縁に沿った縫い目
  float a = atan(q.y, q.x) / TAU;
  float dash = smoothstep(0.24, 0.3, abs(fract(a * 46.0 + k * 0.4) - 0.5));
  float thread = smoothstep(0.0062, 0.0036, abs(hem - 0.036));
  c *= 1.0 - 0.28 * smoothstep(0.012, 0.0, abs(hem - 0.031)) * dash;
  c = mix(c, vec3(1.0, 0.985, 0.95), thread * dash * 0.85);
  // 手前の紙が落とす影と、奥の明るい紙からの照り返し
  c *= mix(vec3(1.0), vec3(0.42, 0.4, 0.6), shadow);
  c += mix(accent, vec3(1.0, 0.97, 0.92), 0.75) * exp(-max(0.0, s) * 13.0) * mix(0.2, 0.09, night());
  // 裁ち口
  c = mix(c, mix(c, vec3(1.0), 0.72), smoothstep(0.0075, 0.002, abs(s - 0.003)));
  return mix(c, paper, 1.0 - exp(-far * 0.075));
}

/** 押した標志が刷られた、いちばん手前の紙。六角形の中が、放射状に切れて、6 枚の三角が手前へめくれる */
vec4 front(vec2 q, float z) {
  float r = ring(), apothem = r * 0.8660254;
  vec2 h = q * SQUARE;
  float s = hex(h, r);
  float sector = floor(atan(h.y, h.x) / (TAU / 6.0) + 0.5);
  vec2 n = vec2(cos(sector * TAU / 6.0), sin(sector * TAU / 6.0));
  float along = dot(h, n), side = dot(h, vec2(-n.y, n.x));
  float order = mod(sector + 6.0, 6.0);
  float fold = 2.75 * ease(0.0, 1.0, (time - 0.3 - order * 0.045) / 0.72);
  float c = cos(fold), up = sin(fold);
  float soft = pixel * z * 1.3;

  // めくれた三角。蝶つがいからの長さを、奥行きも含めて解く
  float slant = c - along * up / z;
  float reach = (apothem - along) / (abs(slant) < 1e-4 ? 1e-4 : slant);
  float tall = reach * up;
  float across = side * (1.0 - tall / z);
  float edge = (1.0 - reach / apothem) * r * 0.5 - abs(across);
  float flap = reach > 0.0 && tall < z * 0.92 ? smoothstep(0.0, soft * 1.6, edge) : 0.0;
  // めくれる前は、切れ目のすき間から奥が見えないようにする
  if (fold <= 0.0) flap = 1.0 - smoothstep(-soft, soft, s);

  vec3 flat_ = space(q + heart());
  vec4 print = emblem(q + heart()) * smoothstep(-0.052, -0.045, s / apothem);
  vec3 sheetColor = over(flat_, print);
  // めくれた紙が、まわりへ落とす影
  float lifted = smoothstep(0.1, 1.6, fold);
  sheetColor *= 1.0 - 0.42 * lifted * exp(-max(0.0, s) * 9.0);
  vec4 result = vec4(sheetColor, 1.0) * smoothstep(-soft, soft, s);

  if (flap > 0.0) {
    vec2 origin = n * (apothem - reach) + vec2(-n.y, n.x) * across;
    vec3 inner;
    if (slant > 0.0) inner = space(origin / SQUARE + heart()) * mix(0.55, 1.0, c * 0.5 + 0.5);
    else {
      inner = mix(vec3(0.72, 0.72, 0.93), accent, 0.2) * (1.0 + fibre(origin * 1.6)) * (0.62 + 0.3 * abs(c) + 0.12 * (1.0 - reach / apothem));
    }
    // 切り口が、下からの光で明るい
    inner += mix(accent, vec3(1.0), 0.6) * smoothstep(0.014, 0.0, edge) * 0.55;
    result = vec4(inner, 1.0) * flap + result * (1.0 - flap);
  }
  // 切れ目が、真ん中から外へ走る。下の明るい紙が漏れる
  float cut = ease(0.0, 0.34, time);
  float slit = abs(abs(side) - max(0.0, along) * 0.57735) * 0.8660254;
  float run = smoothstep(cut * r + 0.004, cut * r - 0.03, length(h));
  float shine = smoothstep(0.0055, 0.0, slit) + 0.3 * exp(-slit * 55.0);
  if (s < 0.0) result.rgb += mix(accent, vec3(1.0, 0.97, 0.9), 0.75) * shine * run * (1.0 - ease(0.4, 0.65, time)) * result.a;
  return result;
}

/** うさぎまでの遠さ。降りるときは、ページの標志と同じ大きさに見える遠さへ寄る */
float reach() { return mix(hare.x, ring() / max(seat.z, 0.01), seat.w); }

/** 形の升目は 120、六角形の真ん中から頂点までは 53。細かさを自分で決めて読む（任せると、シェーダーの組み立てに何秒もかかる） */
float plush(vec2 q, float detail) {
  vec2 at = clamp(q / (ring() * 2.26415) * vec2(1.0, -1.0) + 0.5, 0.0, 1.0);
  return textureLod(toy, at, detail).a;
}

/**
 * 飛んでいるうさぎ。着くと、そのままページの標志になる：まっすぐ向き直り、標志の場所へ寄り、
 * 影が縮んで紙に触れ、標志の色が染みて、まわりに六角形の枠が引かれる。
 */
vec4 rabbit(vec2 p, vec2 middle) {
  float far = reach();
  vec2 free = middle + (bend(cam + hare.x) - bend(1.0 + cam) + hare.zw) / hare.x;
  vec2 q = turn(hare.y) * ((p - mix(free, seat.xy, seat.w)) * far);
  float edge = hex(q * SQUARE, ring());
  float s = edge / (ring() * 0.8660254);
  if (s > 0.5) return vec4(0.0);
  // 飛び出すまでは、押した標志をそのまま写す
  vec4 printed = s > -0.05 ? vec4(0.0) : emblem(q + heart()) * smoothstep(-0.05, -0.058, s);
  // 色は、足もとから上へ染み上がる（真ん中から広げると、顔に穴があいたように見える）
  float soaked = smoothstep(0.0, 0.16, ink.a * 1.45 - 0.12 - (q.y / ring() + 0.66) / 1.3 - 0.18 * (fbm(q / ring() * 4.0) - 0.5));
  vec3 dyed = mix(vec3(0.957, 0.969, 0.984), ink.rgb, soaked);
  float detail = log2(max(1.0, ${TOY.toFixed(1)} * pixel * far / (ring() * 2.26415)));
  vec4 body = mix(printed, vec4(dyed, 1.0) * plush(q, detail), ease(0.3, 0.9, time));
  float line = 1.0 - smoothstep(-0.7, 0.7, (abs(edge) - ring() * 0.0302) / (pixel * far));
  line *= smoothstep(0.0, 0.03, drawn.x * 1.04 - abs(atan(q.x, -q.y)) / 3.14159265);
  body = max(body, vec4(ink.rgb, 1.0) * line);
  // 明るい紙の上でも白いうさぎが見分けられるよう、まわりに藍の影を添える
  float halo = 0.0;
  for (float i = 0.0; i < 10.0; i++) {
    vec2 o = q + (vec2(cos(i * 2.4), sin(i * 2.4)) * (0.05 + 0.022 * i) + vec2(-0.02, 0.05)) * ring() * (1.0 - 0.75 * seat.w);
    halo += plush(o, detail + 1.0);
  }
  halo *= 0.1 * smoothstep(1.0, 0.86, hare.x) * 0.55 + 0.1 * smoothstep(1.1, 1.7, hare.x) * 0.8;
  halo *= 1.0 - smoothstep(0.75, 1.0, seat.w);
  return (body + vec4(vec3(0.1, 0.07, 0.26) * halo, halo) * (1.0 - body.a)) * drawn.y;
}

void main() {
  ${PLACE}
  // トンネルの突き当たりは、ページの標志の所にある
  vec2 middle = mix(mix(heart(), vec2(0.0), smoothstep(0.0, 1.1, cam)), seat.xy, seat.z > 0.0 ? ease(0.0, 0.7, arrive) : 0.0);
  vec2 d = p - middle;
  vec2 here = bend(1.0 + cam);
  vec4 sum = vec4(0.0);
  float far = reach();
  vec4 toyed = rabbit(p, middle);
  bool hopped = false;

  float z = 1.0 - cam;
  if (far <= z + 0.001) { sum = toyed; hopped = true; }
  if (z > 0.03) sum += front(d * z, z) * (1.0 - sum.a);

  float first = max(1.0, ceil((cam - 0.96) / GAP));
  for (int i = 0; i < 13; i++) {
    float k = first + float(i);
    if (k > last || sum.a > 0.996) break;
    z = 1.0 + k * GAP - cam;
    if (!hopped && far < z) { sum += toyed * (1.0 - sum.a); hopped = true; }
    vec2 at = d * z + here;
    vec2 q = at - bend(1.0 + k * GAP);
    vec2 cut = opening(q, k);
    float s = cut.x;
    // 目のすぐ前を過ぎる紙は、ぼける
    float soft = pixel * z * 1.2 + 0.05 * smoothstep(0.5, 0.05, z);
    float solid = smoothstep(-soft, soft, s);
    if (solid <= 0.0) continue;
    float near = k < 1.5 ? hex((at + vec2(-0.05, 0.07)) * SQUARE, ring()) : opening(at + vec2(-0.05, 0.07) - bend(1.0 + (k - 1.0) * GAP), k - 1.0).x;
    // 手前の紙が目のうしろへ去ったら、影も消える
    float shadow = smoothstep(-0.13, 0.14, near) * smoothstep(0.0, 0.45, z - GAP) * 0.85;
    sum += vec4(sheet(q, k, s, cut.y, shadow, z), 1.0) * solid * (1.0 - sum.a);
  }
  if (!hopped) sum += toyed * (1.0 - sum.a);
  // 突き当たりは、ページの紙と同じ色。着くと、そのままページになる
  vec3 end = paper * (1.0 + 0.02 * exp(-dot(d, d) * 3.0));
  sum += vec4(end, 1.0) * (1.0 - ease(0.0, 0.45, arrive)) * (1.0 - sum.a);
  color = sum;
}`;

/** 差し色や紙の色を、いまの配色から読む。配色の変数は、#rrggbb でも rgb() でも返ってくる */
function themed(name: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const parts = value.startsWith('#') ? value.slice(1).match(/../g)?.map(pair => parseInt(pair, 16)) : value.match(/[\d.]+/g)?.map(Number);
  return (parts && parts.length >= 3 ? parts : [237, 242, 247]).slice(0, 3).map(part => part / 255);
}

/**
 * 原版：標志の六角形が切り開かれ、中のうさぎが、紙の穴へ飛びこむ。
 * あとを追って、切り紙の重なったトンネルを進むと、紙の色がだんだん明るくなり、画集のような、いつものサイトの表紙に着く。
 * 飛んでいたうさぎは、途中で消えずに、表紙の標志の所へ降りて、そのまま標志になる。戻るときは、標志から飛び立って、入口の標志に降りる。
 */
export const HOME: Passage = {
  fragment: FRAGMENT,
  inside: 2.15,
  soonest: 2.8,
  opens: 1.7,
  touches: TOUCHES,
  load(gl) {
    const pen = sheetOf(TOY, TOY);
    pen.scale(TOY / MARK, TOY / MARK);
    paintMark(pen, '#fff', [STRAIGHT, STRAIGHT], false, false);
    return { toy: picture(gl, pen.canvas, true) };
  },
  uniforms(put, gl, { time, arrive, since, leaving, seat }) {
    const start = since ?? time;
    const last = Math.floor((walk(start) - 1) / GAP) + LEFT;
    const cam = since === null ? walk(time) : walk(since) + (1.1 + last * GAP - walk(since)) * (0.55 * arrive + 0.45 * arrive ** 2.4);
    gl.uniform1f(put('cam'), cam);
    gl.uniform1f(put('last'), since === null ? 1e4 : last);
    // 着く先は、いつものサイトの表紙。その地の色へ出る
    gl.uniform3fv(put('paper'), themed('--cover-bg'));
    gl.uniform3fv(put('accent'), themed('--c-accent'));
    // しゃがんで、跳ねて、穴へ落ちる。そのあとは、少し先を、ゆっくり回りながら落ち続ける
    const hop = Math.sin(Math.PI * smooth(0.16, 1.24, time));
    const dive = smooth(0.84, 1.8, time);
    const far = 1 - 0.2 * hop + 1.25 * dive + 0.7 * smooth(1.6, 4, time);
    // 着くまでに、いちばん近い向きで、まっすぐに直る
    const spin = 5.4 * smooth(0.75, 3.4, time) + 0.25 * Math.max(0, time - 3.4);
    const upright = Math.round(spin / (Math.PI * 2)) * Math.PI * 2;
    const near = since === null || !seat ? 0 : Math.min(1, arrive / TOUCHES);
    const settle = smooth(0, 0.86, near);
    // 紙に触れる手前で、少しだけ目に近づいてから、押しつけるように降りる
    const press = 1 - 0.07 * Math.sin(Math.PI * smooth(0.6, 1, near));
    gl.uniform4f(put('seat'), seat?.x ?? 0, seat?.y ?? 0, (seat?.ring ?? 0) / press, settle);
    gl.uniform4f(put('ink'), ...(seat?.gate === false ? themed('--cover-ink') : WHITE) as [number, number, number], smooth(0.34, 0.9, near));
    // 触れたあと、ページの標志が出そろってから、描いたほうを消す。標志が見えていないページへは、トンネルの中で消える
    const fade = !seat ? 1 - smooth(0.05, 0.4, arrive) : leaving ? 1 : 1 - smooth(TOUCHES + 0.1, 1, arrive);
    gl.uniform2f(put('drawn'), smooth(0.66, 0.98, near), fade);
    gl.uniform4f(put('hare'), far, spin + (upright - spin) * settle, 0.05 * Math.sin(time * 2.1) * dive, 0.17 * hop - 0.03 * smooth(0, 0.14, time) * (1 - smooth(0.14, 0.32, time)));
  },
};
