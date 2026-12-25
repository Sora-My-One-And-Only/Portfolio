/** 行き先 1 つにつながる、光の糸の本数と、1 本を何区切りで曲げるか */
export const THREADS = 7;
export const BENDS = 72;
/** 球の外へ、光がにじむ広さ（球の半径を 1 とする） */
const HALO = 1.6;

/**
 * 光の糸。何本もが、より合わさって 1 本の綱になり、曲がりながら、少しずつ浮かび上がる。銀河の真ん中から行き先の球へ伸びる綱と、
 * 真ん中の銀河から、まわりの銀河へ伸びる綱（homes が負）がある。
 * ends は、着く先の場所（x・z・高さ）と、どこまで伸びたか。番号だけから形を決めるので、形のデータは要らない
 */
export const threadVertex = (count: number, eye: string, discs: string, clip: string) => `#version 300 es
precision highp float;
${eye}
${discs}
uniform highp int homes[${count}]; uniform vec4 ends[${count}]; uniform vec3 tones[${count}]; uniform vec2 states[${count}]; uniform vec2 pixels; uniform float veil, thick;
out vec3 tone; out float across, along, kind, power;
${clip}
float hash(float n) { return fract(sin(n * 91.345) * 47453.545); }
vec3 path(int home, vec4 end, float t, float k, float seed) {
  float r = length(end.xy), a = atan(end.x, end.y) + (home < 0 ? 0.9 : 1.75) * pow(1.0 - t, 1.5), far = r * pow(t, 0.82);
  vec3 p = vec3(sin(a) * far, end.z * t * t + 0.055 * sin(3.1416 * t), cos(a) * far);
  float twist = k * 6.2832 / ${THREADS}.0 + t * (7.0 + 3.0 * seed), loose = (0.004 + 0.036 * sin(3.1416 * min(1.0, t * 0.93 + 0.05))) * (0.45 + 0.85 * hash(k + seed * 7.0));
  p += (vec3(sin(a), 0.0, cos(a)) * cos(twist) + vec3(0.0, 0.8, 0.0) * sin(twist)) * loose;
  return home < 0 ? p : discs[home].xyz + frames[home] * p * discs[home].w;
}
void main() {
  int world = gl_InstanceID / ${THREADS}; float k = float(gl_InstanceID % ${THREADS}), seed = hash(float(world) + 3.0);
  vec4 end = ends[world]; int home = homes[world]; float t = min(float(gl_VertexID >> 1) / ${BENDS - 1}.0, end.w);
  vec4 here = clip(path(home, end, t, k, seed)), next = clip(path(home, end, t + 0.012, k, seed));
  vec2 way = (next.xy / max(next.w, 0.02) - here.xy / max(here.w, 0.02)) * pixels; vec2 side = vec2(-way.y, way.x) / max(length(way), 1e-4);
  across = float(gl_VertexID & 1) * 2.0 - 1.0; along = t; kind = k + seed * 5.0; tone = tones[world];
  power = veil * (0.55 + states[world].x * 1.5) * states[world].y * smoothstep(0.0, 0.06, end.w) * smoothstep(0.02, 0.1, here.w) * (0.35 + 0.65 * hash(kind));
  here.xy += side * across * thick * (1.0 + states[world].x * 0.5) / pixels * here.w; gl_Position = here.w < 0.03 || length(end.xy) < 0.01 ? vec4(2.0, 2.0, 0.0, 1.0) : here;
}`;
export const THREAD_FRAGMENT = `#version 300 es
precision highp float; in vec3 tone; in float across, along, kind, power; out vec4 color; uniform float time;
void main() {
  // 真ん中から外へ、光の粒が流れていく
  float run = pow(0.5 + 0.5 * cos(6.2832 * (along * 1.3 - time * 0.13 + kind * 0.317)), 22.0);
  vec3 c = mix(vec3(1.0, 0.9, 0.74), tone, smoothstep(0.02, 0.5, along)); c = mix(c, vec3(1.0), run * 0.45);
  color = vec4(c * exp(-across * across * 4.5) * (0.36 + 1.25 * run) * power * smoothstep(0.03, 0.16, along), 0.0);
}`;

/**
 * 世界を閉じこめた、ガラスの球。中の景色は球の奥の壁に映り、まわりを回ると、奥行きのぶんだけずれて見える。標志は、球の真ん中に浮かぶ。
 * 奥の球から順に渡すこと（手前の球が、奥の標志を隠すように）
 */
export const globeVertex = (count: number) => `#version 300 es
precision highp float;
uniform vec4 places[${count}]; uniform vec4 looks[${count}]; uniform vec3 tones[${count}]; uniform vec3 extras[${count}]; uniform vec2 pixels;
out vec2 q; flat out vec4 look; flat out vec3 tone, extra;
void main() {
  q = (vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0) * ${HALO}; vec4 at = places[gl_InstanceID]; look = looks[gl_InstanceID]; tone = tones[gl_InstanceID]; extra = extras[gl_InstanceID];
  gl_Position = vec4(at.xy + q * at.z / pixels, 0.0, 1.0);
}`;
/** look は 絵の番号・濃さ・標志の濃さ・指されている強さ、extra は 景色のずれ・遠さ・景色が届いたか */
export const globeFragment = (emblem: number) => `#version 300 es
precision highp float; precision highp sampler2DArray; in vec2 q; flat in vec4 look; flat in vec3 tone, extra; out vec4 color;
uniform sampler2DArray scenes, emblems;
vec3 inner(vec2 p, float bend) {
  float r = min(length(p), 0.999); vec2 way = p / max(r, 1e-4); float wide = asin(r) / 1.5708 * bend;
  return textureLod(scenes, vec3(0.5 + way.x * wide * 0.4 + extra.x, 0.5 - way.y * wide * 0.5, look.x), 2.4 * r * r * r * r).rgb;
}
void main() {
  float r = length(q), f = fwidth(r), inside = 1.0 - smoothstep(1.0 - f * 1.5, 1.0, r), lit = look.w, far = extra.y;
  vec2 uv = vec2(q.x, -q.y) * 0.5 * ${emblem.toFixed(3)} + 0.5; bool framed = all(greaterThan(uv, vec2(0.0))) && all(lessThan(uv, vec2(1.0)));
  vec4 logo = framed ? texture(emblems, vec3(uv, look.x)) : vec4(0.0); float shade = textureLod(emblems, vec3(clamp(uv, 0.0, 1.0), look.x), 3.8).a;
  // 景色。縁ほど、色がわずかに分かれる
  vec3 glass = mix(vec3(0.012, 0.016, 0.05), tone * 0.12, 0.5 + 0.5 * q.y);
  if (extra.z > 0.0 && inside > 0.0) glass = mix(glass, vec3(inner(q, 1.03).r, inner(q, 1.0).g, inner(q, 0.97).b), extra.z);
  float depth = sqrt(max(0.0, 1.0 - r * r));
  glass *= mix(1.05, 1.4, lit) * (0.45 + 0.55 * depth) * (1.0 - 0.84 * smoothstep(0.0, 0.52, shade)) * (0.8 + 0.2 * smoothstep(0.2, 0.75, r));
  // ガラスの縁と、左上の光の映りこみ、下の縁を回りこむ光
  vec2 toward = q / max(r, 1e-4); float sun = max(0.0, dot(toward, normalize(vec2(-0.6, 0.8)))), under = max(0.0, dot(toward, normalize(vec2(0.5, -0.86))));
  float rim = pow(min(r, 1.0), 14.0); glass += tone * rim * (0.34 + 0.9 * sun * sun + 0.5 * under + 0.8 * lit) + vec3(0.9, 0.95, 1.0) * rim * rim * sun * 0.5;
  glass += vec3(0.85, 0.92, 1.0) * exp(-dot(q - vec2(-0.5, 0.63), q - vec2(-0.5, 0.63)) * 34.0) * 0.3;
  float gone = mix(1.0, 0.5, far); vec3 c = glass * gone; float body = inside * 0.97 * look.y;
  c = c * (1.0 - logo.a * look.z) + logo.rgb * look.z * mix(1.0, 0.68, far);
  float halo = exp(-max(r - 1.0, 0.0) * 6.5) * smoothstep(${HALO}, 1.1, r) * (1.0 - inside) * (0.2 + 0.5 * lit);
  color = vec4(c * body + tone * halo * gone * look.y, body);
}`;
