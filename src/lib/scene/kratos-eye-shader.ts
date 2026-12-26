import { cellOf } from './kratos-things';

/** 目玉の半径（目の絵の u。scripts/scenes/kratos_eye.py の EYE と同じ） */
const EYE = 6.5;
const [, , , , x, y, unit] = cellOf('eye');
const f = (value: number) => value.toFixed(3);

/**
 * 板の節（ふし）。木目が、節のまわりを左右へよけて流れ、開くと、うしろに大蛇の目が見える。彫る絵と、光を当てる絵の、両方が使う。
 * rift は、真ん中（px）と、いま開いている幅の半分・高さの半分（px）
 */
export const KNOT = `
uniform vec4 rift;
/** 点 at を、よける前の木目の場所へ直す。返すのは、穴の縁からの深さ（px。正なら穴の中）。push は、板が手前へ押される強さ（右なら正） */
float knot(inout vec2 at, float band, out float push) {
  push = 0.0;
  vec2 d = at - rift.xy;
  float y = d.y / max(rift.w, 1.0);
  if (rift.w < 1.0 || abs(y) >= 1.0) return -1e4;
  float side = d.x < 0.0 ? -1.0 : 1.0, lens = 1.0 - y * y, open = rift.z * lens * sqrt(lens), a = abs(d.x), far = open + band;
  if (a >= far) return -1e4;
  // 割れた板の縁は、左右で違う形に、ささくれている（木目のほうは、なめらかによける）
  float torn = open * (0.045 * sin(y * 13.0 + side * 2.0) + 0.030 * sin(y * 31.0 - side) + 0.018 * sin(y * 77.0 + side * 4.0)), u = max(0.0, a - open) / band;
  at.x = rift.x + side * far * (u + open / far * u * (1.0 - u));
  push = side * (1.0 - u) * (1.0 - u) * smoothstep(0.0, band * 0.6, open);
  return open + torn - a;
}`;

/** 穴の向こうの、大蛇の目。gaze は、ひとみの向き（u。下向きが正）・ひとみの幅・目の光。glare は、目の絵の 1u の長さ（px） */
export const PEER = `
uniform vec4 gaze;
uniform float glare;
/** 1 画素の幅（px） */
float dot_() { return sheet.x / float(textureSize(relief, 0).x); }
vec3 peer(vec2 at, float deep) {
  // 板の厚み。割れ口は、まだ日に焼けていない、明るい木
  float thick = min(0.62 * unit, rift.z * 0.16), inner = deep - thick * (0.75 + 0.5 * noise(vec2(at.y / unit * 1.7, at.x < rift.x ? 3.0 : 9.0))), past = smoothstep(-0.8, 0.8, inner / dot_());
  vec3 edge_ = vec3(0.0);
  if (past < 1.0) {
    float streak = noise(vec2(deep / unit * 9.0, at.y / unit * 0.7));
    vec3 raw = mix(vec3(0.20, 0.115, 0.060), vec3(0.40, 0.245, 0.125), streak);
    edge_ = burnish(at, normalize(vec3(at.x < rift.x ? 0.75 : -0.75, 0.0, 0.66)), 0.2, raw, 0.0) * mix(0.35, 1.0, smoothstep(0.0, -thick, inner)) + raw * vec3(1.0, 0.48, 0.08) * 0.9 * gaze.w;
    if (past <= 0.0) return edge_;
  }
  deep = inner;
  vec2 q = (at - rift.xy) / glare;
  float r = length(q), ball = smoothstep(${f(EYE + 0.05)}, ${f(EYE - 0.20)}, r);
  // 目玉の絵は、見ている向きへずれる。真ん中ほど大きく
  vec2 p = q - gaze.xy * ball * (1.0 - r * r / ${f(EYE * EYE)});
  vec2 s = (vec2(${f(x)}, ${f(y)}) + p * ${f(unit)}) / vec2(textureSize(thingForm, 0));
  float lod = max(0.0, log2(${f(unit)} / (glare * float(textureSize(relief, 0).x) / sheet.x)));
  vec4 g = textureLod(thingForm, s, lod), k = textureLod(thingCoat, s, lod);
  vec2 m = g.xy * 2.0 - 1.004;
  if (ball > 0.0) m = mix(m, vec2(q.x, -q.y) / ${f(EYE * 1.25)}, ball);
  vec3 n = normalize(vec3(m, sqrt(max(0.05, 1.0 - dot(m, m))))), tone = pow(k.rgb, vec3(2.2));
  float h = LOW * 0.6;
  vec3 c = burnish(at, n, h, tone, k.a * 0.6);

  // 虹彩：中から光り、明かりの反対がわが、いちばん明るい
  vec2 from = (torch.xy - rift.xy) / glare;
  float near = 1.0 / (1.0 + dot(from, from) / 160.0) * torch.w, across = dot(q, -normalize(from + 1e-3)) / ${f(EYE)};
  vec3 iris = tone * (0.55 * gaze.w + near * 2.6 * (1.0 + 0.9 * across));
  // たてに細いひとみ。縁は、光がにじんで赤い
  const float LID = 5.3;
  float wide = gaze.z * sqrt(max(0.0, 1.0 - p.y * p.y / (LID * LID))), slit = abs(p.x) - wide, hole = abs(p.y) < LID ? smoothstep(0.09, -0.05, slit) : 0.0;
  iris += vec3(1.0, 0.24, 0.02) * exp(-max(slit, 0.0) * 2.4) * (abs(p.y) < LID ? 1.0 : 0.0) * 0.10 * gaze.w;
  iris *= 1.0 - 0.997 * hole;
  c = mix(c, iris, ball);

  // ぬれた目玉のつや：たいまつの点と、左上の窓のような空
  vec3 l = normalize(vec3(from.x, -from.y, 5.0)), mirror = reflect(vec3(0.0, 0.0, -1.0), n);
  c += ball * (vec3(1.0, 0.72, 0.42) * pow(max(0.0, dot(mirror, l)), 260.0) * 3.4 * torch.w
    + vec3(0.30, 0.42, 0.58) * 0.15 * smoothstep(0.64, 0.78, dot(mirror, normalize(vec3(-0.62, 0.66, 0.42)))) * (0.6 + 0.4 * noise(q * 0.9)));
  // 板の落とす影
  return mix(edge_, c * mix(0.06, 1.0, smoothstep(0.0, 1.7, deep / unit)), past);
}`;
