import { compactGraphics } from '../graphics';
import { link, target, type Target } from '../finale/gl';
import type { Box } from './arcane-draws';
import { PLACE } from './arcane-ink';
import type { View } from './arcane-sheet';
import { sketcher, type Drawing } from './arcane-sketch';

/**
 * 章に掛ける絵。はじめにペンの下書きが引かれ、そのあと、7 回の筆で色が付く（呪文が 7 節なのに合わせて）。
 * 絵が替わるときは、前の絵の色を水で落としてから、次を描く。色は、もとの絵のまま変えない
 */

/** 線画の横の画素数・持っておく絵の数 */
const FINE = compactGraphics() ? 384 : 1024, KEPT = 9;
/** 筆の数。横長の記事の絵は、少ない筆で、大きくぬる */
const STROKES = [0, 0, 7, 3];
/** 色が落ちる・下書きが始まる・下書きの長さ・筆が始まる・筆の長さ（秒） */
const LOSE = 0.36, SKETCH = [0.10, 0.52], BRUSH = [0.46, 0.95];

interface Plate { src: string; box: Box; age: number }
interface Easel { src: string; near: readonly string[]; now: Plate | null; old: Plate | null; lost: number; bare: number; slow: number }
const easels: (Easel | undefined)[] = [];
/** 章 i に、この絵を掛ける。near は、次に見そうな絵（先に読んでおく） */
export function hang(i: number, src: string, near: readonly string[] = []) {
  const easel = easels[i];
  if (easel) { easel.src = src; easel.near = near; } else easels[i] = { src, near, now: null, old: null, lost: 1, bare: 0, slow: 1.5 };
}

const HEAD = `#version 300 es
precision highp float;
in vec2 at; out vec4 color;
uniform float seed;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
/** 筆でぬった所の縁。上と下はゆるく波打ち、左と右は、毛先の数だけばらける */
float within(vec2 m) {
  float hair = noise(vec2(3.0, m.y * 74.0 + seed)) * 0.6 + noise(vec2(7.0, m.y * 21.0 + seed)) * 0.4, tail = noise(vec2(13.0, m.y * 66.0 + seed)) * 0.6 + noise(vec2(17.0, m.y * 17.0 + seed)) * 0.4;
  float up = 0.003 + 0.013 * noise(vec2(m.x * 7.0 + seed, 1.0)) + 0.003 * noise(vec2(m.x * 34.0, 5.0)), down = 0.003 + 0.014 * noise(vec2(m.x * 6.0, 9.0 + seed)) + 0.003 * noise(vec2(m.x * 39.0, 15.0));
  return smoothstep(0.0, 0.003, m.x - 0.001 - 0.019 * hair * hair) * smoothstep(0.0, 0.003, 1.0 - m.x - 0.001 - 0.021 * tail * tail) * smoothstep(0.0, 0.004, m.y - up) * smoothstep(0.0, 0.004, 1.0 - m.y - down);
}
`;
const VERTEX = `${PLACE}
uniform vec4 box; out vec2 at;
void main() { at = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = show(onto(box.xy + at * box.zw)); }`;
/** 下書き。左上から、輪郭・影の順に引かれる。bare のときは、絵の所にかかる輪の線を消すだけ */
const SKETCHED = `${HEAD}
uniform sampler2D lines; uniform float bare, traced, gone;
void main() {
  float here = within(at);
  if (bare > 0.0) { color = vec4(0.0, 0.0, 0.0, here * smoothstep(0.0, 0.3, bare * 1.3 - at.y * 0.5 - 0.5 * noise(at * vec2(5.0, 9.0)))); return; }
  vec2 l = texture(lines, at).rg;
  float order = at.x * 0.45 + at.y * 0.35 + 0.2 * noise(at * vec2(7.0, 5.0) + 3.0);
  float ink = max(l.r * 0.94 * smoothstep(0.0, 0.10, traced * 1.45 - order), l.g * 0.62 * smoothstep(0.0, 0.14, traced * 1.6 - 0.46 - order));
  color = vec4(ink * here * (1.0 - smoothstep(0.35, 1.0, gone)), 0.0, 0.0, 0.0);
}`;
/** many 回の筆。1 回ごとに、右へ、左へと、はらう向きが替わる。先は毛の筋にばらけ、濡れて少し濃い */
const PAINTED = `${HEAD}
uniform sampler2D paint; uniform float laid, gone, many;
void main() {
  float here = 0.0, wet = 0.0;
  for (int i = 0; i < 7; i++) {
    float f = float(i), u = i % 2 == 0 ? at.x : 1.0 - at.x, v = (at.y - (f + 0.5) / many) * many + 0.16 * (noise(vec2(u * 3.0, f * 7.0 + seed)) - 0.5);
    float body = smoothstep(0.0, 0.06, 0.60 + 0.12 * noise(vec2(u * 11.0, f + 40.0)) - abs(v));
    if (f >= many || body <= 0.0) continue;
    float hair = noise(vec2(u * 4.0 + f * 3.0, v * 63.0 / many + f * 11.0)) * 0.55 + noise(vec2(u * 9.0, v * 168.0 / many + f * 5.0)) * 0.45;
    float p = clamp((laid - f * 0.735 / many) / 0.37, 0.0, 1.0), ahead = (1.0 - (1.0 - p) * (1.0 - p)) * 1.26 - 0.24 * hair - u;
    float one = body * smoothstep(0.0, 0.012, ahead);
    here = max(here, one); wet = max(wet, one * smoothstep(0.11, 0.0, ahead));
  }
  // 色が落ちるときは、水をかけた所から、むらになって消える
  here *= within(at) * (1.0 - smoothstep(0.0, 0.3, gone * 1.3 - 0.62 * noise(at * vec2(6.0, 4.0) + seed) - 0.38 * noise(at * vec2(19.0, 13.0))));
  vec3 c = texture(paint, at).rgb;
  color = vec4(c * (1.0 - 0.16 * wet), 1.0) * here;
}`;

/** いま描く絵 1 枚：章・見え方・見せる濃さ */
export interface Seen { i: number; view: View }

/** came は、頼んだ絵が届いたときの知らせ（動きを減らす設定では、知らせがないと、描き直されない） */
export function painter(gl: WebGL2RenderingContext, came: () => void) {
  const make = sketcher(gl), sketched = link(gl, VERTEX, SKETCHED), painted = link(gl, VERTEX, PAINTED), plain = gl.createVertexArray();
  const pictures = new Map<string, Drawing | null>(), waiting: { src: string; image: ImageBitmap }[] = [];
  let page: Target | null = null, before = '', nothing: WebGLTexture | null = null;

  /** 読んで、下書きの順番を待たせる。頼んだものは、もう頼まない */
  const ask = (src: string) => {
    if (pictures.has(src)) return;
    pictures.set(src, null);
    // 別の所で絵に直してから渡す（描く瞬間に直すと、画面がつかえる）。<img> から直すと、画面の側でもう一度ほどくので、ファイルのまま渡す
    fetch(src).then(answer => answer.blob()).then(blob => createImageBitmap(blob)).then(image => { waiting.push({ src, image }); came(); }).catch(() => undefined);
  };
  /** 使っていない絵から手放す */
  const tidy = () => {
    const used = new Set(easels.flatMap(e => (e ? [e.src, ...e.near, e.now?.src, e.old?.src] : [])));
    for (const [src, made] of pictures) {
      if (pictures.size <= KEPT) return;
      if (!made || used.has(src)) continue;
      gl.deleteTexture(made.paint); gl.deleteTexture(made.lines);
      pictures.delete(src);
    }
  };
  const quad = (program: typeof sketched, { view }: Seen, { box, src }: Plate, size: readonly number[], scale: number, extra: Record<string, number>, texture: [string, WebGLTexture] | null) => {
    const put = program.use();
    gl.uniform2f(put('size'), size[0], size[1]);
    gl.uniform2f(put('middle'), view.x * scale, view.y * scale);
    gl.uniform1f(put('turn'), view.turn);
    gl.uniform1f(put('scale'), view.unit * scale);
    gl.uniform4f(put('box'), box.x, box.y, box.w, box.h);
    gl.uniform1f(put('seed'), src.length * 3.7);
    for (const [name, value] of Object.entries(extra)) gl.uniform1f(put(name), value);
    if (texture) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture[1]); gl.uniform1i(put(texture[0]), 0); }
    gl.bindVertexArray(plain);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const share = (age: number, [from, long]: readonly number[]) => Math.min(1, Math.max(0, (age - from) / long));
  const ready = () => make.ready() && sketched.ready() && painted.ready();

  return {
    /** 時計を進める。boxOf は、絵の場所（章の中の、線の座標）。まだ動いていれば true */
    step(dt: number, calm: boolean, arrived: (i: number) => boolean, boxOf: (i: number) => Box | undefined) {
      if (!ready()) return false;
      const next = waiting.shift();
      if (next) { pictures.set(next.src, make.draw(next.image, FINE)); tidy(); }
      let busy = Boolean(next);
      easels.forEach((easel, i) => {
        const box = boxOf(i);
        if (!easel || !box || !arrived(i)) return;
        ask(easel.src);
        if (easel.now && easel.now.src !== easel.src) { easel.old = easel.now; easel.now = null; easel.lost = 0; easel.slow = 1; }
        if (easel.old && (easel.lost += dt / LOSE) >= 1) easel.old = null;
        if (!easel.now && pictures.get(easel.src)) easel.now = { src: easel.src, box, age: 0 };
        if (easel.now) {
          easel.now.box = box;
          easel.near.forEach(ask);
          easel.bare = Math.min(1, easel.bare + dt / 0.5);
          if (calm) { easel.now.age = 9; easel.old = null; easel.bare = 1; }
          if (easel.now.age < (BRUSH[0] + BRUSH[1])) { easel.now.age += dt / easel.slow; busy = true; }
        }
        busy ||= Boolean(easel.old);
      });
      return busy;
    },
    /** 前に描いたときから、変わったかどうかを見分ける印 */
    key: () => easels.map(e => (e ? [e.now?.src, e.now?.age.toFixed(3), e.now && Object.values(e.now.box).map(v => v.toFixed(5)), e.old?.src, e.lost.toFixed(3), e.bare] : '')).join(),
    /** 墨の絵へ、下書きを入れる。絵の所にかかる輪の線は、先に消しておく */
    lines(seen: readonly Seen[], size: readonly number[], scale: number) {
      for (const one of seen) {
        const easel = easels[one.i], shape = easel?.now ?? easel?.old;
        if (!easel || !shape) continue;
        gl.blendEquation(gl.FUNC_ADD);
        gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
        quad(sketched, one, shape, size, scale, { bare: Math.max(0.001, easel.bare) }, null);
        gl.blendEquation(gl.MAX);
        for (const plate of [easel.old, easel.now]) {
          const made = plate && pictures.get(plate.src);
          if (made) quad(sketched, one, plate, size, scale, { bare: 0, traced: share(plate.age, SKETCH), gone: plate === easel.old ? easel.lost : 0 }, ['lines', made.lines]);
        }
        gl.blendFunc(gl.ONE, gl.ZERO);
      }
    },
    /** 絵の具を置いた所の絵。何も掛けていなければ、透けた 1 画素だけを返す */
    paint(seen: readonly Seen[], size: readonly number[], scale: number, key: string): WebGLTexture {
      if (!nothing) { nothing = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, nothing); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
      const all = seen.filter(({ i }) => easels[i]?.now || easels[i]?.old);
      if (!all.length || !ready()) return nothing;
      const now = [key, size, scale.toFixed(4), ...all.map(({ i, view: v }) => [i, v.x.toFixed(2), v.y.toFixed(2), v.turn.toFixed(5), v.unit.toFixed(3)])].join();
      if (now === before && page) return page.texture;
      before = now;
      gl.activeTexture(gl.TEXTURE0);
      if (!page) page = target(gl, size[0], size[1]); else page.resize(size[0], size[1]);
      const kept = gl.getParameter(gl.VERTEX_ARRAY_BINDING) as WebGLVertexArrayObject | null;
      gl.bindFramebuffer(gl.FRAMEBUFFER, page.frame);
      gl.viewport(0, 0, size[0], size[1]);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const one of all) {
        const easel = easels[one.i]!;
        for (const plate of [easel.old, easel.now]) {
          const made = plate && pictures.get(plate.src);
          if (made) quad(painted, one, plate, size, scale, { laid: share(plate.age, BRUSH), many: STROKES[one.i], gone: plate === easel.old ? easel.lost : 0 }, ['paint', made.paint]);
        }
      }
      gl.disable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ZERO);
      gl.bindVertexArray(kept);
      return page.texture;
    },
  };
}
