import { Color, DoubleSide, FrontSide, Matrix4, ShaderMaterial, type Side, type Texture, Vector2, Vector3, type Vector3Tuple, Vector4 } from 'three';
import { cloudy } from '../noise';
import { STRIPS } from '../strips';
import { SUNLIT } from '../sunlit';
import { ALONG, type Wear } from '../weave';
import type { Surface } from './surfaces';

/** どの部屋も同じもの。値は world が、毎コマ入れ替える */
export const light = {
  time: { value: 0 }, /** 露出 */ glare: { value: 1 }, /** 遠くの章へ一気に飛ぶときの、暗がり */ veil: { value: 0 }, grain: { value: cloudy() },
  sunWay: { value: new Vector3(0, 1, 0) }, shadeMap: { value: null as Texture | null }, shadeView: { value: new Matrix4() }, shadeOn: { value: 0 },
};
/** 部屋 1 つ分の光。どの部屋にも、光の入る面（gate）が 1 つだけあり、その開いている所の絵（mask の白い所）を通った日だけが、床にも、壁にも、空気にも当たる */
export const den = (blank: Texture) => ({
  /** 光の入る面：真ん中・横の向き・大きさ */ gateO: { value: new Vector3() }, gateU: { value: new Vector3(1, 0, 0) }, gateSize: { value: new Vector2(3, 3) }, mask: { value: blank },
  /** 日の来るほう・色・開いている割合 */ toSun: { value: new Vector3(0.08, 0.36, -0.93).normalize() }, sunTone: { value: new Color() }, open: { value: 0 },
  /** 影の中の、青い明るさ・空気の濃さ・影の地図を使うか */ cool: { value: new Color() }, mist: { value: 0.05 }, shaded: { value: 0 },
  /** 部屋の大きさ：横の半分・高さ・奥と手前の z。隅の陰りに使う */ box: { value: new Vector4(4.2, 3.1, -10, 0) },
  lamps: { value: [new Vector4(0, -99, 0, 0), new Vector4(0, -99, 0, 0)] }, lampTones: { value: [new Color('#ffb066'), new Color('#9fc4e0')] },
  /** 足もとの陰り（x・z・半径・濃さ） */ blobs: { value: Array.from({ length: 4 }, () => new Vector4(0, 0, 1, 0)) },
});
export type Den = ReturnType<typeof den>;

export const AIR = `
uniform vec3 gateO, gateU, toSun, sunTone, cool; uniform vec2 gateSize; uniform float open, mist, shaded, time, glare, veil; uniform vec4 box; uniform sampler2D mask;
/** その場所から、日のほうへたどって、光の入る面のどこに出るか（xy は 0〜1、z は、そこまでの道のり） */
vec3 onto(vec3 p) { vec3 n = vec3(-gateU.z, 0.0, gateU.x); float t = dot(gateO - p, n) / dot(toSun, n); vec3 q = p + toSun * t - gateO; return vec3(dot(q, gateU) / gateSize.x + 0.5, q.y / gateSize.y + 0.5, t); }
float through(vec3 p) { vec3 g = onto(p); if (g.z < 0.01 || max(abs(g.x - 0.5), abs(g.y - 0.5)) > 0.5) return 0.0; return textureLod(mask, g.xy, log2(1.0 + g.z * 0.010 * 512.0 / abs(gateSize.x))).r; }
/** 目から、その場所までの間に、日の当たっている空気が、どれだけあるか。たどる道は、面の上ではまっすぐな線になるので、細長い読み取り（異方性）で、まとめて読む */
float shafts(vec3 a, vec3 b) {
  vec3 g0 = onto(a), g1 = onto(b); vec2 d = (g1.xy - g0.xy) / 5.0, side = normalize(vec2(-d.y, d.x) + 1e-5) * 0.0036; float sum = 0.0;
  for (int i = 0; i < 5; i++) { vec3 g = mix(g0, g1, (float(i) + 0.5) / 5.0); if (g.z > 0.0) sum += textureGrad(mask, g.xy, d, side).r * exp(-g.z * 0.20); }
  return sum * 0.2 * distance(a, b);
}
vec3 air(vec3 c, vec3 at) {
  vec3 way = at - cameraPosition; float far = length(way); way /= far; float fore = max(0.0, dot(way, toSun));
  if (open > 0.0004) c = c * exp(-far * mist * 0.3) + sunTone * shafts(cameraPosition, at) * mist * (0.45 + 1.9 * fore * fore * fore);
  return c + cool * (1.0 - exp(-far * 0.035));
}
/** 明るさをまるめる。色ごとにまるめると、だいだい色が黄色へ転ぶので、いちばん明るい色に合わせてまるめたものと混ぜる */
vec3 film(vec3 c) { return clamp(c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0); }
vec4 show(vec3 c) { c = max(c * glare * (1.0 - veil), 0.0); float m = max(max(c.r, c.g), max(c.b, 1e-4)); return vec4(mix(film(c), c * film(vec3(m)).r / m, 0.62), 1.0); }`;

/** 日・開いた所からの照り返し・床に落ちた光の照り返し・明かり。gloss は照り、metal は金物らしさ（どちらも 0〜1） */
export const LIT = `
uniform vec4 lamps[2]; uniform vec3 lampTones[2]; uniform vec4 blobs[4]; uniform mediump sampler3D grain;
float n3(vec3 p) { return texture(grain, p / 32.0).r; }
float soft(vec3 p) { p = p * 32.0 - 0.5; vec3 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); return texture(grain, (i + f + 0.5) / 32.0).r; }
float blot(vec2 p) { float k = 1.0; for (int i = 0; i < 4; i++) { vec2 d = (p - blobs[i].xy) / blobs[i].z; k *= 1.0 - blobs[i].w * exp(-dot(d, d) * 1.6); } return k; }
float nook(vec3 p, vec3 n) {
  float k = 1.0 - 0.45 * exp(-max(0.0, box.x - abs(p.x)) * 2.4) * (1.0 - abs(n.x)); k *= 1.0 - 0.55 * exp(-max(0.0, p.y) * 2.8) * (1.0 - abs(n.y)); k *= 1.0 - 0.45 * exp(-max(0.0, box.y - p.y) * 2.4) * (1.0 - abs(n.y));
  k *= 1.0 - 0.45 * exp(-max(0.0, min(p.z - box.z, box.w - p.z)) * 2.4) * (1.0 - abs(n.z)); return n.y > 0.9 && p.y < 0.06 ? k * blot(p.xz) : k;
}
vec3 lit(vec3 base, vec3 n, vec3 at, float gloss, float metal) {
  vec3 v = normalize(cameraPosition - at), r = reflect(-v, n), gn = vec3(-gateU.z, 0.0, gateU.x), to = gateO - at, tint = mix(vec3(0.045), base * 1.15, metal), body = base * (1.0 - 0.75 * metal);
  float face = max(0.0, dot(n, v)), f = pow(1.0 - face, 5.0), area = abs(gateSize.x) * gateSize.y * open, d2 = dot(to, to), dim = nook(at, n), sun = open > 0.0004 ? through(at + n * 0.03) : 0.0; if (shaded > 0.5 && sun > 0.0) sun *= sunlit(at + n * 0.03);
  vec3 w = to / sqrt(d2), foot = gateO - toSun * min(gateO.y / max(toSun.y, 0.14), 7.0); foot.y = 0.05; vec3 tf = foot - at; float f2 = dot(tf, tf);
  float gate = area * max(0.0, 0.12 + 0.88 * dot(n, w)) * max(0.0, -dot(w, gn)) / (d2 + area + 0.3), bounce = area * max(0.0, 0.22 + 0.78 * dot(n, tf / sqrt(f2))) / (f2 + 1.6);
  vec3 c = body * (sunTone * (max(0.0, dot(n, toSun)) * sun + (0.13 * gate + 0.075 * bounce * vec3(1.0, 0.74, 0.5)) * dim) + cool * (0.70 + 0.30 * n.y) * dim), F = tint + (1.0 - tint) * f * gloss;
  // 磨かれた床や金物には、開いた所そのものが映る
  float rz = dot(r, gn); if (rz < -0.02 && open > 0.0004) { float t = dot(to, gn) / rz; vec3 q = at + r * t - gateO; vec2 uv = vec2(dot(q, gateU) / gateSize.x, q.y / gateSize.y) + 0.5, e = smoothstep(vec2(0.5), vec2(0.42), abs(uv - 0.5)); c += F * sunTone * textureLod(mask, uv, 1.0 + 5.5 * (1.0 - gloss) + 0.2 * t).r * e.x * e.y * (0.12 + 0.9 * gloss) * dim; }
  c += F * cool * (0.6 + 2.4 * gloss) * smoothstep(-0.3, 0.7, r.y + 0.3) * dim;
  float sharp = exp2(2.0 + 7.0 * gloss); for (int i = 0; i < 2; i++) { if (lamps[i].w <= 0.0) continue; vec3 l = lamps[i].xyz - at; float ld = dot(l, l); l /= sqrt(ld); c += lampTones[i] * lamps[i].w / (0.4 + ld) * (body * (0.10 + 0.90 * max(0.0, dot(n, l))) * mix(1.0, dim, 0.7) + F * pow(max(0.0, dot(n, normalize(v + l))), sharp) * (sharp + 8.0) * 0.045); }
  return c;
}`;
/** 升目ごとの、いつも同じ乱数（0〜1）。れんが・床板・塗りだれの、1 つずつの違いに使う */
export const DICE = `
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 h3(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }`;

/** 色を、光の強さに直して、GLSL の 3 つの数に */
export const tone = (hex: string) => { const v = Number.parseInt(hex.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255].map(one => ((one / 255) ** 2.2).toFixed(4)).join(', '); };
/** 腰の高さで塗り分けた壁（stuff の paint に入れる）。up は、部品に付けた色と同じ、上の色。low は、下の色。境目に、細い線が 1 本入る */
export const coat = (up: string, low: string, at = 1.02) => `{ float d6 = vSpot.y - ${at.toFixed(2)}, w6 = max(0.0015, fwidth(vSpot.y)); base *= mix(vec3(${tone(low)}) / vec3(${tone(up)}), vec3(1.0), smoothstep(-w6, w6, d6)); base *= 1.0 - 0.5 * smoothstep(0.006 + w6, 0.006 - w6, abs(d6)); }`;

/** 材質の絵を、uniform に */
const dressed = (skin: Surface) => ({ art: { value: skin.art }, ...skin.mat ? { mat: { value: skin.mat } } : { nor: { value: skin.nor }, orm: { value: skin.orm } } });
/** 材質を着せる GLSL。部品の面は、どれも平らなので、いちばん向いている 1 方向からだけ貼る（3 方向から貼って混ぜるより、読む回数が 3 分の 1 で済み、ぼけない） */
const skinned = (skin: Surface, size: number, bump: number, lay: boolean) => `{ vec3 q3 = ${lay ? 'vLay' : 'vSpot'} / ${size.toFixed(2)}, d3 = abs(${lay ? 'vWay' : 'rest'}); bool bx = d3.x > 0.708, by = d3.y > 0.708; vec2 q2 = bx ? q3.zy : by ? q3.xz : q3.xy; vec3 a3 = texture2D(art, q2).rgb * ${skin.gain.toFixed(3)}, o3 = texture2D(${skin.mat ? 'mat' : 'orm'}, q2).rgb; vec2 t3 = ${skin.mat ? 'o3.rg' : 'texture2D(nor, q2).rg'} * 2.0 - 1.0; high = o3.b; raw = a3;
        base *= mix(vec3(dot(a3, vec3(0.30, 0.55, 0.15))), a3, ${skin.keep.toFixed(2)}) * ${skin.mat ? '(0.72 + 0.28 * smoothstep(0.0, 0.5, high))' : '(0.40 + 0.60 * o3.r)'}; ${skin.mat ? '' : 'gloss *= clamp(2.1 - 1.7 * o3.g, 0.3, 1.8);'} vec3 lean = bx ? vec3(0.0, t3.y, t3.x) : by ? vec3(t3.x, 0.0, t3.y) : vec3(t3, 0.0); ${lay ? 'lean.xy = vec2(lean.x * vTurn.x - lean.y * vTurn.y, lean.x * vTurn.y + lean.y * vTurn.x);' : ''} n = normalize(n + lean * ${bump.toFixed(2)}); }`;
export interface Look {
  side?: Side; /** 頂点の動き（p と n を書き替える GLSL） */ sway?: string; /** 頂点の側だけの下ごしらえ */ before?: string; /** 両方の側の uniform など */ head?: string; /** 色の側だけの下ごしらえ */ lib?: string;
  /** 色（base）・照り（gloss・metal）・向き（n）を書き替える GLSL。at・vSpot・vRest・vUv と、着せた質感の、もとの色（raw）・高さ（high）が使える */ paint?: string;
  /** 空気の前に、光（c）へ足すもの */ glow?: string; /** 汚れ・色むらの強さ */ dirt?: number; uniforms?: ShaderMaterial['uniforms']; clear?: boolean;
  /** 着せる質感・1 回りの大きさ（m）・でこぼこの強さ。lay は、部品ごとに向きと場所を変えて貼るか（頂点の vLay・vWay・vTurn を使う。shards.ts の FLY が書く） */ skin?: Surface; size?: number; bump?: number; lay?: boolean;
  /** 着せる生地（部品の metal に足した番号で決まる）・生地の目の細かさ・折りじわの強さ（float の式）・帯の形に貼る場所と生地の番号 */ wear?: Wear; fine?: number; crumple?: string; sheet?: [at: string, kind: number];
  /** 細長い灯りの映りこみの強さ */ shiny?: number;
}
/** 部屋の中の物の材料。頂点の色を使い、uv には（照り・金物らしさ）を入れておく */
export const stuff = (room: Den, { side = FrontSide, sway = '', before = '', head = '', lib = '', paint = '', glow = '', dirt = 0.25, uniforms = {}, clear = false, skin, size = 2, bump = 0.7, lay = false, wear: cloth, fine = 0.7, crumple = '0.0', sheet, shiny = 0 }: Look = {}) => new ShaderMaterial({
  side, vertexColors: true, uniforms: { ...light, ...room, ...uniforms, ...cloth?.own, ...skin && dressed(skin) }, transparent: clear, depthWrite: !clear,
  vertexShader: `uniform float time; ${head}${before}\nvarying vec3 vAt, vN, vTint, vSpot, vRest; varying vec2 vUv;
    void main() {
      vec3 p = position, n = normal; mat4 m = modelMatrix; vSpot = position; vRest = normal; vTint = color; vUv = uv;
      #ifdef USE_INSTANCING
        m = modelMatrix * instanceMatrix;
      #endif
      ${sway}
      vec4 w = m * vec4(p, 1.0); vAt = w.xyz; vN = mat3(m) * n; gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: `${AIR}${SUNLIT}${LIT}${DICE}${skin ? `uniform sampler2D art, ${skin.mat ? 'mat' : 'nor, orm'};` : ''}${lay ? 'varying vec3 vLay, vWay; varying vec2 vTurn;' : ''}${shiny ? STRIPS : ''}${cloth ? `${Object.keys(cloth.own).map(one => `uniform sampler2D ${one};`).join(' ')} uniform mat4 modelMatrix;\n${cloth.head}\n${sheet ? ALONG : ''}` : ''}${head}${lib}\nvarying vec3 vAt, vN, vTint, vSpot, vRest; varying vec2 vUv;
    void main() {
      vec3 at = vAt, base = vTint, n = ${side === DoubleSide ? 'normalize(gl_FrontFacing ? vN : -vN)' : 'normalize(vN)'}, rest = normalize(vRest); float gloss = vUv.x, metal = vUv.y, clear = 1.0;
      float g = 0.6 * n3(vSpot * 9.0) + 0.4 * n3(vSpot * 31.0 + 7.0); base *= 1.0 + ${dirt.toFixed(2)} * (g - 0.5) * 2.0; gloss *= 1.0 + ${Math.min(0.5, dirt * 2).toFixed(2)} * (g - 0.5);
      float high = 0.5; vec3 raw = vec3(1.0); ${skin ? skinned(skin, size, bump, lay) : ''}
      int kind = ${sheet ? sheet[1] / 2 : 'int(metal * 0.5 + 0.01)'}; ${sheet ? '' : 'metal -= float(kind) * 2.0;'} float much = 1.0;
      ${paint}
      ${cloth ? `{ vec4 diffuseColor = vec4(base, 1.0); vec3 spot = ${sheet ? sheet[0] : `vSpot * ${fine.toFixed(2)}`}, face = ${sheet ? 'vec3(0.0, 0.0, 1.0)' : 'rest'}; float crumple = ${crumple}; ${cloth.on} base = diffuseColor.rgb; n = normalize(n + ${sheet ? `along(n, at, (${sheet[0]}).xy, matBend.xy)` : 'mat3(modelMatrix) * matBend'}); }` : ''}
      vec3 c = lit(base, n, at, clamp(gloss, 0.0, 1.0), metal);
      ${shiny ? `{ vec3 v5 = normalize(cameraPosition - at), t5 = mix(vec3(0.045), base * 1.15, metal); c += (t5 + (1.0 - t5) * pow(1.0 - max(0.0, dot(n, v5)), 5.0) * gloss) * strips(reflect(-v5, n), clamp(gloss, 0.0, 1.0), cool * 16.0, sunTone * open, toSun) * nook(at, n) * ${shiny.toFixed(2)}; }` : ''}
      ${glow}
      gl_FragColor = show(air(c, at)); gl_FragColor.a = clear;
      #include <colorspace_fragment>
    }`,
});

/** 光の入る面を決める。out は、部屋の中を向く向き（x・z のどちらかの軸）。奥から手前へ射すときも、絵の左右は、そのまま */
export function face(room: Den, at: Vector3Tuple, out: Vector3Tuple, { map, size, open }: { map: Texture; size: [number, number]; open: number }) {
  const flip = out[2] < 0 || out[0] < 0; room.gateO.value.set(...at); room.gateU.value.set(out[2], 0, -out[0]); room.gateSize.value.set(flip ? -size[0] : size[0], size[1]); room.mask.value = map; room.open.value = open;
}
/** ほかの部屋の光を、そっくり着る（部屋から部屋へ移る、うさぎと道具のため） */
export function wear(own: Den, room: Den) {
  for (const key of Object.keys(own) as (keyof Den)[]) { const [to, from] = [own[key] as { value: unknown }, room[key] as { value: unknown }]; if (key === 'blobs') continue; to.value = from.value; }
}
/** 作品の絵と、画面。見え方を変えず、そのままの色で出す。body は、c（色）を決める GLSL */
export const plain = (uniforms: ShaderMaterial['uniforms'], head: string, body: string, clear = false) => new ShaderMaterial({
  uniforms: { veil: light.veil, time: light.time, ...uniforms }, transparent: clear, depthWrite: !clear,
  vertexShader: 'varying vec2 vUv; varying vec3 vSpot; void main() { vUv = uv; vSpot = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float veil, time; ${head} varying vec2 vUv; varying vec3 vSpot; void main() { vec3 c = vec3(0.0); float clear = 1.0; ${body} gl_FragColor = vec4(c * (1.0 - veil), clear);
    #include <colorspace_fragment>
  }`,
});
