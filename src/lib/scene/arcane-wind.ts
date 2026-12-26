import type { Batch, Inker, Leaf } from './arcane-ink';
import type { Box } from './arcane-draws';
import { EMBLEMS, trace } from './arcane-glyphs';
import { HUE, Pen, chance, type Hand, type Point } from './arcane-pen';
import { toScreen, type View } from './arcane-sheet';

/**
 * 連絡先の章の、つむじ風。3 重の輪で、内側ほど速く回る。風には、木の葉と手紙が乗っている。
 * マウスでなでると、その向きに押されて速くなる。「メールを送る」を押すと、真ん中の手紙が、渦に乗って飛んでいく
 */
const { PI, sin, cos, exp, min, max } = Math, TAU = PI * 2;
/** 輪ごとの、内と外の半径・ふだんの速さ（1 秒に何ラジアン） */
const LAYERS = [[0.42, 0.56, 0.17], [0.56, 0.72, 0.11], [0.72, 0.86, 0.07]] as const;
/** 手紙が飛んでいる長さと、次の手紙が書かれるまで・書き終わるまで（秒） */
const FLY = 1.7, NEXT = 2.6, WRITE = 1.5;

/** gust は、いまの勢い（0 がふだん）。sent は、手紙を出してからの秒数（出していなければ負）。away は、手紙が竜に折られて、飛んでいる間（arcane-bird.ts）、near は、手紙が指されているか */
export const wind = { turned: [0, 0, 0], gust: 0, push: 0, sent: -1, away: false, near: 0, /** 手紙が、いま画面のどこにあるか（px とラジアン）。うしろの色を抜いておくのに使う。grown は、どれだけ見えているか、dx・dy は、渦の真ん中からのずれ */ mail: { x: 0, y: 0, w: 0, h: 0, turn: 0, grown: 0, dx: 0, dy: 0 } };
/** 風を起こす。by は、右回りが正 */
export const blow = (by: number) => { wind.push = max(-3.2, min(3.2, wind.push + by)); };
/** 手紙を出す。まだ飛んでいる間は出さず、false を返す */
export const send = () => { const free = !wind.away && (wind.sent < 0 || wind.sent > NEXT); if (free) wind.sent = 0; return free; };

/** 時計を進める。勢いがあれば true */
export function stepWind(dt: number, calm: boolean) {
  if (calm) { wind.sent = -1; return false; }
  if (wind.sent >= 0) { wind.sent += dt; if (wind.sent < 0.9) blow(dt * 3.4); if (wind.sent > NEXT + WRITE) wind.sent = -1; }
  wind.push *= exp(-dt * 0.9);
  wind.gust += (wind.push - wind.gust) * (1 - exp(-dt * 4));
  LAYERS.forEach(([, , speed], i) => { wind.turned[i] += dt * speed * (1 + wind.gust * 5.5); });
  return Math.abs(wind.gust) > 0.05 || (wind.sent >= 0 && wind.sent < NEXT + WRITE);
}

/** 渦にそった 1 すじ。a から long だけ、外へ広がりながら進む */
function along(r: number, a: number, long: number, open: number): Point[] {
  const steps = Math.ceil(long * 16) + 5;
  return Array.from({ length: steps + 1 }, (_, i) => { const t = i / steps, far = r * exp(open * long * t); return [cos(a + long * t) * far, sin(a + long * t) * far]; });
}

function leaf(pen: Pen, x: number, y: number, size: number, turn: number, hand: Hand) {
  const put = (u: number, v: number): Point => [x + (cos(turn) * u - sin(turn) * v) * size, y + (sin(turn) * u + cos(turn) * v) * size], side = (way: number) => Array.from({ length: 12 }, (_, i) => { const t = i / 11; return put(t * 2 - 1, way * 0.46 * sin(t * PI) ** 0.8 * (1 - 0.25 * t)); });
  pen.stroke(side(1), hand); pen.stroke(side(-1), hand);
  pen.stroke([put(-1.35, 0.1), put(-1, 0), put(0, 0.05), put(0.9, 0)], { ...hand, w: hand.w * 0.7 });
  for (const u of [-0.4, 0, 0.4]) for (const way of [-1, 1]) pen.stroke([put(u, 0.02), put(u + 0.26, way * 0.26)], { ...hand, w: hand.w * 0.5 });
}

function layer(i: number) {
  const pen = new Pen(), [near, far] = LAYERS[i], many = [9, 12, 15][i], n = i * 40;
  for (let k = 0; k < many; k++) {
    const a = TAU * (k + 0.7 * chance(n + k)) / many, r = near + (far - near) * chance(n + k * 3.1), long = 0.7 + 0.9 * chance(n + k * 1.7), from = 0.1 + i * 0.12 + 0.3 * k / many;
    const hairs = 2 + Math.floor(3 * chance(n + k * 2.9)), main = 0.0065 + 0.0065 * chance(n + k * 5.3);
    for (let h = 0; h < hairs; h++) pen.stroke(along(r + h * 0.0145, a + h * 0.07 + 0.1 * chance(k * 7 + h), long * (1 - 0.16 * h), 0.13), { w: h ? 0.0026 : main, hue: h === 2 ? HUE.gold : h ? HUE.wind : k % 3 ? HUE.wind : HUE.ink, from: from + h * 0.03, to: from + 0.3 + h * 0.03, taper: [0.45, 0.6] });
  }
  // 風に乗った木の葉
  for (let k = 0; k < [1, 3, 4][i]; k++) { const a = TAU * (k + 0.5 * chance(n + k + 50)) / [1, 3, 4][i] + i * 1.3, r = near + (far - near) * (0.3 + 0.5 * chance(n + k * 4.7)); leaf(pen, cos(a) * r, sin(a) * r, 0.032 + 0.014 * chance(k + n), a + PI / 2 + chance(k * 3 + n) - 0.3, { w: 0.0042, hue: k % 2 ? HUE.gold : HUE.wind, from: 0.5 + k * 0.06, to: 0.8 + k * 0.05 }); }
  return pen;
}

/** 封をした手紙。横の長さの半分が 1 */
const TALL = 0.66;
function letter() {
  const pen = new Pen(), H = TALL, hue = HUE.wind, line = (ax: number, ay: number, bx: number, by: number, w: number, from: number, own: number = hue) => pen.line(ax, ay, bx, by, { w, hue: own, from, to: from + 0.16 });
  line(-1.02, -H, 1.03, -H, 0.026, 0.0); line(1, -H - 0.02, 1, H + 0.03, 0.038, 0.12); line(1.03, H, -1.03, H, 0.044, 0.24); line(-1, H + 0.02, -1, -H - 0.02, 0.024, 0.36);
  // ふた。あごの所だけ、丸くとがる
  for (const lag of [0, 0.03]) pen.stroke([[-1, -H], [-0.5, -0.17 + lag], [-0.14, 0.1 + lag], [0, 0.14 + lag], [0.14, 0.1 + lag], [0.5, -0.17 + lag], [1, -H]], { w: lag ? 0.009 : 0.026, hue: lag ? HUE.gold : hue, from: 0.44, to: 0.64 });
  line(-1, H, -0.3, 0.02, 0.012, 0.56); line(1, H, 0.3, 0.02, 0.012, 0.6);
  // ふたの影と、右下の影の斜線
  for (let i = 0; i < 30; i++) { const x = -0.9 + i * 0.062, top = -H + (H + 0.12) * (1 - Math.abs(x)) + 0.05; if (Math.abs(x) > 0.24) line(x, top, x - 0.05, top + 0.09 + 0.06 * chance(i), 0.0075, 0.6 + i * 0.005); }
  for (let i = 0; i < 34; i++) { const x = -0.94 + i * 0.056; line(x, H - 0.03, x + 0.05, H - 0.03 - (0.08 + 0.1 * chance(i)) * (0.5 + 0.5 * x), 0.0075, 0.62 + i * 0.005); }
  // 封ろう。押しつけた縁が、丸くはみ出している
  pen.stroke(Array.from({ length: 41 }, (_, i) => { const a = TAU * i / 40, r = 0.262 + 0.022 * sin(a * 5 + 1) + 0.01 * sin(a * 9); return [cos(a) * r, 0.14 + sin(a) * r] as Point; }), { w: 0.036, hue, from: 0.66, to: 0.84 });
  pen.arc(0.205, 1, 1 + TAU, { w: 0.012, hue: HUE.gold, from: 0.7, to: 0.88 }, 0, 0.14);
  pen.shape(trace(EMBLEMS[3], 5) as Point[][], 0, 0.14, 0.34 / 100, 0, { w: 0.024, hue, from: 0.76, to: 0.96 });
  return pen;
}

/** つむじ風と手紙を描く用意。round は渦の、mail は手紙の、部品の場所 */
export function whirl(ink: Inker) {
  let layers: Batch[] | null = null, post: Batch | null = null;
  const fresh = new Float32Array(16);
  return (own: View, round: Box, mail: Box | undefined, drawn: Float32Array, base: number, clock: number): Leaf[] => {
    layers ??= LAYERS.map((_, i) => ink.lines(layer(i)));
    post ??= ink.lines(letter());
    const r = round.w / 2, [x, y] = toScreen([round.x + r, round.y + round.h / 2], own), leaves: Leaf[] = layers.map((lines, i) => ({ lines, drawn, base: base * r, view: { x, y, turn: own.turn + wind.turned[i], unit: own.unit * r } }));
    if (!mail) return leaves;
    const put = (view: View, shown: number, own_: Float32Array) => { const grown = wind.away ? 0 : shown; if (!wind.away) leaves.push({ lines: post!, drawn: own_, base: base * (mail.w / 2), view }); wind.mail = { x: view.x, y: view.y, w: view.unit, h: view.unit * TALL, turn: view.turn, grown, dx: view.x - x, dy: view.y - y }; };
    const half = mail.w / 2, lift = min(1, Math.abs(wind.gust) * 0.8), t = wind.sent < 0 ? -1 : wind.sent / FLY;
    const bob: Point = [mail.x + half + sin(clock * 0.9) * 0.004, mail.y + mail.h / 2 + sin(clock * 1.35) * 0.007 - lift * 0.02 - wind.near * 0.012];
    if (t >= 0 && t < 1) {
      // 渦の向きに、外へ外へと巻かれて、紙の外まで飛んでいく
      const p = t * t * (1.6 - 0.6 * t), a = -PI / 2 - 0.5 + p * 5.2, far = r * 2.9 * p ** 1.25, at = toScreen([bob[0] + cos(a) * far, bob[1] + sin(a) * far], own);
      put({ x: at[0], y: at[1], turn: own.turn - 0.06 + p * 4.6, unit: own.unit * half * (1 - 0.45 * p) }, 1, drawn);
    } else {
      // 出したあとは、少しして、次の手紙が書かれる
      const written = wind.sent < 0 ? 1 : max(0, (wind.sent - NEXT) / WRITE), at = toScreen(bob, own);
      fresh.set(drawn); fresh[0] = min(drawn[0], written);
      put({ x: at[0], y: at[1], turn: own.turn - 0.06 + sin(clock * 0.7) * 0.022 + wind.gust * 0.05 + wind.near * 0.05 * sin(clock * 6), unit: own.unit * half }, min(1, fresh[0] * 1.6), wind.sent < 0 ? drawn : fresh.slice());
    }
    return leaves;
  };
}
