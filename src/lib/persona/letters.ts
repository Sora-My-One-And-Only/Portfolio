import { trace, type Loop } from '../trace';
import { loadWorldFonts } from '../fonts';
import type { Locale } from '../../content/interface-copy';

const N = 230, EM = 170, BASE = 182;

/** 種から決まる、いつも同じ乱れ（-1〜1） */
export const jitter = (seed: number, k: number) => { const v = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };

/** 直線からの離れ方が小さい点を捨てる（Douglas–Peucker）。はさみで切ると、曲線は何本かの直線になる */
function straighten(line: Loop, slack: number): Loop {
  const [a, b] = [line[0], line[line.length - 1]], [dx, dy] = [b[0] - a[0], b[1] - a[1]], long = Math.hypot(dx, dy) || 1;
  let [far, at] = [0, 0];
  for (let i = 1; i < line.length - 1; i++) { const d = Math.abs((line[i][0] - a[0]) * dy - (line[i][1] - a[1]) * dx) / long; if (d > far) { far = d; at = i; } }
  return far <= slack ? [a, b] : [...straighten(line.slice(0, at + 1), slack).slice(0, -1), ...straighten(line.slice(at), slack)];
}
/** 輪は、いちばん左の点と、そこからいちばん遠い点とで、2 本に分けてから直線にする */
function snip(loop: Loop, slack: number): Loop {
  const from = loop.reduce((best, p, i) => (p[0] < loop[best][0] ? i : best), 0), turned = [...loop.slice(from), ...loop.slice(0, from)];
  const to = turned.reduce((best, p, i) => (Math.hypot(p[0] - turned[0][0], p[1] - turned[0][1]) > Math.hypot(turned[best][0] - turned[0][0], turned[best][1] - turned[0][1]) ? i : best), 0);
  return [...straighten(turned.slice(0, to + 1), slack).slice(0, -1), ...straighten([...turned.slice(to), turned[0]], slack).slice(0, -1)];
}

export interface CutLetter {
  /** 輪郭（1em を 100 とする）。y は下向きで、0 が上の端 */
  d: string;
  /** 字の左の端・上の端・幅・高さ */
  x: number; y: number; w: number; h: number;
  /** 送りの幅 */
  step: number;
}
const made = new Map<string, CutLetter>();

/**
 * 書体の 1 字を、はさみで切った紙の形にする：辺はぜんぶ直線で、4 隅が少しずつずれ、画の太さが片方へ寄る。
 * seed を変えると、同じ字でも、切り方が変わる
 */
export function cut(char: string, font: string, seed = 0, { slack = 2.6, warp = 6, fat = 0 }: { slack?: number; warp?: number; fat?: number } = {}): CutLetter {
  const key = `${char}|${font}|${seed}|${slack}|${warp}|${fat}`, known = made.get(key);
  if (known) return known;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.font = font.replace('$', `${EM}px`);
  ctx.textAlign = 'center';
  ctx.lineJoin = 'miter';
  ctx.fillText(char, N / 2, BASE);
  if (fat) { ctx.lineWidth = fat; ctx.strokeText(char, N / 2, BASE); }
  const step = ctx.measureText(char).width / EM * 100, loops = trace(ctx.getImageData(0, 0, N, N).data, N).map(loop => snip(loop, slack)).filter(loop => loop.length > 2);
  const all = loops.flat(), [x0, x1] = [Math.min(...all.map(p => p[0])), Math.max(...all.map(p => p[0]))], [y0, y1] = [Math.min(...all.map(p => p[1])), Math.max(...all.map(p => p[1]))];
  const off = Array.from({ length: 8 }, (_, k) => jitter(seed + char.charCodeAt(0) * 0.37, k) * warp);
  const spots = loops.map(loop => loop.map(([x, y]): [number, number] => {
    const [u, v] = [(x - x0) / Math.max(1, x1 - x0), (y - y0) / Math.max(1, y1 - y0)], mix = (k: number) => (off[k] * (1 - u) + off[k + 2] * u) * (1 - v) + (off[k + 4] * (1 - u) + off[k + 6] * u) * v;
    return [(x + mix(0) - N / 2) / EM * 100, (y + mix(1) - (BASE - EM * 0.88)) / EM * 100];
  }));
  const flat = spots.flat(), [left, top] = [Math.min(...flat.map(p => p[0])), Math.min(...flat.map(p => p[1]))];
  const letter = {
    d: spots.map(loop => 'M' + loop.map(([x, y]) => `${(x - left).toFixed(1)} ${(y - top).toFixed(1)}`).join('L') + 'Z').join(''),
    x: left, y: top, w: Math.max(...flat.map(p => p[0])) - left, h: Math.max(...flat.map(p => p[1])) - top, step,
  };
  made.set(key, letter);
  return letter;
}

const [SANS_JP, SERIF_JP, DELA, REGGAE] = ['900 $ "Noto Sans JP", sans-serif', '900 $ "Noto Serif JP", serif', '400 $ "Dela Gothic One", sans-serif', '400 $ "Reggae One", sans-serif'];
const [SANS_SC, SERIF_SC, HUANG] = ['900 $ "Noto Sans SC", sans-serif', '900 $ "Noto Serif SC", serif', '400 $ "ZCOOL QingKe HuangYou", sans-serif'];
const [ANTON, BOWLBY, SLAB, ABRIL] = ['400 $ "Anton", sans-serif', '400 $ "Bowlby One", sans-serif', '400 $ "Alfa Slab One", serif', '400 $ "Abril Fatface", serif'];
/** 雑誌・新聞・ちらしのように、字ごとに違う書体から切り抜く。前にあるものほど、よく使う */
const PAPERS = { ja: [DELA, REGGAE, SANS_JP, SERIF_JP], zh: [SANS_SC, SERIF_SC, HUANG, SANS_SC], latin: [BOWLBY, ANTON, SLAB, BOWLBY], en: [BOWLBY, ANTON, SLAB, ABRIL] };
const LATIN = /[\u0020-\u024f\u2010-\u2027]/;

/** 何番目の字に、どの書体を使うか。loud は、読みまちがえないよう、太い書体だけにする */
export function faceOf(char: string, i: number, locale: 'ja' | 'zh' | 'en', loud: boolean) {
  const pool = PAPERS[LATIN.test(char) ? (locale === 'en' ? 'en' : 'latin') : locale === 'en' ? 'ja' : locale], many = loud ? 3 : 4;
  return pool[(i * 7 + Math.floor((jitter(i + char.charCodeAt(0), 9) + 1) * 8)) % many];
}
/** 曲線の多い欧文は大きく、画の多い漢字は細かく切る */
export const slackOf = (char: string) => (LATIN.test(char) ? 3.8 : /[\u3040-\u30ff]/.test(char) ? 2.8 : 2);

export interface Order { char: string; font: string; seed: number }
let line = Promise.resolve();
/** 字体の読み込みは並行して待つ。切り出す作業だけを順番にし、通信失敗で見出しの数だけ待たせない。 */
export async function prepare(orders: Order[], locale: Locale) {
  const fonts = Promise.resolve(loadWorldFonts('persona', locale)).then(() =>
    Promise.all([...new Set(orders.map(one => one.font))].map(font => {
      const text = orders.filter(one => one.font === font).map(one => one.char).join('');
      return document.fonts?.load(font.replace('$', '100px'), text).catch(() => []);
    })));
  let timer = 0;
  try {
    await Promise.race([fonts, new Promise<void>(resolve => { timer = window.setTimeout(resolve, 1800); })]);
  } finally {
    clearTimeout(timer);
  }
  const mine = line.then(async () => {
    let from = performance.now();
    for (const { char, font, seed } of orders) {
      const letter = cut(char, font, seed, { slack: slackOf(char) });
      if (!letter.d) throw Error('Missing glyph');
      if (performance.now() - from > 7) { await new Promise(next => { setTimeout(next, 0); }); from = performance.now(); }
    }
  });
  line = mine.catch(() => {});
  return mine;
}
