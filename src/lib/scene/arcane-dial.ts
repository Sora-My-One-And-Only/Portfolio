import { PROJECTS_DATA } from '../../content/works';
import type { Box } from './arcane-draws';
import type { Batch, Inker, Leaf, Words } from './arcane-ink';
import { HUE, Pen } from './arcane-pen';
import { toScreen, type View } from './arcane-sheet';

/**
 * 作品の章の、回る輪。帯に 5 つの作品の名前が書いてあり、真上に来た名前が、いま見ている作品になる。
 * 手で回す・スクロールで送る、のどちらも、行き先（goal）だけを書き換え、輪は、重さのあるものとして追いかける
 */
const { PI, exp, abs, round } = Math, TAU = PI * 2;
/** 1 つ分の角度 */
export const NOTCH = TAU / PROJECTS_DATA.length;
/** 名前を書く帯の真ん中と、字の大きさの上限。輪の外の縁を 1 とする */
export const BAND = { at: 0.905, tall: 0.074 };

/** now は、いまの角度（ラジアン）。held は、手でつかんでいる間 */
export const dial = { now: 0, goal: 0, speed: 0, held: false };

/** i 番目の作品が真上に来るまで、近いほうへ回す */
export function turnTo(i: number, still = false) {
  const to = -i * NOTCH;
  dial.goal = to + round((dial.goal - to) / TAU) * TAU;
  if (still) { dial.now = dial.goal; dial.speed = 0; }
}
/** いまの角度で、真上にいちばん近い作品 */
export const onTop = (angle: number) => ((round(-angle / NOTCH) % PROJECTS_DATA.length) + PROJECTS_DATA.length) % PROJECTS_DATA.length;

/** 時計を進める。まだ動いていれば true */
export function stepDial(dt: number, calm: boolean) {
  if (calm) { dial.now = dial.goal; dial.speed = 0; return false; }
  if (dial.held) { dial.speed = 0; dial.now += (dial.goal - dial.now) * (1 - exp(-dt * 26)); return true; }
  // 遅い端末でも、はじけないように、細かく刻む
  for (let left = dt; left > 0; left -= 0.008) { const t = Math.min(left, 0.008); dial.speed += ((dial.goal - dial.now) * 74 - dial.speed * 13.4) * t; dial.now += dial.speed * t; }
  if (abs(dial.goal - dial.now) + abs(dial.speed) > 0.0006) return true;
  dial.now = dial.goal; dial.speed = 0;
  return false;
}

/** 回る輪の線。外の縁が 1 */
function dialLines() {
  const pen = new Pen(), up = -PI / 2, all = up + TAU, hue = HUE.water;
  pen.arc(0.985, up, all, { w: 0.0095, hue, from: 0, to: 0.42 });
  pen.arc(0.966, up + 1, all + 1, { w: 0.0028, hue, from: 0.04, to: 0.46 });
  pen.arc(0.842, up, all, { w: 0.0072, hue, from: 0.1, to: 0.52 });
  pen.arc(0.826, up + 2, all + 2, { w: 0.0028, hue: HUE.gold, from: 0.14, to: 0.56 });
  pen.hatch(0.838, 0.8, up, all, 0.0165, -0.012, { w: 0.0024, hue, from: 0.3, to: 0.8 });
  // 名前と名前の間の、星と点
  for (let i = 0; i < PROJECTS_DATA.length; i++) {
    const a = up + (i + 0.5) * NOTCH, from = 0.3 + i * 0.08;
    pen.star(Math.cos(a) * BAND.at, Math.sin(a) * BAND.at, 0.052, 0.036, a, { hue: HUE.gold, from, to: from + 0.12 });
    for (const way of [-1, 1]) pen.dots(BAND.at, a + way * 0.075, a + way * 0.135, 2, 0.008, { hue: HUE.gold, from, to: from + 0.14 });
  }
  return pen;
}

/** 輪を描く用意。外の縁を 1 として書いてあるので、部品（round）の大きさに合わせて置く */
export function wheel(ink: Inker) {
  let lines: Batch | null = null;
  return (own: View, round: Box, words: Words | null, drawn: Float32Array, base: number): Leaf => {
    const r = round.w / 2, [x, y] = toScreen([round.x + r, round.y + r], own);
    return { lines: lines ??= ink.lines(dialLines()), words, view: { x, y, turn: own.turn + dial.now, unit: own.unit * r }, drawn, base: base * r };
  };
}
