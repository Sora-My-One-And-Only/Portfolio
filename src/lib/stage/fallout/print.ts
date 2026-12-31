import { Color, DoubleSide, GLSL3, HalfFloatType, LinearFilter, NearestFilter, ShaderMaterial, Vector3, WebGLRenderTarget } from 'three';

/** 広告に刷るインキ。5 色と、墨だけで刷る */
export const INK = { cream: '#f4e8c8', sky: '#9acbca', mustard: '#e3a92f', tomato: '#d5452c', mint: '#93cdb4', blue: '#3f78a6', brown: '#8a5a34', grey: '#b9b7a4', white: '#fbf6e6', pink: '#eda08a', dark: '#2b2422', green: '#6f9a55', navy: '#2c5064' } as const;
/** 光の来る向き。広告の絵も、ほんとうの景色も、同じ所から照らす（破れ目の左右で、陰がずれないように） */
export const SUN = new Vector3(0.46, 0.62, 0.64).normalize();
/** 広告の絵の材料が、いっしょに使う値 */
export const press = { sun: { value: SUN }, far: { value: 40 } };

/**
 * 広告の絵の材料：陰は 2 段だけの、平らな色。墨の線は、ここでは引かない。
 * 色と、面の向き・遠さを、2 枚に書き分けておき、紙に刷るとき（paper.ts）に、境目へ墨を引く。
 * paint：色 tint と照り gloss を直す GLSL。使えるもの：vSpot（形の中の場所）・vStuff（uv）
 */
export function printed({ paint = '', head = '', sheet = false }: { paint?: string; head?: string; sheet?: boolean } = {}) {
  return new ShaderMaterial({
    glslVersion: GLSL3, vertexColors: true, side: DoubleSide, uniforms: press,
    vertexShader: `varying vec3 vTint, vTurn, vSpot, vWorld; varying vec2 vStuff; varying float vDeep;
void main() { vec4 at = vec4(position, 1.0); vec3 n = normal;
#ifdef USE_INSTANCING
  at = instanceMatrix * at; n = mat3(instanceMatrix) * n;
#endif
#ifdef USE_COLOR
  vTint = color;
#else
  vTint = vec3(1.0);
#endif
#ifdef USE_INSTANCING_COLOR
  vTint *= instanceColor;
#endif
  vSpot = position; vStuff = uv; vWorld = (modelMatrix * at).xyz; vTurn = mat3(modelMatrix) * n; vec4 seen = viewMatrix * vec4(vWorld, 1.0); vDeep = -seen.z; gl_Position = projectionMatrix * seen; }`,
    fragmentShader: `layout(location = 0) out vec4 tone0; layout(location = 1) out vec4 tone1; uniform vec3 sun; uniform float far; varying vec3 vTint, vTurn, vSpot, vWorld; varying vec2 vStuff; varying float vDeep; ${head}
void main() { vec3 tint = vTint; float gloss = ${sheet ? '0.1' : 'vStuff.x'}; { ${paint} }
  vec3 n = normalize(vTurn) * (gl_FrontFacing ? 1.0 : -1.0), v = normalize(cameraPosition - vWorld); float lit = dot(n, sun), soft = fwidth(lit) + 0.004, tone = smoothstep(-soft, soft, lit - 0.06), spark = dot(n, normalize(v + sun)), wide = gloss > 0.7 ? 0.965 : 0.988, glint = gloss > 0.5 ? smoothstep(wide - fwidth(spark) - 0.002, wide + fwidth(spark) + 0.002, spark) : 0.0;
  vec3 seen = normalize(mat3(viewMatrix) * n); tone0 = vec4(pow(max(tint, 0.0), vec3(1.0 / 2.2)), 1.0); tone1 = vec4(tone * 0.5 + glint * 0.5, seen.xy * 0.5 + 0.5, clamp(sqrt(vDeep / far), 0.0, 1.0)); }`,
  });
}
/** 広告の絵を書き分けておく 2 枚 */
export const plate = () => { const one = new WebGLRenderTarget(4, 4, { count: 2, type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter }); one.textures[1].minFilter = one.textures[1].magFilter = NearestFilter; return one; };
/** 画面の色（#…）のまま、シェーダーへ渡す */
export const inked = (hex: string) => { const c = new Color(hex).convertLinearToSRGB(); return [c.r, c.g, c.b] as [number, number, number]; };
