import type { Draw, Look } from './index';
import { aim, paintMark, sheetOf, wipe } from './paint';

/** 1 本の走査線の高さ（px）と、裂ける帯を選び直す間隔（秒） */
const LINE = 2;
const RETUNE = 0.1;

/** 荒れ方（0〜1）。2 回大きく乱れ、あいだに一度だけ、つながりかける */
export function storm(at: number) {
  const swell = (from: number, to: number) => (at <= from || at >= to ? 0 : Math.sin(((at - from) / (to - from)) * Math.PI) ** 0.7);
  return Math.max(swell(-0.12, 0.42), 0.13, swell(0.5, 0.97)) * Math.min(1, (1 - at) * 12);
}

/**
 * 信号の乱れ：走査線ごとに横へずれ、赤と青緑の像が左右へ離れる。ところどころの帯だけが、大きく持っていかれる。
 * 明るさは変えず、ずれるだけにする（点滅させない）。
 */
export function signal(look: Look): Draw {
  const { ctx, width, height, ratio, unit, left, top, red, cyan, ink } = look;
  const sheets = [red, cyan, ink].map(colour => ({ colour, pen: sheetOf(width * ratio, height * ratio) }));
  let [tuned, bands] = [-1, [] as { from: number; to: number; pull: number }[]];
  return (at, now) => {
    const force = storm(at);
    const turn = Math.floor(now / RETUNE);
    if (turn !== tuned) {
      tuned = turn;
      bands = Array.from({ length: Math.round(force * 6) }, () => {
        const from = top + (Math.random() * 1.1 - 0.05) * 120 * unit;
        const pull = (Math.random() - 0.5) * 2;
        return { from, to: from + 3 + Math.random() ** 2 * height * 0.13, pull: Math.sign(pull) * Math.abs(pull) ** 0.6 * width * 0.24 * force };
      });
    }
    const [gaze, letter] = [look.gaze(), look.letter()];
    for (const { colour, pen } of sheets) {
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, pen.canvas.width, pen.canvas.height);
      aim({ ...look, ctx: pen });
      paintMark(pen, colour, gaze, letter);
    }
    wipe(look);
    const away = unit * (1 + 7 * force);
    for (let y = 0; y < height; y += LINE) {
      const high = (y - top) / unit;
      // ゆっくりしたうねりに、細かい震えを重ねる
      let shift = force * unit * (5 * Math.sin(high * 0.09 + now * 9) + 2.4 * Math.sin(high * 0.33 - now * 23) + 1.6 * (Math.random() - 0.5));
      for (const { from, to, pull } of bands) if (y >= from && y < to) shift += pull;
      const lag = away * (1 + 0.8 * Math.sin(high * 0.05 + now * 5));
      [-lag, lag, 0].forEach((side, i) => {
        ctx.globalAlpha = i < 2 ? 0.9 : 1;
        ctx.drawImage(sheets[i].pen.canvas, 0, y * ratio, width * ratio, LINE * ratio, shift + side, y, width, LINE);
      });
    }
    // 持っていかれた帯の先に、信号の切れはしが細く残る
    ctx.globalAlpha = 0.8;
    for (const { from, pull } of bands) {
      ctx.fillStyle = pull > 0 ? red : cyan;
      ctx.fillRect(left + 60 * unit + pull * 1.6, from, pull * 0.9, 1.5);
    }
  };
}
