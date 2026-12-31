import { keepDrawing } from '../stage/egg';
import { finishOf, lattice, SCENE_HEAD } from './kit';
import { ramp, type Moment, type Painter, type SceneSpec } from './runner';

/**
 * Blender で作った場面を背景にする。1 つの場面は、色の絵と、奥行きの絵（手前ほど明るい）の 2 枚。
 * 奥行きを使って、マウスとスクロールに合わせて手前の物ほど大きくずらし、場面から場面へは、奥へ進みながら入れ替わる。
 * 場面の作り方は scripts/scenes/（撮るのが kit.py の film、仕上げが develop.py）
 */
export interface Plate {
  art: string;
  depth: string;
  /** 縦長の画面で、真ん中に来る所（絵の横の割合） */
  focus?: number;
  /** 手前の物が動く大きさ。上に文字や升目をぴったり重ねる場面では 0 にする */
  relief?: number;
}

/** 章ごとに見せる場面と、寄る所（絵の割合。左下が 0）・寄る大きさ */
export interface Stop {
  plate: number;
  zoom?: number;
  at?: [number, number];
  /** 章の長さ（画面の高さの何倍か）。全部の章に書くと、turn を、章の境目からの画面の数として読む。長さのそろわない章で、移る速さをそろえる */
  long?: number;
  /** 絵を出さず、真っ黒にしておく（上に別の絵を敷く章） */
  dark?: boolean;
}

/** 1 つの場面が、いま画面にどう写っているか。場面の中の場所に、物（彩蛋など）を重ねるのに使う */
export interface Framing {
  plate: number;
  /** 画面の真ん中に見えている所と、画面いっぱいに入る広さ（どちらも絵の割合。左下が 0） */
  mid: [number, number];
  span: [number, number];
  /** 奥へ入りこんだ分と、手前の物ほど大きくずれる分 */
  push: number;
  lean: [number, number];
  /** 次の場面へ移る進み（0〜1）。0 なら、前の場面だけが見えている */
  mixing?: number;
}
/** 絵の上の場所 q が、画面のどこに見えるか（左下が 0）と、絵の高さが、画面の高さの何倍に見えるか。near は、その物の近さ */
export function seenAt({ mid, span, push, lean }: Framing, q: readonly number[], near: number) {
  const grow = 1 + push * (0.35 + 1.3 * near);
  const [x, y] = [0, 1].map(k => 0.5 + (q[k] - lean[k] * (near - 0.22) - mid[k]) * grow / span[k]);
  return { at: [x, y] as [number, number], scale: grow / span[1] };
}
/** seenAt の逆：画面の場所に見えているのは、絵のどこか */
export function behind({ mid, span, push, lean }: Framing, at: readonly number[], near: number) {
  const grow = 1 + push * (0.35 + 1.3 * near);
  return [0, 1].map(k => mid[k] + (at[k] - 0.5) * span[k] / grow + lean[k] * (near - 0.22)) as [number, number];
}

export interface PlateScene {
  plates: Plate[];
  /** 表紙からお礼まで、章の順に 1 つずつ */
  stops: Stop[];
  /** 章の番号のどこからどこまでで、次の場面へ移るか。[0.8, 1.25] なら、章の終わりの 2 割から、次の章の 1/4 まで。stops に long があれば、境目の手前と先の、画面の数 */
  turn?: [number, number];
  /** 場面の上で動くもの。vec3 live(int i, vec3 c, vec2 q, float z) の中身。i は場面の番号、q は絵の上の場所、z は近さ */
  live?: string;
  /** 絵を読む所をずらす（水面のゆれなど）。vec2 bend(int i, vec2 q, float z) の中身で、q を書き換える */
  bend?: string;
  /** 移り方。a・b は前後の場面（rgb と近さ）、t は進み。c を決める。書かなければ、手前の物から消えていく */
  cut?: string;
  /** 画面の手前に重ねるもの。c を書き換える */
  over?: string;
  /** live・cut・over のための関数や uniform */
  needs?: string;
  /** ほかに使う絵。はじめの場面のあとで読み、届くまでは真っ黒 */
  extras?: Record<string, string>;
  /** 専用ページを開いている間、この色へ寄せる割合と色 */
  aside?: [number, number, number, number];
  finish?: Parameters<typeof finishOf>[0];
  uniforms?: SceneSpec['uniforms'];
  rest?: number;
  /** 場面の上に重ねて描く物と、画面の部品を重ねる所（SceneSpec の paint・pins）。framings は、前後 2 つの場面の写り方で、描くたびに新しくなる */
  paint?: (gl: WebGL2RenderingContext, framings: readonly Framing[]) => Painter;
  pins?: (now: Moment, framings: readonly Framing[]) => Record<string, readonly [number, number]>;
}

const sceneOf = ({ live = '', bend = '', cut, over = '', needs = '', extras = {} }: PlateScene) => `${SCENE_HEAD}
uniform sampler2D artA, deepA, artB, deepB${Object.keys(extras).map(name => `, ${name}`).join('')};
/** 絵の真ん中に見る所 xy・寄り・動く大きさ */
uniform vec4 viewA, viewB, shade;
uniform vec2 lean, seen;
uniform float mixing;
uniform int plateA, plateB;
const float WIDE = 16.0 / 9.0;

/** 画面いっぱいに絵を敷いたときの、画面の点から絵の上の場所へ */
vec2 onto(vec4 view, vec2 s) {
  vec2 span = (aspect > WIDE ? vec2(1.0, WIDE / aspect) : vec2(aspect / WIDE, 1.0)) / view.z;
  return clamp(view.xy, span * 0.5, 1.0 - span * 0.5) + s * span;
}
${needs}
vec3 live(int i, vec3 c, vec2 q, float z) {
  ${live}
  return c;
}
vec2 bend(int i, vec2 q, float z) {
  ${bend}
  return q;
}
/** 近さ z の物は、画面のこの点に、絵のどこが見えるか。push は、その場面へどれだけ入りこんだか */
vec2 spot(vec2 mid, vec2 base, vec2 slide, float push, float z) {
  return mid + (base - mid) / (1.0 + push * (0.35 + 1.3 * z)) + slide * (z - 0.22);
}
/**
 * 奥行きの分だけずらして読む。いちばん手前から奥へ順にたどり、はじめに当たった面を取る
 * （近い値へ寄せていくだけだと、耳や枝のような細い物のとなりに、同じ物がもう 1 つ見える）
 */
vec4 look(sampler2D art, sampler2D deep, vec4 view, vec2 s, float push, int i, float lit) {
  vec2 mid = onto(view, vec2(0.0)), base = onto(view, s), slide = lean * view.w;
  // ずれが小さいときは、少ない回数で足りる（奥行きの絵の 3 点に 1 回）
  vec2 reach = (spot(mid, base, slide, push, 1.0) - spot(mid, base, slide, push, 0.0)) * vec2(textureSize(deep, 0));
  float pace = 1.0 / clamp(ceil(length(reach) / 3.0), 2.0, 12.0);
  float z = 1.0, before = 1.0 - textureLod(deep, spot(mid, base, slide, push, 1.0), 0.0).r, gap = before;
  for (int k = 0; k < 12 && gap > 0.0; k++) {
    before = gap;
    z -= pace;
    gap = z - textureLod(deep, spot(mid, base, slide, push, z), 0.0).r;
  }
  // 通りすぎた所と、その 1 つ手前の間で、面にちょうど着く所
  z = clamp(z + pace * gap / min(gap - before, -1e-4), 0.0, 1.0);
  vec2 q = spot(mid, base, slide, push, z);
  return vec4(live(i, textureLod(art, bend(i, q, z), 0.0).rgb, q, z) * lit, z);
}
void main() {
  vec2 s = uv - 0.5, p = s * 2.0 * vec2(aspect, 1.0);
  float t = mixing;
  vec4 a = t < 1.0 ? look(artA, deepA, viewA, s, 0.55 * t * t, plateA, seen.x) : vec4(0.0);
  vec4 b = t > 0.0 ? look(artB, deepB, viewB, s, -0.16 * (1.0 - t) * (1.0 - t), plateB, seen.y) : vec4(0.0);
  vec3 c;
  ${cut ?? 'c = mix(a.rgb, b.rgb, smoothstep(0.0, 0.5, t * 1.5 - (1.0 - a.a) * 0.5));'}
  ${over}
  c = mix(c, shade.rgb, shade.a);
  color = vec4(c, 1.0);
}`;

/** 絵を裏で開いてから渡す。読み終わるまでは真っ黒 */
async function hang(gl: WebGL2RenderingContext, texture: WebGLTexture, url: string) {
  const blob = await (await fetch(url)).blob();
  const image = await createImageBitmap(blob, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  if (!gl.isContextLost()) {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
  }
  image.close();
}

function empty(gl: WebGL2RenderingContext) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
  return texture;
}

const WIDE = 16 / 9;
/** 描く画素数の上限。絵を読むだけで軽いので、計算で描く景色より細かく描く */
const PIXELS = 3_700_000;
/** 場面が届いてから、見えきるまで（ミリ秒） */
const APPEARS_MS = 700;

/** マウスの分に、ゆっくりした揺れを足した、カメラのずれ */
const swayOf = ({ pointer, clock }: Moment) => [
  0.030 * pointer[0] + 0.007 * Math.sin(clock * 0.21),
  0.018 * pointer[1] + 0.005 * Math.sin(clock * 0.17 + 1.3),
];

export function plates(recipe: PlateScene): SceneSpec {
  const { plates: list, stops, turn: [from, to] = [0.8, 1.25], extras = {}, aside: [r, g, b, much] = [0, 0, 0, 0.55] } = recipe;
  let hung: { art: WebGLTexture; deep: WebGLTexture; at: number }[] = [];
  const framings = [0, 1].map((): Framing => ({ plate: 0, mid: [0.5, 0.5], span: [1, 1], push: 0, lean: [0, 0] }));
  /** いま見えている章の前後。章の境目では、2 つの場面が混ざる */
  const between = (chapter: number) => {
    const last = stops.length - 1;
    const passed = (k: number) => (stops[k].long ? k + to / stops[k].long! : k - 1 + to);
    let i = 0;
    while (i < last - 1 && chapter >= passed(i + 1)) i++;
    const { long } = stops[i], next = stops[i + 1].long;
    const [start, end] = long && next ? [1 - from / long, 1 + to / next] : [from, to];
    // お礼は画面 1 つ分しかなく、章の数字がその先へ進まないので、着いた所で替わりきる
    return { i, t: i === last - 1 ? ramp(chapter, i + Math.min(start, 0.77), i + 1) : ramp(chapter, i + start, i + end) };
  };
  return {
    scene: sceneOf(recipe),
    finish: finishOf(recipe.finish ?? {}),
    rest: recipe.rest,
    pixels: PIXELS,
    paint: recipe.paint && (gl => recipe.paint!(gl, framings)),
    pins: recipe.pins && (now => recipe.pins!(now, framings)),
    async load(gl) {
      hung = list.map(() => ({ art: empty(gl), deep: empty(gl), at: Infinity }));
      const mine = hung;
      const bring = async (i: number) => {
        await Promise.all([hang(gl, mine[i].art, list[i].art), hang(gl, mine[i].deep, list[i].depth)]);
        mine[i].at = performance.now();
        // 動きを減らす設定では、頼まないと、届いた場面が描かれない
        keepDrawing();
      };
      const more = Object.fromEntries(Object.keys(extras).map(name => [name, empty(gl)]));
      await bring(stops[0].plate);
      // ほかの場面は、はじめの場面が見えてから、使う順に 1 つずつ読む
      void (async () => {
        for (const [name, url] of Object.entries(extras)) await hang(gl, more[name], url);
        for (const { plate } of stops) if (mine[plate].at === Infinity) await bring(plate);
      })().catch(error => console.warn('Scene picture unavailable', error));
      return { artA: mine[0].art, deepA: mine[0].deep, artB: mine[0].art, deepB: mine[0].deep, lattice: lattice(gl), ...more };
    },
    uniforms(put, gl, now) {
      recipe.uniforms?.(put, gl, now);
      const { chapter, aspect, aside } = now;
      const { i, t } = between(chapter);
      const portrait = 1 - ramp(aspect, 0.9, 1.5);
      const sway = swayOf(now);
      const show = (stop: Stop, name: string, unit: number, inside: number, push: number) => {
        const { art, deep, at } = hung[stop.plate];
        const { focus = 0.5, relief = 1 } = list[stop.plate];
        [art, deep].forEach((texture, k) => {
          gl.activeTexture(gl.TEXTURE1 + unit + k);
          gl.bindTexture(gl.TEXTURE_2D, texture);
        });
        const [x, y] = stop.at ?? [0.5, 0.5];
        // 動く場面は、ずれた分だけ絵の外が見えないよう、少し大きく敷く。章の中を進む間も、ゆっくり寄る
        const zoom = (stop.zoom ?? 1) * (relief ? 1.035 + 0.05 * inside : 1);
        const view = [x + (focus - x) * portrait, y];
        gl.uniform4f(put(`view${name}`), view[0], view[1], zoom, relief);
        // シェーダーの onto・look と同じ写し方
        const span = (aspect > WIDE ? [1, WIDE / aspect] : [aspect / WIDE, 1]).map(v => v / zoom) as [number, number];
        const mid = view.map((v, k) => Math.min(1 - span[k] / 2, Math.max(span[k] / 2, v))) as [number, number];
        Object.assign(framings[unit / 2], { plate: stop.plate, mid, span, push, lean: sway.map(v => v * relief), mixing });
        gl.uniform1i(put(`plate${name}`), stop.plate);
        const since = performance.now() - at;
        if (since > 0 && since < APPEARS_MS) keepDrawing();
        return stop.dark ? 0 : ramp(since, 0, APPEARS_MS);
      };
      const next = Math.min(stops.length - 1, i + 1);
      const inside = Math.min(1, Math.max(0, chapter - i));
      // 同じ場面のまま次の章へ移るときは、入れ替えずに、寄る所だけを動かす
      const same = stops[i].plate === stops[next].plate && !stops[i].dark && !stops[next].dark;
      const glide = (key: 'zoom' | number) => {
        const of = (stop: Stop) => (key === 'zoom' ? stop.zoom ?? 1 : stop.at?.[key] ?? 0.5);
        return of(stops[i]) + (of(stops[next]) - of(stops[i])) * t;
      };
      const here: Stop = same ? { plate: stops[i].plate, zoom: glide('zoom'), at: [glide(0), glide(1)] } : stops[i];
      const mixing = same ? 0 : t;
      const a = show(here, 'A', 0, same ? 0 : inside, 0.55 * mixing * mixing), b2 = show(stops[next], 'B', 2, same ? 0 : Math.max(0, chapter - next), -0.16 * (1 - mixing) ** 2);
      gl.uniform2f(put('seen'), a, b2);
      gl.uniform1f(put('mixing'), mixing);
      gl.uniform2f(put('lean'), ...(sway as [number, number]));
      gl.uniform4f(put('shade'), r, g, b, much * aside);
    },
  };
}
