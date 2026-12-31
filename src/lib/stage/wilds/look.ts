import { Color, DoubleSide, FrontSide, Matrix4, ShaderMaterial, type Side, type Texture, Vector3, Vector4 } from 'three';
import { cloudy } from '../noise';
import { SUNLIT } from '../sunlit';
import { ALONG, type Wear } from '../weave';
import type { Clad } from './clad';

export { SUNLIT };
const tone = (hex = '#000') => ({ value: new Color(hex) });
/** どの材料も、同じ光と空気と風を使う。値は season が、土地の季節に合わせて入れ替える */
export const light = {
  time: { value: 0 }, /** 露出 */ glare: { value: 1 }, /** 遠くの章へ一気に飛ぶときに、画面をおおう砂ぼこり */ veil: { value: 0 },
  sunWay: { value: new Vector3(0, 1, 0) }, sunTone: tone(), skyTone: tone(), floorTone: tone(), hazeTone: tone(), hazeSun: tone(),
  /** 1 m あたりの濃さ・高い所で薄まる速さ・いちばん濃いとき・太陽のまわりの集まり方 */
  hazeKey: { value: new Vector4(0.004, 0.02, 1, 5) },
  /** 風：横の強さ（右が正）・奥行きの強さ・これまでに吹いた長さ（草の波は、これに乗って進む） */
  wind: { value: new Vector3(-0.4, 0, 0) },
  /** 近くの明かり（場所と強さ）。0 は焚き火、1 は信号弾 */
  lamps: { value: [new Vector4(0, -99, 0, 0), new Vector4(0, -99, 0, 0)] }, lampTones: { value: [new Color('#ff8b32'), new Color('#ff3d2e')] },
  /** 雷：光ってくる向きと、いまの強さ */
  bolt: { value: new Vector4(0, 0.4, -0.9, 0) },
  /** 大きな獣の足もとの陰り（x・z・半径・濃さ） */
  blobs: { value: Array.from({ length: 8 }, () => new Vector4(0, 0, 1, 0)) },
  shadeMap: { value: null as Texture | null }, shadeView: { value: new Matrix4() }, shadeOn: { value: 0 }, grain: { value: cloudy() },
};
/** 遠くのものは、砂ぼこりの色に溶ける。太陽のほうは、日の色に */
export const AIR = `
uniform vec3 sunWay, sunTone, skyTone, floorTone, hazeTone, hazeSun, wind; uniform vec4 hazeKey, bolt; uniform float time, glare, veil;
vec3 air(vec3 c, vec3 at) {
  vec3 way = at - cameraPosition; float far = length(way); way /= far;
  float low = exp(-max(0.0, at.y - 6.0) * hazeKey.y), k = hazeKey.z * (1.0 - exp(-pow(far * hazeKey.x, 1.25) * mix(0.35, 1.0, low)));
  return mix(c, mix(hazeTone, hazeSun, pow(max(0.0, dot(way, sunWay)), hazeKey.w)) * (1.0 + 1.4 * bolt.w * max(0.0, dot(way, bolt.xyz))), k);
}
vec4 show(vec3 c) { c = max(mix(c, hazeSun * 0.8, veil) * glare, 0.0); return vec4(clamp(c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0), 1.0); }`;
/** 草原を渡る風。草も、布も、毛も、同じ波で揺れる */
export const WIND = `
float swell(vec2 p) { float a = p.x * 0.93 + p.y * 0.30 - wind.z; return 0.5 + 0.5 * sin(a * 0.20 + 1.6 * sin(p.y * 0.075 + a * 0.021) + 0.7 * sin(a * 0.063)); }
vec2 gust(vec2 p) { float w = swell(p); return wind.xy * (0.35 + 1.05 * w * w) + 0.045 * vec2(sin(time * 2.3 + p.x * 1.7 + p.y), cos(time * 1.9 + p.y * 1.3)); }`;
/** 升目の角が見えない、なめらかなもや（p は、絵の 1 回りを 1 とする）。grain を、先に宣言しておく */
export const SOFT = `
float soft(vec3 p) { p = p * 32.0 - 0.5; vec3 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); return texture(grain, (i + f + 0.5) / 32.0).r; }
`;
/** 日・空・地面の照り返し・火・雷。gloss は照りの鋭さ、metal は金物らしさ（どちらも 0〜1） */
export const LIT = `
uniform vec4 lamps[2]; uniform vec3 lampTones[2]; uniform vec4 blobs[8]; uniform mediump sampler3D grain;
float n3(vec3 p) { return texture(grain, p / 32.0).r; }
${SOFT}float blot(vec2 p) { float k = 1.0; for (int i = 0; i < 8; i++) { vec2 d = (p - blobs[i].xy) / blobs[i].z; k *= 1.0 - blobs[i].w * exp(-dot(d, d) * 1.5); } return k; }
vec3 lit(vec3 base, vec3 n, vec3 at, float sun, float gloss, float metal) {
  vec3 v = normalize(cameraPosition - at), h = normalize(v + sunWay), r = reflect(-v, n), tint = mix(vec3(0.045), base * 1.15, metal);
  float up = n.y * 0.5 + 0.5, face = max(0.0, dot(n, v)), f = pow(1.0 - face, 5.0), sharp = exp2(2.0 + 7.0 * gloss);
  vec3 c = base * (1.0 - 0.78 * metal) * (sunTone * max(0.0, (dot(n, sunWay) + 0.10) / 1.10) * sun + mix(floorTone, skyTone, up * up * (3.0 - 2.0 * up)) + vec3(0.60, 0.58, 1.0) * bolt.w * (0.25 + 0.75 * max(0.0, dot(n, bolt.xyz))));
  c += (tint + (1.0 - tint) * f * gloss) * (sunTone * sun * pow(max(0.0, dot(n, h)), sharp) * (sharp + 8.0) * 0.045 + mix(floorTone, skyTone * 1.5, smoothstep(-0.25, 0.55, r.y + 0.1)) * (0.15 + 0.85 * gloss));
  c += base * sunTone * pow(1.0 - face, 3.0) * max(0.0, dot(-v, sunWay)) * 0.9 * sun;
  for (int i = 0; i < 2; i++) { vec3 to = lamps[i].xyz - at; c += base * lampTones[i] * lamps[i].w * (0.22 + 0.78 * max(0.0, dot(n, normalize(to)))) / (0.5 + dot(to, to)); }
  return c;
}`;
/** 三方向から貼る（向きの付いていない岩や地面に、伸びずに質感を着せる） */
export const TRI = `
vec3 tri(sampler2D t, vec3 p, vec3 w) { return texture2D(t, p.zy).rgb * w.x + texture2D(t, p.xz).rgb * w.y + texture2D(t, p.xy).rgb * w.z; }
vec3 bumped(sampler2D t, vec3 p, vec3 n, vec3 w, float k) { vec2 a = texture2D(t, p.zy).xy * 2.0 - 1.0, b = texture2D(t, p.xz).xy * 2.0 - 1.0, c = texture2D(t, p.xy).xy * 2.0 - 1.0; return normalize(n + k * (vec3(0.0, a.y, a.x) * w.x + vec3(b.x, 0.0, b.y) * w.y + vec3(c.x, c.y, 0.0) * w.z)); }`;

interface Look {
  side?: Side; /** 頂点の動き（p と n を書き替える GLSL） */ sway?: string; /** 頂点の側だけの下ごしらえ */ before?: string; /** 両方の側の uniform など */ head?: string; /** 色の側だけの下ごしらえ */ lib?: string;
  /** 色（base）・照り（gloss・metal）・向き（n）を書き替える GLSL。at・vSpot・vUv・sun が使える */
  paint?: string; /** 空気の前に、光（c）へ足すもの */ glow?: string; /** 汚れ・色むらの強さ */ dirt?: number; uniforms?: ShaderMaterial['uniforms']; clear?: boolean;
  /** 着せる生地（部品の metal に足した番号で決まる）・生地の目の細かさ・折りじわの強さ（float の式）・帯の形に貼る場所と生地の番号 */ wear?: Wear; fine?: number; crumple?: string; sheet?: [at: string, kind: number];
  /** 着せる絵（木・樹皮・岩）。番号は clad の GRAIN */ clad?: Clad;
}
/** ふつうの物の材料。頂点の色を使い、uv には（照り・金物らしさ）を入れておく */
export const stuff = ({ side = FrontSide, sway = '', before = '', head = '', lib = '', paint = '', glow = '', dirt = 0.3, uniforms = {}, clear = false, wear: cloth, fine = 1, crumple = '0.0', sheet, clad: skins }: Look = {}) => new ShaderMaterial({
  side, vertexColors: true, uniforms: { ...light, ...uniforms, ...cloth?.own, ...skins?.own }, transparent: clear, depthWrite: !clear,
  vertexShader: `uniform float time; uniform vec3 wind; ${head}${WIND}${before}\nvarying vec3 vAt, vN, vTint, vSpot, vRest; varying vec2 vUv; ${skins ? 'flat varying vec3 vPlank;' : ''}
    void main() {
      vec3 p = position, n = normal; mat4 m = modelMatrix; vSpot = position; vRest = normal; vTint = color; vUv = uv; ${skins ? 'vPlank = fract(uv.x * vec3(791.9, 538.1, 357.1));' : ''}
      #ifdef USE_INSTANCING
        m = modelMatrix * instanceMatrix;
      #endif
      ${sway}
      vec4 w = m * vec4(p, 1.0); vAt = w.xyz; vN = mat3(m) * n;
      #ifdef USE_INSTANCING_COLOR
        vTint *= instanceColor;
      #endif
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: `${AIR}${SUNLIT}${LIT}${WIND}${TRI}${cloth ? `${Object.keys(cloth.own).map(one => `uniform sampler2D ${one};`).join(' ')}\n${cloth.head}\n${sheet ? ALONG : ''}` : ''}${cloth || skins ? 'uniform mat4 modelMatrix;' : ''}${skins?.head ?? ''}${head}${lib}\nvarying vec3 vAt, vN, vTint, vSpot, vRest; varying vec2 vUv;
    void main() {
      vec3 at = vAt, base = vTint, n = ${side === DoubleSide ? 'normalize(gl_FrontFacing ? vN : -vN)' : 'normalize(vN)'}; float gloss = vUv.x, metal = vUv.y, clear = 1.0, sun = sunlit(at + n * 0.03);
      float g = 0.6 * n3(vSpot * 9.0) + 0.4 * n3(vSpot * 31.0 + 7.0); base *= 1.0 + ${dirt.toFixed(2)} * (g - 0.5) * 2.0; gloss *= 0.75 + 0.5 * g;
      ${cloth || skins ? `vec3 rest = normalize(vRest); int kind = ${sheet ? sheet[1] / 2 : 'int(metal * 0.5 + 0.01)'}; ${sheet ? '' : 'metal -= float(kind) * 2.0;'} float much = 1.0;` : ''}
      ${paint}
      ${skins?.on ?? ''}
      ${cloth ? `{ vec4 diffuseColor = vec4(base, 1.0); vec3 spot = ${sheet ? sheet[0] : `vSpot * ${fine.toFixed(2)}`}, face = ${sheet ? 'vec3(0.0, 0.0, 1.0)' : 'rest'}; float crumple = ${crumple}; ${cloth.on} base = diffuseColor.rgb; n = normalize(n + ${sheet ? `along(n, at, (${sheet[0]}).xy, matBend.xy)` : 'mat3(modelMatrix) * matBend'}); }` : ''}
      vec3 c = lit(base, n, at, sun, gloss, metal);
      ${glow}
      gl_FragColor = show(air(c, at)); gl_FragColor.a = clear;
      #include <colorspace_fragment>
    }`,
});
