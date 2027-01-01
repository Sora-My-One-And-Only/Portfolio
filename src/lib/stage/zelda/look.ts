import { Color, DoubleSide, FrontSide, Matrix4, ShaderMaterial, type Side, type Texture, Vector3, Vector4 } from 'three';
import { SUNLIT } from '../sunlit';

export { SUNLIT };

/** どの材料も、同じ光と空気を使う。値は time が、章の時刻に合わせて入れ替える */
export const light = {
  time: { value: 0 }, sunWay: { value: new Vector3(0, 1, 0) }, sunTone: { value: new Color() }, shadeTone: { value: new Color() }, skyTone: { value: new Color() },
  hazeCool: { value: new Color() }, hazeWarm: { value: new Color() }, hazeKey: { value: new Vector4(0.001, 0.004, 1, 6) },
  /** 磁力を使っている間、鉄のほかは、暗く沈む */
  pull: { value: 0 },
  /** 遠くの章へ一気に移るとき、画面ごと、濃い青に沈めて、その間に場所を替える */
  veil: { value: 0 },
  /** たき火の場所（xyz）と強さ（w） */
  fire: { value: new Vector4(0, -99, 0, 0) },
  /** 太陽から見た、いちばん手前までの深さ。影は、ここから読む */
  shadeMap: { value: null as Texture | null }, shadeView: { value: new Matrix4() }, shadeOn: { value: 0 },
};
/** 遠くのものは、空気の色に溶けていく。太陽のほうは、暖かい色に */
export const AIR = `
uniform vec3 sunWay, sunTone, shadeTone, skyTone, hazeCool, hazeWarm; uniform vec4 hazeKey; uniform float time, pull, veil;
vec3 sink(vec3 c) { float l = dot(c, vec3(0.3, 0.55, 0.15)); return mix(mix(c, vec3(0.066, 0.021, 0.034) * (0.30 + 2.5 * l) + c * 0.07, pull), vec3(0.006, 0.030, 0.042), veil); }
vec3 air(vec3 c, vec3 at) {
  vec3 way = at - cameraPosition; float far = length(way); way /= far;
  float low = exp(-max(0.0, at.y - 12.0) * hazeKey.y), k = min(hazeKey.z, 1.0 - exp(-pow(far * hazeKey.x, 1.18) * mix(0.42, 1.0, low)));
  return sink(mix(c, mix(hazeCool, hazeWarm, pow(max(0.0, dot(way, sunWay)), hazeKey.w)), k));
}`;
/** 明るい所と陰の、2 段。陰は、空の色を受けて青い */
export const SHADE = `
uniform vec4 fire;
vec3 shaded(vec3 base, vec3 n, vec3 at, float soft, float sun) {
  float d = dot(n, sunWay), lit = smoothstep(0.08 - soft, 0.08 + soft, d) * sun;
  vec3 v = normalize(cameraPosition - at);
  vec3 c = base * (mix(shadeTone, sunTone, lit) + skyTone * (0.25 + 0.35 * n.y));
  return c + sunTone * base * pow(1.0 - max(0.0, dot(n, v)), 3.0) * smoothstep(-0.2, 0.7, dot(n, sunWay) + 0.35) * 0.55 * (0.35 + 0.65 * sun)
    + base * vec3(1.0, 0.40, 0.11) * fire.w * (0.30 + 0.70 * max(0.0, dot(n, normalize(fire.xyz - at)))) / (1.0 + 0.32 * dot(fire.xyz - at, fire.xyz - at));
}`;

export interface Look { flat?: boolean; side?: Side; /** 縁のやわらかさ */ soft?: number; /** 頂点の動き（p を書き替える GLSL） */ sway?: string; /** 色の足し引き（c を書き替える GLSL。at・n・vUv・base が使える） */ paint?: string; /** 光る色など、空気のあとに足すもの */ glow?: string; uniforms?: ShaderMaterial['uniforms']; /** 頂点と色の、両方のシェーダーの前に足すもの・色のほうだけに足すもの */ head?: string; lib?: string; metal?: boolean; /** 影の届かない、遠くのもの。影を読む手間を省く */ open?: boolean }
/** 手で塗ったような、2 段の明暗の材料。頂点の色を使う */
export const toon = ({ flat, side = FrontSide, soft = 0.09, sway = '', paint = '', glow = '', uniforms = {}, head = '', lib = '', metal, open }: Look = {}) => new ShaderMaterial({
  side, vertexColors: true, uniforms: { ...light, ...uniforms },
  vertexShader: `uniform float time; ${head}\nvarying vec3 vAt, vN, vTint, vSpot; varying vec2 vUv;
    void main() {
      vec3 p = position, n = normal; mat4 m = modelMatrix; vSpot = position;
      #ifdef USE_INSTANCING
        m = modelMatrix * instanceMatrix;
      #endif
      ${sway}
      vec4 w = m * vec4(p, 1.0); vAt = w.xyz; vN = mat3(m) * n; vTint = color.rgb; vUv = uv;
      #ifdef USE_INSTANCING_COLOR
        vTint *= instanceColor;
      #endif
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: `${AIR}${SUNLIT}${SHADE}${head}${lib}\nvarying vec3 vAt, vN, vTint, vSpot; varying vec2 vUv;
    void main() {
      vec3 at = vAt, base = vTint, n = ${flat ? 'normalize(cross(dFdx(vAt), dFdy(vAt)))' : side === DoubleSide ? 'normalize(gl_FrontFacing ? vN : -vN)' : 'normalize(vN)'};
      ${paint}
      vec3 c = shaded(base, n, at, ${soft.toFixed(3)}, ${open ? '1.0' : 'sunlit(at + n * 0.03)'});
      ${metal ? 'vec3 keep = c;' : ''}
      c = air(c, at);
      ${metal ? 'c = mix(c, keep * 0.7 + vec3(0.62, 0.05, 0.20) * (0.30 + 0.9 * pow(1.0 - abs(dot(n, normalize(cameraPosition - at))), 2.0)), pull);' : ''}
      ${glow}
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
});

/** うさぎと、うさぎの持ち物は、どの章でも主役。日陰でも布の色が分かるように、少しだけ自分で明るい。磁力で沈む世界でも、ひとりだけ見える */
export const OWN = 'c += base * vec3(0.20, 0.155, 0.11) * (1.0 - pull) * (1.0 - veil); c = mix(c, base * (0.42 + 0.50 * smoothstep(-0.6, 1.1, n.y + 0.5 * n.x)) * vec3(1.0, 0.90, 0.88), pull * 0.72);';
