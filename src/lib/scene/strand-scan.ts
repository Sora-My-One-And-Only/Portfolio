/** 走査を出してから、印が消えきるまで（秒）。消えきるまでは、次の走査を出せない */
export const SCAN_SECONDS = 4.2;

/**
 * 走査（オドラデク）。ゲームの決まりに合わせて描く：
 * 波は、先頭が白い線、うしろに青い線が何本も続き、通ったばかりの地面は暗く沈む。
 * 印は、地面に立つ小さな光で、危なさの順に、青い点・黄色い点・黄色い三角・赤いばつ。水は四角い枠、タールは逆さの三角。
 * 地面に貼りつけると、斜面で引き伸ばされて、落書きのように崩れるので、いつもこちらを向かせる。
 * height と、定数の SHORE・WATER は、strand-shader.ts のものを使う
 */
export const SCAN = `
const float SPEED = 60.0;
const float NEAR = 17.0;
const float ROOT = 1.7320508;

float square(vec2 g, float r) { vec2 d = abs(g) - r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float triangle(vec2 g, float r) {
  g = vec2(abs(g.x) - r, g.y + r / ROOT);
  if (g.x + ROOT * g.y > 0.0) g = vec2(g.x - ROOT * g.y, -ROOT * g.x - g.y) / 2.0;
  g.x -= clamp(g.x, -2.0 * r, 0.0);
  return -length(g) * sign(g.y);
}
float cross_(vec2 g, float r) {
  g = abs(vec2(g.x + g.y, g.x - g.y)) * 0.70711;
  if (g.y > g.x) g = g.yx;
  return length(vec2(max(g.x - r, 0.0), g.y));
}

/** この画素に重なる印。rgb は光、a は下の景色を隠す割合 */
vec4 icons(vec3 p, vec3 eye, vec3 rd) {
  vec2 look = rd.xy / rd.z;
  // 遠くほど、2 倍ずつ間を空ける。間の印は、段の終わりで薄くして、境目を見せない
  float step_ = NEAR * exp2(floor(max(-1.0, log2(max(p.z - eye.z, 1.0) / NEAR))));
  vec2 gap = vec2(0.92, 1.38) * step_ / NEAR;
  vec4 sum = vec4(0.0);
  // 立っている印は、手前や奥のます目にもはみ出すので、前後の列も見る。横の位置は、列ごとに、視線の通る所から決める
  for (int k = -1; k < 3; k++) {
    float row = floor(p.z / gap.y + 0.5) - float(k);
    vec2 id = vec2(floor((eye.x + look.x * (row * gap.y - eye.z)) / gap.x + 0.5), row);
    vec2 at = id * gap;
    float ground_ = height(at, 1.0);
    bool wet = ground_ < WATER;
    vec3 v = vec3(at.x, max(ground_, WATER) + 0.14, at.y) - eye;
    if (v.z < 3.0) continue;
    float r = length(v.xz);
    float age = pulse - r / SPEED;
    if (age < 0.0) continue;
    // 近くで大きくなりすぎず、遠くでつぶれない大きさにする。出た瞬間だけ、大きい
    float size = clamp(0.17, v.z * 0.0058, v.z * 0.0125) * mix(1.9, 1.0, smoothstep(0.0, 0.26, age));
    vec2 g = (look - v.xy / v.z) * v.z / size;
    if (dot(g, g) > 7.0) continue;

    float slope = length(vec2(height(at + vec2(0.9, 0), 1.0) - height(at - vec2(0.9, 0), 1.0), height(at + vec2(0, 0.9), 1.0) - height(at - vec2(0, 0.9), 1.0))) / 1.8;
    bool tar = at.y > SHORE - 34.0;
    bool red = wet ? tar : slope > 0.98;
    vec3 tint = red ? vec3(1.0, 0.17, 0.11) : wet || slope < 0.44 ? vec3(0.08, 0.42, 1.0) : vec3(1.0, 0.84, 0.12);
    float line = 0.17, d;
    if (wet) d = tar ? abs(triangle(vec2(g.x, -g.y) + vec2(0.0, 0.1), 0.86)) : abs(square(g, 0.66));
    else if (red) d = cross_(g, 0.98);
    else if (slope > 0.74) d = abs(triangle(g + vec2(0.0, 0.1), 0.86));
    else { d = square(g, 0.2); line = 0.16; }

    float soft = pixel * 1.2 * v.z / size;
    float core = smoothstep(line + soft * 0.7, line - soft * 0.7, d);
    float halo = exp(-max(d - line, 0.0) * 2.6) * 0.42;
    vec2 odd = mod(abs(id), 2.0);
    float shown = max(odd.x, odd.y) > 0.5 ? 1.0 - smoothstep(0.5, 0.95, v.z / step_ - 1.0) : 1.0;
    // 赤だけは、ほかより遠くまで残す
    shown *= red && !wet ? smoothstep(118.0, 84.0, r) : smoothstep(84.0, 52.0, r);
    // 海は一面が同じ印なので、縦も横も 1 つおきに減らす（上に、連絡先の文字が乗る）
    if (tar && wet) shown *= 0.8 * step(max(odd.x, odd.y), 0.5);
    shown *= smoothstep(0.0, 0.08, age) * (1.0 - smoothstep(${(SCAN_SECONDS - 0.9).toFixed(2)}, ${(SCAN_SECONDS - 0.1).toFixed(2)}, pulse + r * 0.002));
    // 出そろったあと、手前から奥へ、明るさのうねりが通る。危ない所は、光ったまま
    float wave = r - fract((pulse - 1.7) / 1.2) * 95.0;
    float lit = red ? 1.05 : 0.8 + 0.5 * exp(-wave * wave / 130.0) * step(1.7, pulse);
    lit += 0.7 * exp(-age * 7.0);
    sum.rgb += mix(tint, vec3(1.0), core * 0.1) * (core + halo) * shown * lit;
    sum.a = max(sum.a, core * shown);
  }
  return sum;
}

/** 走査の波と印を、景色に重ねる。t は、目からの道のり */
vec3 scan(vec3 c, vec3 p, vec3 n, vec3 eye, vec3 rd, float t) {
  float r = length(p.xz - eye.xz);
  float back = SPEED * pulse - r;
  if (back < -1.0 || pulse > ${SCAN_SECONDS.toFixed(2)}) return c;
  // 画素 1 つ分の、奥行きの幅。となりの画素との差から測ると、山の稜線で大きく跳ねて、線の切れ端が残る
  float wide = t * pixel * 1.2 / max(0.05, dot(-rd, n));
  float reach = smoothstep(150.0, 70.0, r);
  float passed = step(0.0, back);
  c *= 1.0 - 0.58 * passed * exp(-back / 26.0) * reach;
  const vec3 BLUE = vec3(0.16, 0.56, 1.0);
  float rim = pow(1.0 - max(dot(-rd, n), 0.0), 2.0);
  c += BLUE * passed * exp(-back / 5.5) * (0.42 + 0.9 * rim) * reach;
  // うしろに続く線。画素より細かくなる遠くでは、つぶれて縞に見えるので、薄くする
  float gap = abs(fract(back / 2.6 + 0.5) - 0.5) * 2.6;
  float thin = 0.045 + wide * 0.75;
  c += BLUE * 0.95 * smoothstep(thin, thin * 0.25, gap) * min(1.0, 0.7 / max(wide, 0.01)) * passed * exp(-back / 17.0) * smoothstep(1.7, 0.6, wide) * reach;
  float edge = 0.11 + wide * 1.1;
  c = mix(c, vec3(0.93, 0.985, 1.0), smoothstep(edge, edge * 0.3, abs(back)) * 0.95 * reach);
  if (back > 0.0 && r < 122.0) {
    vec4 mark = icons(p, eye, rd);
    c = c * (1.0 - mark.a) + mark.rgb;
  }
  return c;
}`;
