import { FRONT_WORKS } from '../../content/front-page';
import type { Locale } from '../../content/interface-copy';
import { VERSES } from '../../content/world-words/arcane';
import type { Atlas, Letter } from './arcane-ink';
import { HUE, type Pen } from './arcane-pen';
import { RING } from './arcane-sheet';

/** 大きな輪に書く、4 つの呪文。1 つの区画に、7 節の呪文をまるごと 1 つ書く。日本語と中国語は 1 字ずつ立てて、英語は輪にそって寝かせて書く */

const { PI, cos, sin, min, ceil, sqrt, round } = Math;
const HALF = PI / 2;
/** 輪の字の書体（styles/world-arcane.css の --font-voice と同じもの） */
const FACE: Record<Locale, string> = { ja: '700 1em "Kaisei Decol"', zh: '700 1em "LXGW WenKai TC"', en: '400 1em "Fondamento"' };
/** 字の大きさの上限。1 は画面の高さ */
const BIGGEST: Record<Locale, number> = { ja: 0.094, zh: 0.1, en: 0.104 };
/** 節と節の間（1 字分に対する割合） */
const GAP: Record<Locale, number> = { ja: 1.1, zh: 1.5, en: 0.95 };
/** 升の 1 辺（絵の画素）・その中の字の大きさ・縁からの濃さを測る幅 */
const CELL = 96, EM = 62, SPREAD = 10;

const kept = new Map<Locale, { letters: Letter[]; stars: { angle: number; from: number; part: number }[]; atlas: Atlas }>();

/** 書体が届いてから、字の形を写す画布を用意する */
async function desk(locale: Locale, text: string) {
  const chars = [...new Set(text)].filter(c => c !== ' '), face = FACE[locale].replace('1em', `${EM}px`);
  await Promise.race([document.fonts.load(face, chars.join('')), new Promise(done => setTimeout(done, 6000))]);
  const ctx = Object.assign(document.createElement('canvas'), { width: CELL, height: CELL }).getContext('2d', { willReadFrequently: true })!;
  ctx.font = `${face}, serif`;
  ctx.textAlign = 'center';
  return { ctx, chars };
}

/** 作品の輪に書く名前。i 番目の名前は、輪の i 番目の区画の真ん中に、寝かせて書く。輪の外の縁を 1 とする */
export async function names(locale: Locale, band: number, tall: number) {
  const list = FRONT_WORKS.map(work => work.title[locale].split(/｜|: /)[0]), { ctx, chars } = await desk(locale, list.join('')), one = 2 * PI / list.length;
  const letters = list.flatMap((name, i) => {
    const long = (c: string) => ctx.measureText(c).width / EM * 1.05, total = [...name].reduce((sum, c) => sum + long(c), 0), size = min(tall, one * 0.86 * band / total);
    let angle = one * i - HALF - total * size / band / 2, at = 0;
    return [...name].flatMap(char => {
      const own = long(char) * size / band, a = angle + own / 2, from = 0.3 + 0.1 * i + 0.24 * at++ / name.length;
      angle += own;
      return char === ' ' ? [] : [{ x: cos(a) * band, y: sin(a) * band, size: size * CELL / EM, turn: a + HALF, char, part: 0, from, long: 0.06 } satisfies Letter];
    });
  });
  return { letters, atlas: atlasOf(ctx, chars) };
}

/** 書体が届いてから、字の並びと、字の形の絵を作る */
export async function verse(locale: Locale) {
  const before = kept.get(locale);
  if (before) return before;
  const { ctx, chars } = await desk(locale, VERSES[locale].flat().join(''));
  const upright = locale !== 'en', long = (c: string) => (upright ? 1.02 : ctx.measureText(c).width / EM);
  const letters: Letter[] = [], stars: { angle: number; from: number; part: number }[] = [];
  VERSES[locale].forEach((lines, i) => {
    const run = lines.map(line => [...line]), room = 0.9 * HALF * RING.verse;
    const total = run.flat().reduce((sum, c) => sum + long(c), 0) + GAP[locale] * (run.length - 1);
    const size = min(BIGGEST[locale], room / total), turn = (em: number) => em * size / RING.verse;
    let angle = i * HALF - turn(total) / 2 + 0.012, written = 0;
    run.forEach((line, n) => {
      if (n) { stars.push({ angle: angle + turn(GAP[locale]) / 2, from: 0.2 + 0.75 * written / total, part: i + 1 }); angle += turn(GAP[locale]); }
      for (const char of line) {
        const own = long(char), a = angle + turn(own) / 2;
        if (char !== ' ') letters.push({ x: cos(a) * RING.verse, y: sin(a) * RING.verse, size: size * CELL / EM, turn: a + (upright ? 0 : HALF), char, part: i + 1, from: 0.2 + 0.75 * written / total, long: 0.05 });
        angle += turn(own);
        written += own;
      }
    });
  });
  const made = { letters, stars, atlas: atlasOf(ctx, chars) };
  kept.set(locale, made);
  return made;
}

/** 節の切れ目の、金の星 */
export function stars(pen: Pen, all: { angle: number; from: number; part: number }[]) {
  for (const { angle, from, part } of all) pen.star(cos(angle) * RING.verse, sin(angle) * RING.verse, 0.034, 0.026, angle, { hue: HUE.gold, ring: 3, part, from, to: from + 0.05 });
}

/** 字の形を、縁からの遠さの絵にする。小さな絵のまま、どの大きさで描いても、縁がくっきり出る */
function atlasOf(ctx: CanvasRenderingContext2D, chars: string[]): Atlas {
  const across = ceil(sqrt(chars.length)), down = ceil(chars.length / across), width = across * CELL, height = down * CELL, pixels = new Uint8Array(width * height);
  const out = new Float64Array(CELL * CELL), into = new Float64Array(CELL * CELL), far = 1e12;
  chars.forEach((char, n) => {
    ctx.clearRect(0, 0, CELL, CELL);
    ctx.fillText(char, CELL / 2, CELL / 2 + EM * 0.37);
    const { data } = ctx.getImageData(0, 0, CELL, CELL);
    for (let i = 0; i < CELL * CELL; i++) {
      const a = data[i * 4 + 3] / 255, d = 0.5 - a;
      out[i] = a <= 0 ? far : a >= 1 ? 0 : Math.max(0, d) ** 2;
      into[i] = a <= 0 ? 0 : a >= 1 ? far : Math.max(0, -d) ** 2;
    }
    spread(out);
    spread(into);
    const [left, top] = [n % across * CELL, Math.floor(n / across) * CELL];
    for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
      const i = y * CELL + x, d = sqrt(out[i]) - sqrt(into[i]);
      pixels[(top + y) * width + left + x] = min(255, Math.max(0, round(255 * (0.5 - d / (2 * SPREAD)))));
    }
  });
  const place = new Map(chars.map((char, n) => [char, [n % across / across, Math.floor(n / across) / down, 1 / across, 1 / down] as [number, number, number, number]]));
  return { pixels, width, height, cell: char => place.get(char)!, reach: 2 * SPREAD / CELL };
}

/** いちばん近い 0 までの遠さの 2 乗。たてと横に分けて求める（Felzenszwalb と Huttenlocher の方法） */
const line = new Float64Array(CELL), foot = new Int16Array(CELL), edge = new Float64Array(CELL + 1);
function spread(grid: Float64Array) {
  const pass = (at: number, step: number) => {
    for (let q = 0; q < CELL; q++) line[q] = grid[at + q * step];
    let k = 0;
    foot[0] = 0; edge[0] = -Infinity; edge[1] = Infinity;
    for (let q = 1; q < CELL; q++) {
      let s = 0;
      do { const v = foot[k]; s = (line[q] + q * q - line[v] - v * v) / (2 * q - 2 * v); } while (s <= edge[k] && --k > -1);
      k++; foot[k] = q; edge[k] = s; edge[k + 1] = Infinity;
    }
    k = 0;
    for (let q = 0; q < CELL; q++) { while (edge[k + 1] < q) k++; grid[at + q * step] = (q - foot[k]) ** 2 + line[foot[k]]; }
  };
  for (let x = 0; x < CELL; x++) pass(x, CELL);
  for (let y = 0; y < CELL; y++) pass(y * CELL, 1);
}
