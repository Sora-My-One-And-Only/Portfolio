/**
 * 立体映像の走査線。線 1 本を 1 つの実体として、点の場所はテクスチャから読む（頂点の配列は持たない）。
 * sweep が 0→1 で、下の線から順に、前の形（from）を離れて、次の形（to）へ組み替わる。
 */
export const LINES_VERTEX = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D fromAt, toAt, fromHue, toHue;
uniform float sweep, clock, aspect, yaw, pitch, roll, size, thick, middle;
out vec4 tint;
out float side;
float rand(float n) { return fract(sin(n * 91.3458) * 47453.5453); }
void main() {
  ivec2 grid = textureSize(toAt, 0);
  ivec2 at = ivec2(gl_VertexID >> 1, gl_InstanceID);
  side = float(gl_VertexID & 1) * 2.0 - 1.0;
  float v = float(at.y) / float(grid.y - 1);
  vec4 a = texelFetch(fromAt, at, 0), b = texelFetch(toAt, at, 0);
  float go = clamp(sweep * 1.7 - (1.0 - v) * 0.7, 0.0, 1.0);
  float e = go * go * (3.0 - 2.0 * go);
  float loose = e * (1.0 - e) * 4.0;
  vec3 p = mix(a.xyz, b.xyz, e);
  // 組み替わる間だけ、線ごとに横へほどける
  float drift = rand(float(at.y)) - 0.5;
  p.x += drift * loose * 0.7;
  // 途中は、線が狭い所へ集まるので、暗めにする
  float light = mix(a.w, b.w, e) * (1.0 - loose * 0.62);
  // 下から上へ、読み取りの帯がゆっくり通る
  float band = (v - 1.15 + fract(clock * 0.11) * 1.3) * 15.0;
  light *= 0.9 + 0.7 * exp(-band * band);
  vec3 colour = mix(texelFetch(fromHue, at, 0).rgb, texelFetch(toHue, at, 0).rgb, e);
  tint = vec4(pow(colour, vec3(1.7)), light);

  float cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch);
  p = vec3(p.x * cy + p.z * sy, p.y, p.z * cy - p.x * sy);
  p = vec3(p.x, p.y * cp - p.z * sp, p.z * cp + p.y * sp);
  p.xy = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * p.xy;
  float near = 1.0 / (1.0 - p.z * 0.17);
  vec2 s = vec2(0.5, middle) + vec2(p.x / aspect, p.y) * near * size;
  s.y += side * thick;
  gl_Position = vec4(s * 2.0 - 1.0, 0.0, 1.0);
}`;

export const LINES_FRAGMENT = `#version 300 es
precision highp float;
in vec4 tint;
in float side;
out vec4 color;
void main() {
  float core = 1.0 - side * side;
  color = vec4(tint.rgb * max(0.0, tint.a) * core, 1.0);
}`;

/** 線に光のにじみと、地面から立ちのぼる光を足して、ページの上に重ねる。映像のすぐうしろだけを暗くして、明るい霧の中でも見えるようにする */
export const GLOW = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D lines;
uniform float clock, aspect, size, middle, foot;
vec3 light(float lod) { return textureLod(lines, vec2(uv.x, 1.0 - uv.y), lod).rgb; }
/** 縮めた絵を、そのまま広げると四角います目が見えるので、まわりと混ぜてなめらかにする */
vec3 soft(float lod) {
  vec2 step_ = exp2(lod) / vec2(textureSize(lines, 0));
  vec3 sum = light(lod) * 4.0;
  vec2 at = vec2(uv.x, 1.0 - uv.y);
  for (int i = 0; i < 12; i++) {
    float turn = float(i) * 2.39996;
    sum += textureLod(lines, at + vec2(cos(turn), sin(turn)) * step_ * sqrt(float(i) + 1.0) * 0.55, lod).rgb;
  }
  return sum / 16.0;
}
void main() {
  vec3 c = light(0.0) * 1.25 + light(1.5) * 0.4 + soft(3.0) * 0.36 + soft(4.6) * 0.5;
  float x = (uv.x - 0.5) * aspect;
  float up = (foot - uv.y) / (foot - 1.0 + middle);
  // 光の柱：足もとの 1 点から、映像の幅まで開く
  float open = mix(0.02, size * 0.85, clamp(up, 0.0, 1.0));
  float across = abs(x) / open;
  float beam = smoothstep(1.0, 0.0, across) * smoothstep(-0.01, 0.02, up) * pow(max(0.0, 1.0 - up * 0.85), 2.2);
  beam *= 0.72 + 0.28 * sin(x / open * 9.0 + clock * 0.5) * sin(x / open * 23.0 - clock * 0.3);
  // 縦長の画面では、うしろが明るい霧なので、光の柱を弱めて白く飛ばさない
  beam *= mix(0.5, 1.0, smoothstep(0.7, 1.1, aspect));
  // 地面に落ちた光。平たい輪が、足もとから広がる
  vec2 ground = vec2(x, (uv.y - foot) * 4.2);
  float reach = length(ground);
  float wave = fract(clock * 0.22);
  float ring = exp(-abs(reach - wave * size * 1.15) * 70.0) * (1.0 - wave) + exp(-reach * reach * 900.0) * 1.6;
  c += vec3(0.42, 0.74, 1.0) * beam * 0.5 + vec3(1.0, 0.55, 0.14) * ring * 0.8;
  float most = max(c.r, max(c.g, c.b));
  // 映像の形のまわりだけを、にじみと同じ形で暗くする。四角い影に見えないようにする
  vec3 halo = soft(4.0) * 1.4 + soft(5.0) * 1.4;
  float shade = 0.62 * (1.0 - exp(-max(halo.r, max(halo.g, halo.b)) * 3.2));
  vec2 edge = smoothstep(vec2(0.0), vec2(0.16), uv) * smoothstep(vec2(1.0), vec2(0.84), uv);
  shade *= edge.x * edge.y;
  // 明るい所が重なっても、色を残したまま頭を抑える（そのまま足すと、真っ白に飛ぶ）
  float held = most < 1.0 ? most / (1.0 + most * 0.3) : 0.77 + 0.2 * (1.0 - exp((1.0 - most) * 0.9));
  color = vec4(pow(c * held / max(most, 1e-4), vec3(1.0 / 1.7)) * edge.x, shade);
}`;
