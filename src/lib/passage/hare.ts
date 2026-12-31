import { picture } from '../finale/gl';
import { modest } from '../ident/device.js';
import { editions, load } from '../ident/editions.js';
import { picturesOf } from '../ident/pictures.js';
import { MARK } from '../mark-shape';
import { paintMark, sheetOf } from '../rabbit-fx/paint';
import { STRAIGHT } from '../rabbit-gaze';

/** うさぎの形を写しておく画布の大きさ */
const TOY = 1024;

/**
 * 紙のトンネルを飛ぶうさぎ（home.ts）の見た目。標志が 2 組あるので（lib/ident/editions.js）、うさぎも 2 通りある。
 * 平らな組は、白い切り紙のうさぎ。降りると標志の色が染みて、六角形の枠が引かれる。
 * 立体の組は、毛のあるぬいぐるみ。降りると、うしろに布が張られ、木枠が組まれ、名前が縫われる。
 * どちらも同じ名前の関数を持つ：HOLE（穴の大きさ）・printed（紙に残る絵）・facade と lining（めくれた紙の表と裏）・shape（うさぎの形）・body（うさぎと、まわりにできていくもの）
 */
interface Hare {
  glsl: string;
  /** まわりのものができていく間（降りるまでを 0〜1 として）と、名前の出る間 */
  grows: [number, number];
  names: [number, number];
  load: (gl: WebGL2RenderingContext) => Record<string, WebGLTexture>;
  /** 絵がそろったか */
  prepared: () => boolean;
}

const FLAT: Hare = {
  glsl: `
const float HOLE = 1.0;
vec4 printed(vec2 q, float s) { return emblem(q + heart()) * smoothstep(-0.052, -0.045, s); }
vec3 facade(vec2 o) { return space(o + heart()); }
vec3 lining(vec2 o, float c, float reach) { return mix(vec3(0.72, 0.72, 0.93), accent, 0.2) * (1.0 + fibre(o * 1.6)) * (0.62 + 0.3 * abs(c) + 0.12 * (1.0 - reach)); }

/** 形の升目は 120、六角形の真ん中から頂点までは 53。細かさを自分で決めて読む（任せると、シェーダーの組み立てに何秒もかかる） */
float shape(vec2 q, float detail) {
  vec2 at = clamp(q / (ring() * 2.26415) * vec2(1.0, -1.0) + 0.5, 0.0, 1.0);
  return textureLod(toy, at, detail).a;
}
vec4 body(vec2 q, float far) {
  float edge = hex(q * SQUARE, ring());
  float s = edge / (ring() * 0.8660254);
  if (s > 0.5) return vec4(0.0);
  // 飛び出すまでは、押した標志をそのまま写す
  vec4 pressed = s > -0.05 ? vec4(0.0) : emblem(q + heart()) * smoothstep(-0.05, -0.058, s);
  // 色は、足もとから上へ染み上がる（真ん中から広げると、顔に穴があいたように見える）
  float soaked = smoothstep(0.0, 0.16, ink.a * 1.45 - 0.12 - (q.y / ring() + 0.66) / 1.3 - 0.18 * (fbm(q / ring() * 4.0) - 0.5));
  vec3 dyed = mix(vec3(0.957, 0.969, 0.984), ink.rgb, soaked);
  float detail = log2(max(1.0, ${TOY.toFixed(1)} * pixel * far / (ring() * 2.26415)));
  vec4 sum = mix(pressed, vec4(dyed, 1.0) * shape(q, detail), ease(0.3, 0.9, time));
  float line = 1.0 - smoothstep(-0.7, 0.7, (abs(edge) - ring() * 0.0302) / (pixel * far));
  line *= smoothstep(0.0, 0.03, drawn.x * 1.04 - abs(atan(q.x, -q.y)) / 3.14159265);
  return max(sum, vec4(ink.rgb, 1.0) * line);
}
`,
  grows: [0.66, 0.98],
  names: [1, 1],
  load(gl) {
    const pen = sheetOf(TOY, TOY);
    pen.scale(TOY / MARK, TOY / MARK);
    paintMark(pen, '#fff', [STRAIGHT, STRAIGHT], false, false);
    return { toy: picture(gl, pen.canvas, true) };
  },
  prepared: () => true,
};

/** 立体の組の絵：うさぎ・布を張った木枠・名前。標志の画布と同じ割り付けで、1 枚ずつ描く */
const LAYERS = { toy: 'hare', hoop: 'hoop', words: 'name' } as const;
/** 1 枚描くたびに、流れている標志と宇宙へ、画面をゆずる */
const REST_MS = 60;
let painted = false;

async function paintLayers(gl: WebGL2RenderingContext, textures: Record<string, WebGLTexture>) {
  await load();
  const { part } = (editions as { sora: typeof import('../ident/editions/sora.js') }).sora;
  for (const [layer, name] of Object.entries(LAYERS)) {
    const pictures = picturesOf('sora') as { images: { sheet?: ImageBitmap }; all: Promise<void> };
    await pictures.all;
    if (!pictures.images.sheet || gl.isContextLost()) return;
    const pen = sheetOf(TOY, TOY);
    part(pen, pictures.images.sheet, name);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textures[layer]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pen.canvas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    await new Promise(done => { window.setTimeout(done, REST_MS); });
  }
  painted = true;
}

const PLUSH: Hare = {
  glsl: `
uniform sampler2D hoop, words;
/** 穴は、木枠の内側に開く */
const float HOLE = 0.95;
/** 標志の画布（800 の升目）の上での場所。q は、六角形の真ん中からのずれ */
vec2 stage(vec2 q) { return q / ring() * vec2(0.276, -0.276) + vec2(0.5, 0.3698); }
vec4 layer(sampler2D sheet, vec2 q, float detail) { vec2 at = stage(q), kept = step(abs(at - 0.5), vec2(0.5)); return textureLod(sheet, at, detail) * kept.x * kept.y; }
vec4 onto(vec4 top, vec4 under) { return top + under * (1.0 - top.a); }

/** うさぎの抜けた標志。押した瞬間は、動いている標志をそのまま写し、すぐに、うさぎのいない絵へ替える */
vec4 empty_(vec2 o) { return mix(emblem(o + heart()), onto(layer(words, o, 0.0), layer(hoop, o, 0.0)), ease(0.06, 0.2, time)); }
vec4 printed(vec2 q, float s) { return empty_(q); }
vec3 facade(vec2 o) { return over(space(o + heart()), empty_(o)); }
/** 布の裏は、染めが薄い。横糸と縦糸が見える */
vec3 lining(vec2 o, float c, float reach) {
  vec2 weave = sin(o * 620.0);
  return mix(vec3(0.36, 0.5, 0.86), accent, 0.15) * (1.0 + 0.05 * (weave.x + weave.y)) * (0.6 + 0.34 * abs(c) + 0.12 * (1.0 - reach));
}

float shape(vec2 q, float detail) { return layer(toy, q, detail).a; }
vec4 body(vec2 q, float far) {
  float detail = log2(max(1.0, ${TOY.toFixed(1)} * 0.276 * pixel * far / ring()));
  vec4 sum = layer(toy, q, detail) * ease(0.0, 0.1, time);
  // 降りると、うさぎのうしろに、布が真ん中から張られ、木枠がはまり、名前が左から縫われる
  if (drawn.x > 0.0) {
    float s = hex(q * SQUARE, ring()) / (ring() * 0.8660254) + 1.0;
    sum = onto(sum, layer(hoop, q, detail) * smoothstep(0.0, 0.06, drawn.x * 1.5 - s));
    sum = onto(sum, layer(words, q, detail) * smoothstep(0.0, 0.05, drawn.z * 1.1 - stage(q).x));
  }
  // 標志から飛び立つときは、そこで動いていた姿から始める
  return mix(sum, layer(mark, q, detail), drawn.w);
}
`,
  grows: [0.56, 0.9],
  names: [0.68, 1],
  load(gl) {
    painted = false;
    const textures = Object.fromEntries(Object.keys(LAYERS).map(name => [name, picture(gl, new ImageData(1, 1), true)]));
    paintLayers(gl, textures).catch(error => { console.warn('Plush rabbit unavailable', error); });
    return textures;
  },
  prepared: () => painted,
};

export const HARE = modest() ? FLAT : PLUSH;
