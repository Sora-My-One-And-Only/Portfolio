import SHEET from '../../assets/textures/kratos/planks.json';
import type { Uniforms } from '../finale/gl';

/** 壁に並べる板の数 */
const POSTS = 24;
/** 板を裏で留めている横木の間（u）。板 1 枚は、横木 3 本ぶんの長さ */
const RAIL = SHEET.long / 3;

/** 種から、いつも同じ順に出る、0〜1 の数 */
function dice(seed: number) {
  return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** 真ん中の板の、左の端（u）。幅の広い板を 1 枚置いて、章の境目の丸い紋や、お礼の章の父と子に、継ぎ目がかからないようにする */
const HEART = -5.5;
/** 板の並び：左の端（u。壁の真ん中が 0）・幅・幅の組・継ぎ目のずれ（u）。幅も、継ぎ目の高さも、となりとは違うものにする */
const laid = (() => {
  const roll = dice(29), all = new Float32Array(POSTS * 4), mid = POSTS / 2;
  let [x, kind, rail] = [0, 0, 0];
  for (let i = 0; i < POSTS; i++) {
    // 真ん中の 1 枚だけは、いちばん広い組と決めておく
    kind = i === mid ? 2 : i === mid - 1 ? 0 : (kind + 1 + Math.floor(roll() * 2)) % SHEET.widths.length;
    rail = (rail + 1 + Math.floor(roll() * 2)) % 3;
    const wide = SHEET.widths[kind] * (0.88 + 0.24 * roll());
    all.set([x, wide, kind, rail * RAIL + (roll() - 0.5) * 2.4], i * 4);
    x += wide;
  }
  for (let i = 0, shift = HEART - all[mid * 4]; i < POSTS; i++) all[i * 4] += shift;
  return all;
})();
/** ひと並びの幅。これより横に長い窓では、もう一度はじめから並べる */
const ACROSS = laid[POSTS * 4 - 4] + laid[POSTS * 4 - 3] - laid[0];
const cuts = new Float32Array(SHEET.cuts.flat());

/** 板の並びを渡す */
export function layPlanks(put: Uniforms, gl: WebGL2RenderingContext) {
  gl.uniform4fv(put('posts'), laid);
  gl.uniform2fv(put('cuts'), cuts);
}

const f = (value: number) => value.toFixed(5);

/**
 * 壁の板。1 枚ずつ、違う丸太から取った絵（scripts/carve/planks.mjs）を、左右と上下を返しながら並べる。幅も高さも傾きも少しずつ違うので、同じ壁のくり返しには見えない。
 * 釘と、その下に流れた錆は、絵に入れず、ここで描く（板を返しても、錆は下へ流れるように。大きさも変わらない）
 */
export const PLANKS = `
uniform sampler2D planks;
uniform vec4 posts[${POSTS}];
uniform vec2 cuts[${SHEET.cuts.length}];
/** 板ごと・釘ごとに、いつも同じ 4 つの数（0〜1） */
vec4 lots(int a, int b) {
  uint n = uint(a + 977) * 1597334677u ^ uint(b + 331) * 3812015801u;
  n = (n ^ (n >> 15u)) * 2246822519u;
  n ^= n >> 13u;
  return vec4(uvec4(n, n >> 8u, n >> 16u, n >> 24u) & 255u) / 255.0;
}
struct Plank { vec2 n; float tone, gap, lift, iron, pit, rust, age; };
/**
 * 場所 p（u。壁の真ん中が 0、下向きが正）の板。fine は、画面の 1u の画素数。tone は明るさ（0.5 がふつう）、gap は板のすき間、lift は出っぱり、iron は釘の頭、pit は釘のまわりの陰、
 * rust は錆の染み、age は、雨風で木の色が抜けた度合い（0 は茶色、1 は銀色）
 */
Plank board(vec2 p, float fine) {
  p.x = mod(p.x - posts[0].x, ${f(ACROSS)}) + posts[0].x;
  // どの板の上か。端から比べる（半分ずつに絞って探すと、番地を変えながら読むことになり、かえって重い）
  int k = 0;
  for (int i = 1; i < ${POSTS}; i++) if (p.x >= posts[i].x) k = i;
  vec4 post = posts[k];
  float s = (p.y + post.w) / ${f(SHEET.long)}, row = floor(s), v = s - row, t = clamp((p.x - post.x) / post.y, 0.0, 1.0);
  vec4 lot = lots(k, int(row));
  vec2 way = vec2(lot.x < 0.5 ? -1.0 : 1.0, lot.y < 0.5 ? -1.0 : 1.0), q = mix(1.0 - vec2(t, v), vec2(t, v), step(0.0, way)), cut = cuts[int(post.z) * 3 + int(mod(float(k) + row, 3.0))];
  vec3 c = textureLod(planks, vec2((cut.x + q.x * cut.y) / ${f(SHEET.wide)}, q.y), max(0.0, log2(${f(SHEET.fine)} / fine))).rgb;
  Plank one;
  one.gap = 1.0 - smoothstep(0.02, 0.20, c.z);
  // 1 枚ずつ、わずかに傾き、手前か奥へずれている
  one.n = (c.xy * 2.0 - 1.004) * way + (lot.zw - 0.5) * vec2(0.10, 0.03) * (1.0 - one.gap);
  one.tone = c.z * (0.78 + 0.42 * fract(lot.x * 2.0));
  one.lift = 0.40 * fract(lot.y * 2.0) - 0.12;
  // 色の抜け方は、板ごとに違う。出っぱった木目ほど、よく抜ける
  one.age = clamp(1.35 * fract(lot.z * 5.0) - 0.30 + 0.55 * (c.z - 0.5), 0.0, 1.0);
  // 釘は、裏の横木の所に 2 本ずつ。継ぎ目では、上と下の板のどちらにも打つ
  float far = (v < 0.5 ? v : v - 1.0) * ${f(SHEET.long)}, rail = floor(p.y / ${f(RAIL)} + 0.5);
  bool right = t > 0.5, joint = abs(far) < ${f(RAIL / 2)};
  vec4 nail = lots(k * 2 + (right ? 1 : 0) + 400, int(rail) * 2 + (joint && far > 0.0 ? 1 : 0));
  vec2 d = vec2((right ? t - 1.0 : t) * post.y + (right ? 1.0 : -1.0), joint ? far - sign(far) * 1.25 : p.y - rail * ${f(RAIL)}) + (nail.xy - 0.5) * 0.55;
  float r = length(d), head = 0.31 + 0.09 * nail.z;
  one.iron = one.pit = one.rust = 0.0;
  // 鉄の錆が、雨に溶けて流れた筋。木目の谷を伝うので、細く分かれる
  if (d.y > 0.0 && d.y < 9.0) {
    float run = exp(-d.x * d.x / (0.045 + 0.022 * d.y)) * smoothstep(3.0 + 6.0 * nail.z, 0.4, d.y);
    one.tone *= 1.0 - (0.14 + 0.24 * nail.w) * run;
    one.rust = run * (0.35 + 0.65 * nail.w) * (1.35 - 0.8 * c.z);
  }
  if (r < 1.1) {
    // 鍛冶屋が 4 回打って作った、角の立った頭
    float turn = nail.w * 6.28318, a = atan(d.y, d.x) + turn, side = (floor(a / 1.5708) + 0.5) * 1.5708 - turn;
    r *= 1.0 + 0.07 * cos(a * 4.0);
    one.iron = smoothstep(head + 0.03, head - 0.03, r);
    one.pit = smoothstep(head + 0.50, head, r);
    one.rust = max(one.rust, 0.85 * one.pit * one.pit);
    vec2 slope = vec2(cos(side), -sin(side)) * 0.46 * smoothstep(0.24, 0.34, r / head) + vec2(d.x, -d.y) / max(r, 0.01) * 0.55 * smoothstep(0.78, 1.0, r / head);
    one.n = mix(one.n * (1.0 - 0.5 * one.pit), slope, one.iron);
  }
  return one;
}`;
