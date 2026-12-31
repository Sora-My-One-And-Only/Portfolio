import { DoubleSide, FrontSide, ShaderMaterial, type Side } from 'three';
import { SUNLIT } from '../sunlit';
import { ALONG, type Wear } from '../weave';
import { light, SKY } from './light';

/** 結晶のほかの物を照らす光：結晶・月・朝日・手の火。gloss は照りの鋭さ、metal は金物らしさ、open は、影になっていない割合。手前の登場人物は、うしろ姿でも形と色が分かるように、縁の光（rim）を強くし、こちら側からも照らす（fill） */
const LIT = `
const vec3 LOW = normalize(SUN + vec3(0.0, 0.10, 0.0)), BACK = normalize(vec3(-0.62, 0.74, 0.55));
float glint(vec3 n, vec3 v, vec3 to, float sharp) { return pow(max(0.0, dot(n, normalize(v + to))), sharp) * (sharp + 8.0) * 0.04; }
// うすいもの（布・草・羽）を、向こうから透けてくる光
vec3 through(vec3 base, vec3 n, vec3 at) { return base * (vec3(1.05, 0.50, 0.27) * dawn * max(0.0, dot(-n, LOW)) + mix(vec3(0.19, 0.24, 0.41), fire * 0.45, hot * 0.7) * glow * (1.0 - dawn) * max(0.0, dot(-n, normalize(glowAt - at)))); }
vec3 lit(vec3 base, vec3 n, vec3 v, vec3 at, float gloss, float metal, float open, float rim, float fill) {
  vec3 to = glowAt - at; float far = length(to); to /= far;
  vec3 tone = mix(vec3(0.30, 0.58, 0.95), fire, hot * 0.7) * glow * (1.0 - dawn) / (1.0 + far * far * 0.00045), moon = vec3(0.13, 0.19, 0.30) * (1.0 - dawn), day = vec3(1.9, 1.05, 0.55) * dawn, near = vec3(0.20, 0.245, 0.33) * fill * (1.0 - 0.62 * dawn);
  float key = dot(n, to) * 0.5 + 0.5, face = max(0.0, dot(n, v)), skim = pow(1.0 - face, 5.0), sharp = exp2(2.0 + 7.0 * gloss); vec3 dull = base * (1.0 - 0.82 * metal), tint = mix(vec3(0.045), base * 1.25, metal);
  vec3 c = dull * (mix(vec3(0.020, 0.032, 0.056), vec3(0.34, 0.38, 0.46), dawn) * (0.65 + 0.35 * n.y) + tone * key * key * 0.95 * mix(0.45, 1.0, open) + moon * max(0.0, dot(n, MOON)) * open + day * max(0.0, dot(n, LOW) * 0.8 + 0.2) * mix(0.25, 1.0, open) + near * (0.16 + 0.84 * max(0.0, dot(n, BACK) * 0.75 + 0.25)));
  if (gloss > 0.0) {
    vec3 r = reflect(-v, n), room = mix(sky(vec3(r.x, abs(r.y), r.z)) * 1.6 + near * 0.35 * smoothstep(-0.2, 0.7, r.y), studio(r), smoothstep(0.30, 0.75, gloss) * (0.45 + 0.55 * metal));
    c += (tint + (1.0 - tint) * skim * gloss) * (room * (0.12 + 0.88 * gloss) + (tone * glint(n, v, to, sharp) + day * glint(n, v, LOW, sharp)) * open + moon * 1.5 * glint(n, v, MOON, sharp) + near * 1.7 * glint(n, v, BACK, sharp));
  }
  // 向こうから来る光の、縁
  float edge = pow(1.0 - face, 3.0); c += (tone * 0.42 * max(0.0, dot(n, to) * 0.6 + 0.4) + vec3(1.5, 0.85, 0.45) * dawn * max(0.0, dot(n, SUN) * 0.5 + 0.5)) * edge * (0.35 + base) * rim;
  vec3 q = torch - at; float d2 = dot(q, q); vec3 way = q / sqrt(d2);
  return c + (dull * max(0.0, dot(n, way) * 0.6 + 0.4) + tint * glint(n, v, way, sharp) * 0.5) * vec3(1.0, 0.42, 0.12) * torchOn / (0.10 + d2 * 0.55);
}`;

export interface Look {
  side?: Side; /** 角ばった面 */ flat?: boolean;
  /** 頂点の動き（p と n を書き替える GLSL） */ move?: string; /** 頂点の側だけの下ごしらえ */ before?: string; /** 両方の側の uniform など */ head?: string; /** 色の側だけの下ごしらえ */ lib?: string;
  /** 色（base）・向き（n）・照り（gloss・metal）・光（add）・透け（alpha）を書き替える GLSL。vSpot は形の中の場所、vRest は形の中の面の向き */ paint?: string; /** 光を当てたあとの色（c）を書き替える GLSL */ after?: string;
  uniforms?: ShaderMaterial['uniforms']; /** もやの濃さ */ thick?: number; clear?: boolean; rim?: number; fill?: number;
  /** uv に、照りと、金物らしさ＋生地の番号が入っている部品（parts の bit） */ parts?: boolean; /** 崖の上の影を受ける */ shade?: boolean;
  /** 着せる生地・目の細かさ・折りじわの強さ（どちらも float の式。kind で分けられる）・帯の形に貼る場所と生地の番号 */ wear?: Wear; fine?: number | string; crumple?: string; sheet?: [at: string, kind: number];
}
/** 結晶ではないもの（城・崖・うさぎ・狼・ふくろう）の材料 */
export const skin = ({ side = FrontSide, flat = false, move = '', before = '', head = '', lib = '', paint = '', after = '', uniforms = {}, thick = 1, clear = false, rim = 1, fill = 0, parts = false, shade = false, wear: cloth, fine = 1, crumple = '0.0', sheet }: Look = {}) => new ShaderMaterial({
  side, vertexColors: true, transparent: clear, uniforms: { ...light, ...uniforms, ...cloth?.own },
  vertexShader: `uniform float time, dawn; ${head}\n${before}\nvarying vec3 vAt, vN, vTint, vSpot, vRest; varying vec2 vUv;
void main() {
  vec3 p = position, n = normal; vUv = uv; vTint = color; vSpot = position; vRest = normal; mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
    m = modelMatrix * instanceMatrix;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vTint *= instanceColor;
  #endif
  ${move}
  vec4 w = m * vec4(p, 1.0); vAt = w.xyz; vN = mat3(m) * n; gl_Position = projectionMatrix * viewMatrix * w;
}`,
  fragmentShader: `${SKY}\nuniform mediump sampler3D grain;\n${shade ? SUNLIT : ''}\n${LIT}\n${cloth ? `${Object.keys(cloth.own).map(one => `uniform sampler2D ${one};`).join(' ')} uniform mat4 modelMatrix;\n${cloth.head}\n${sheet ? ALONG : ''}` : ''}\n${head}\n${lib}\nvarying vec3 vAt, vN, vTint, vSpot, vRest; varying vec2 vUv;
void main() {
  vec3 n = ${flat ? 'normalize(cross(dFdx(vAt), dFdy(vAt)))' : `normalize(vN)${side === DoubleSide ? ' * (gl_FrontFacing ? 1.0 : -1.0)' : ''}`}, v = normalize(cameraPosition - vAt), base = vTint, add = vec3(0.0);
  float alpha = 1.0, gloss = ${parts ? 'vUv.x' : '0.0'}, metal = ${parts ? 'vUv.y' : '0.0'}, open = ${shade ? 'sunlit(vAt + n * 0.04)' : '1.0'};
  ${cloth ? `vec3 rest = normalize(vRest); int kind = ${sheet ? sheet[1] / 2 : 'int(metal * 0.5 + 0.01)'}; ${sheet ? '' : 'metal -= float(kind) * 2.0;'} float much = 1.0;` : ''}
  ${paint}
  ${cloth ? `{ vec4 diffuseColor = vec4(base, 1.0); vec3 spot = ${sheet ? sheet[0] : `vSpot * ${typeof fine === 'string' ? `(${fine})` : fine.toFixed(2)}`}, face = ${sheet ? 'vec3(0.0, 0.0, 1.0)' : 'rest'}; float crumple = ${crumple}; ${cloth.on} base = diffuseColor.rgb; n = normalize(n + ${sheet ? `along(n, vAt, (${sheet[0]}).xy, matBend.xy)` : 'mat3(modelMatrix) * matBend'}); }` : ''}
  vec3 c = lit(base, n, v, vAt, gloss, metal, open, ${rim.toFixed(1)}, ${fill.toFixed(2)});
  ${after}
  // 縁の光が強すぎると、輪郭が、白い点々にちらつく
  gl_FragColor = vec4(mist(min(c, vec3(mix(5.0, 1.5, dawn))) + add, vAt, ${thick.toFixed(2)}), alpha);
}`,
});

/** 崖の上の 1 羽と 1 匹、柱の先のふくろう：うしろ姿なので、縁と、こちら側の光を強くする */
export const NEAR = { rim: 3.2, fill: 1.5, thick: 0.4 } as const;
