/** むらの表の、1 辺の升の数 */
const LATTICE = 256;

/** むら（noise と fbm）だけ。景色の上に重ねる絵のシェーダーでも使う */
export const NOISE = `uniform sampler2D lattice;
/** むら。計算で作ると、シェーダーの組み立てに何秒もかかるので、乱数の表を 1 回引いて済ませる */
float noise(vec2 p) { vec2 i = floor(p), f = p - i; return textureLod(lattice, (i + f * f * (3.0 - 2.0 * f) + 0.5) / ${LATTICE}.0, 0.0).r; }
float fbm(vec2 p) {
  const mat2 M = mat2(1.6, 1.2, -1.2, 1.6);
  float v = noise(p) * 0.5; p = M * p;
  v += noise(p) * 0.25; p = M * p;
  v += noise(p) * 0.125; p = M * p;
  return (v + noise(p) * 0.0625) / 0.9375;
}
`;

/** どの世界の景色のシェーダーも、これで始める。uv は左下が 0。chapter は、いまいる章（表紙が 0、お礼が 5） */
export const SCENE_HEAD = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform float clock, aspect, pixel, chapter;
const float PI = 3.14159265, TAU = 6.2831853;
${NOISE}float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 hash3(float n) { return fract(sin(vec3(n * 91.7, n * 47.3 + 1.7, n * 73.1 + 4.1)) * vec3(43758.5, 22578.1, 19642.3)); }
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float line(float d, float w) { return smoothstep(w + pixel, w - pixel, abs(d)); }
/** 章 from から to へ進む間に、0 から 1 へ */
float part(float from, float to) { return smoothstep(from, to, chapter); }
`;

/** 画面の点。真ん中が 0、高さの半分が 1 */
export const POINT = 'vec2 p = (uv * 2.0 - 1.0) * vec2(aspect, 1.0);';

/**
 * 景色を画面の大きさに広げて、明るい所をにじませる。
 * glow はにじみの強さ、corner は四隅の暗さ。more には、そのあとに重ねるもの（c を書き換える GLSL）、needs には、そのための関数や uniform を書く
 */
export const finishOf = ({ glow = 0, corner = 0, needs = '', more = '' }: { glow?: number; corner?: number; needs?: string; more?: string }) => `${SCENE_HEAD}
uniform sampler2D view;
${needs}
void main() {
  vec3 c = texture(view, uv).rgb;
  ${glow ? `vec3 wide = textureLod(view, uv, 3.0).rgb * 0.3 + textureLod(view, uv, 5.0).rgb * 0.42 + textureLod(view, uv, 6.5).rgb * 0.35;
  c += wide * wide * ${glow.toFixed(3)};` : ''}
  ${more}
  ${corner ? `c *= 1.0 - ${corner.toFixed(3)} * pow(length(uv - 0.5) * 1.3, 3.0);` : ''}
  // 見えないほどのゆらぎ。なめらかな濃淡が、縞に見えないようにする
  c += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  color = vec4(c, 1.0);
}`;


const numbers = () => new Float32Array(LATTICE * LATTICE).map(() => Math.random());
/** 乱数の表と、シェーダーの noise と同じ値を返す計算。景色のむらの上に、物を置きたいときに使う（y は整数だけ） */
export function sharedNoise() {
  const grid = numbers(), at = (x: number, y: number) => grid[(y & (LATTICE - 1)) * LATTICE + (x & (LATTICE - 1))];
  return { grid, noise(x: number, y: number) { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return at(i, y) * (1 - k) + at(i + 1, y) * k; } };
}

/** noise と fbm が引く、乱数の表。景色の load で、かならず一緒に渡す */
export function lattice(gl: WebGL2RenderingContext, grid = numbers()) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  // 8 ビットだと、引き伸ばしたときに濃淡が段になる
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, LATTICE, LATTICE, 0, gl.RED, gl.FLOAT, grid);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  return texture;
}

/** 絵を使わない景色の load */
export const bare = async (gl: WebGL2RenderingContext) => ({ lattice: lattice(gl) });
