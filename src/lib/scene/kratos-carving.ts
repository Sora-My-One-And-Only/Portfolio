import { BOARDS } from './kratos-boards';
import { KNOT } from './kratos-eye-shader';
import { STRIP_LONG, STRIP_WIDE, LOW, TOP } from './kratos-pieces';
import { THINGS } from './kratos-things';

/** 1 枚の画面に置ける、彫り物の数 */
export const MANY = 40;
/** 大蛇の胴が向きを変える、章の境目の数 */
export const SEAMS = 5;
/** 胴の太さ（胴の絵の u） */
export const GIRTH = 6.2;
const f = (value: number) => value.toFixed(5);
/** 高さの絵の値を、u に直す */
export const HEIGHTS = `const float LOW = ${f(LOW)}, RANGE = ${f(TOP - LOW)};`;

/**
 * 壁を彫る。板壁・彫り物・大蛇の胴を重ねて、画面の点ごとの、面の向き・高さ・くぼみの暗さ（relief）と、色・木の明るさ・光り具合（coat）を書き出す。
 * 場所は、画面の左上からの px（下向きが正）で受け取る
 */
export const CARVING = `#version 300 es
precision highp float;
in vec2 uv;
layout(location = 0) out vec4 relief;
layout(location = 1) out vec4 coat;
uniform sampler2D form, paint, strip;
uniform vec2 sheet;
uniform float unit, thick, bend, edge, slide, rise, scale, tailAt;
uniform int many, under;
uniform vec4 box[${MANY}], cut[${MANY}], way[${MANY}], more[${MANY}];
uniform float seam[${SEAMS}], gone[${SEAMS}];
uniform vec4 eye;
${HEIGHTS}
${THINGS}
${KNOT}
${BOARDS}
vec2 n = vec2(0.0), mark = vec2(0.0);
/** carved は、彫り物の上かどうか */
float h = 0.0, shade = 1.0, lit = 0.0, grain = 1.0, carved = 0.0;

/** 彫り物を 1 つ重ねる。高さのない所は、下にあるものが見えたまま */
void lay(int i, vec2 at) {
  vec2 d = at - box[i].xy, q = vec2(d.x * way[i].x + d.y * way[i].y, d.y * way[i].x - d.x * way[i].y) / box[i].zw;
  if (max(abs(q.x), abs(q.y)) >= 1.0) return;
  vec2 where = vec2(q.x * way[i].z, q.y);
  vec2 s = mix(cut[i].xy, cut[i].zw, where * 0.5 + 0.5);
  vec3 a = textureLod(form, s, more[i].x).rgb, c = textureLod(paint, s, max(0.0, more[i].x - 1.0)).rgb;
  float z = a.z * RANGE + LOW, cover = smoothstep(0.04, 0.16, abs(z));
  // 抜けて、飛んでいった彫り物（父の斧）。あとに、日に焼けていない木の色だけが残る
  if (more[i].z > 1.5) { grain = mix(grain, 1.5, smoothstep(0.10, 0.30, z)); shade *= 1.0 - 0.35 * step(z, -0.05) * cover; return; }
  vec2 m = a.xy * 2.0 - 1.004;
  m.x *= way[i].z;
  m = vec2(m.x * way[i].x + m.y * way[i].y, m.y * way[i].x - m.x * way[i].y);
  n = mix(n, m, cover);
  h = mix(h, z * more[i].y, cover);
  carved = max(carved, cover);
  shade = mix(shade, 1.0, cover) * c.x;
  mark = mix(mark, c.yz, cover);
  float shine = way[i].w * 0.45;
  if (more[i].z > 0.5) {
    // 大蛇：地は肌の色、目だけが琥珀色に光る
    shine = 1.0;
    if (c.z - min(c.y, c.z) > 0.25) {
      // ひとみは、たいまつのほうを向く。まばたきの間は、まぶたが下りる
      vec2 e = (where * 0.5 + 0.5) * more[i].w * vec2(1.0, box[i].w / box[i].z) - eye.xy;
      shine = 0.5 + 0.45 * way[i].w;
      vec2 k = (e - vec2(eye.z, 0.0)) / vec2(0.30, 0.95);
      if (dot(k, k) < 1.0 || abs(e.y) > 1.15 * eye.w) { mark = vec2(0.0); shine = 1.0; h -= 0.2 * more[i].y; }
    }
  }
  lit = mix(lit, shine, cover);
}

/** 大蛇の胴。左右の端を下りて、章の境目で向きを変え、反対の端へ渡る */
void coil(vec2 at) {
  int j = 0;
  for (int k = 1; k < ${SEAMS}; k++) if (abs(at.y - seam[k]) < abs(at.y - seam[j])) j = k;
  bool mirrored = j % 2 == 1;
  float x = mirrored ? sheet.x - at.x : at.x, y = at.y - seam[j], right = sheet.x - edge, s = gone[j], l, across = right - edge - 2.0 * bend;
  vec2 t = vec2(0.0, 1.0);
  if (y <= -bend) { l = x - edge; s += y + bend; }
  else if (y >= bend) { if (j == ${SEAMS - 1} && at.y > tailAt) return; l = x - right; s += PI * bend + across + y - bend; }
  else if (x < edge + bend) { vec2 r = vec2(x - edge - bend, y + bend); float far = length(r); r /= far; l = bend - far; s += bend * atan(r.y, -r.x); t = vec2(r.y, -r.x); }
  else if (x > right - bend) { vec2 r = vec2(x - right + bend, y - bend); float far = length(r); r /= far; l = far - bend; s += PI * 0.5 * bend + across + bend * atan(r.x, -r.y); t = vec2(-r.y, r.x); }
  else { l = -y; s += PI * 0.5 * bend + x - edge - bend; t = vec2(1.0, 0.0); }
  l /= thick;
  if (abs(l) > ${f(STRIP_WIDE / 2)}) return;
  vec2 q = vec2(l / ${f(STRIP_WIDE)} + 0.5, (s / thick - slide) / ${f(STRIP_LONG)});
  float lod = log2(32.0 / (thick * scale));
  vec4 a = textureLod(strip, q, lod);
  float z = a.z * RANGE + LOW, cover = smoothstep(0.05, 0.30, z);
  vec2 m = a.xy * 2.0 - 1.004, w = vec2(t.y, -t.x) * m.x - t * m.y;
  if (mirrored) w.x = -w.x;
  n = mix(n, vec2(w.x, -w.y), cover);
  h = mix(h, z * thick / unit, cover);
  // くぼみの暗さは、高さの差から、その場で作る
  float side = abs(l) - ${f(GIRTH / 2)};
  shade = mix(shade * (1.0 - 0.72 * exp(-max(0.0, side) * 2.6)), mix(0.45, 1.0, smoothstep(0.0, -0.9, side)) * mix(0.72, 1.0, smoothstep(1.3, 1.9, z)), cover);
  mark = mix(mark, vec2(0.0), cover);
  lit = mix(lit, 1.0, step(0.5, cover));
}

void main() {
  vec2 at = vec2(uv.x, 1.0 - uv.y) * sheet, here = at;
  // 節の穴の中は、うしろの大蛇。ここでは、深い所として残すだけ
  float push, deep = knot(at, unit * 5.0, push);
  if (deep > 0.0) { relief = vec4(0.5, 0.5, 0.0, 0.2); coat = vec4(0.0, 0.0, 0.1, 0.0); return; }
  for (int i = 0; i < under; i++) lay(i, at);
  coil(at);
  for (int i = under; i < many; i++) lay(i, at);
  // 壁の板。彫った面にも、同じ板の目と継ぎ目が通る。彫り物は、板を張ってから、面をそろえて彫ってあるので、板ごとの段や、手斧の跡は弱い
  Plank plank = board(vec2(at.x, at.y - rise) * scale);
  bool skin = lit > 0.98;
  float bare = 1.0 - carved, iron = skin ? 0.0 : plank.iron * step(carved, 0.3);
  n += plank.n * (skin ? 0.25 : mix(0.34, 0.92, bare));
  h += skin ? 0.0 : plank.lift * mix(0.25, 1.0, bare) - 0.5 * plank.gap * bare + 0.14 * iron;
  shade *= 1.0 - plank.gap * (skin ? 0.0 : mix(0.44, 0.94, bare));
  shade *= 1.0 - 0.55 * plank.pit * bare * (1.0 - iron);
  // 節のまわりの板は、うしろから押されて、手前へ反る
  n.x += push * 1.15;
  h += abs(push) * 1.5;
  // 壁に刺さった物。根もとは、影で暗い。長い影は、光を当てる側（kratos-wall.ts の thrown）が、物の絵から直に落とすので、高さは少ししか残さない
  for (int i = 0; i < things; i++) {
    if (rises[i].y < 0.5) continue;
    Thing t = grasp(i, here);
    shade *= 1.0 - 0.62 * veil(i, here, 4.0);
    n = mix(n, t.n, t.a);
    h = mix(h, min(t.h, 0.5), t.a);
    shade = mix(shade, 1.0, t.a);
    mark *= 1.0 - t.a;
    if (t.a > 0.5) lit = 0.0;
  }
  float l = length(n);
  if (l > 0.985) n *= 0.985 / l;
  relief = vec4(n * 0.5 + 0.5, (h - LOW) / RANGE, shade);
  // 明るさがいっぱいの所は、釘の鉄
  coat = vec4(mark, iron > 0.5 ? 1.0 : min(mix(plank.tone, max(plank.tone, 0.42), carved) * grain, 0.95), lit);
}`.replace('uniform sampler2D form', 'const float PI = 3.14159265;\nuniform sampler2D form');
