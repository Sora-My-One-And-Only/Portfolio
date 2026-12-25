import { BOW, EAR, HEAD, HEXAGON, MARK } from '../mark-shape';
import type { Draw, Look } from './index';
import { aim, floatEyes, mirrored, sheetOf, trace, wipe } from './paint';

/** 横線の間隔と、線を折る間隔（マークを 120 とした長さ） */
const ROW = 2.05;
const COLUMN = 1;
/** いちばん盛り上がったときの高さ */
const RISE = 13;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (from: number, to: number, at: number) => { const t = clamp((at - from) / (to - from)); return t * t * (3 - 2 * t); };

/** 盛り上がり：平らな線の下から、ゆっくり押し上がり、息をして、一度沈んでから、ぐっとこちらへ迫り、切れる */
export function rise(at: number) {
  const breath = 1 + 0.07 * Math.sin(at * 26);
  return ease(0.05, 0.34, at) * breath * (1 - 0.55 * ease(0.62, 0.72, at)) + 1.25 * ease(0.74, 0.86, at) - 1.7 * ease(0.93, 1, at) * ease(0.05, 0.34, at);
}

/** マークの面を、高さの地図にする（顔がいちばん高く、耳・リボン・枠の順に低い）。角ばった崖にならないよう、縦横にぼかす。bare なら、枠を付けない（lib/page-fx/rise.ts） */
export function heights(bare = false) {
  const pen = sheetOf(MARK, MARK);
  pen.globalAlpha = 0.4;
  pen.lineWidth = 5;
  if (!bare) { trace(pen, HEXAGON); pen.stroke(); }
  pen.globalAlpha = 0.72;
  mirrored(pen, () => pen.fill(new Path2D(EAR)));
  for (const loop of BOW) { trace(pen, loop); pen.fill(); }
  pen.globalAlpha = 1;
  pen.beginPath();
  pen.ellipse(HEAD.x, HEAD.y, HEAD.rx, HEAD.ry, 0, 0, Math.PI * 2);
  pen.globalCompositeOperation = 'destination-out';
  pen.lineWidth = 7;
  pen.stroke();
  pen.fill();
  pen.globalCompositeOperation = 'source-over';
  pen.fill();
  const { data } = pen.getImageData(0, 0, MARK, MARK);
  let map = Float32Array.from({ length: MARK * MARK }, (_, i) => data[i * 4 + 3] / 255);
  for (let pass = 0; pass < 2; pass++) for (const stride of [1, MARK]) {
    const blurred = new Float32Array(map.length);
    for (let i = 0; i < map.length; i++) {
      let sum = 0;
      for (let step = -1; step <= 1; step++) sum += map[i + step * stride] ?? 0;
      blurred[i] = sum / 3;
    }
    map = blurred;
  }
  return (x: number, y: number) => {
    const [i, j] = [Math.floor(x), Math.floor(y)];
    if (i < 0 || j < 0 || i >= MARK - 1 || j >= MARK - 1) return 0;
    const [u, v, at] = [x - i, y - j, j * MARK + i];
    return (map[at] * (1 - u) + map[at + 1] * u) * (1 - v) + (map[at + MARK] * (1 - u) + map[at + MARK + 1] * u) * v;
  };
}

/**
 * 盛り上がる線：平らな横線の下から、うさぎの形が押し上がってくる。線の向こうに、何かが立っているように見せる。
 * 顔は、見ている先（マウスのほう）へ、少しだけ寄る。目だけは線にせず、そのまま浮かべる。
 */
export function ridges(look: Look): Draw {
  const { ctx, unit, ink, width, left, height, top } = look;
  const land = heights();
  const [from, to] = [-left / unit, (width - left) / unit];
  const [first, last] = [-top / unit + 16, (height - top) / unit - 2];
  return (at, now) => {
    const lift = rise(at);
    const gaze = look.gaze();
    const lean = { x: (gaze[0].x + gaze[1].x) / 2, y: (gaze[0].y + gaze[1].y) / 2 };
    const high = (x: number, y: number) => {
      const body = land(x - lean.x, y - lean.y);
      const grain = Math.sin(x * 0.55 + now * 3 + y) * Math.sin(x * 0.21 - now * 2.2 + y * 1.7);
      return body * RISE * lift * (0.88 + 0.2 * grain) + 0.35 * grain;
    };
    wipe(look);
    aim(look);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'butt';
    for (let y = first; y <= last; y += ROW) {
      const points: [number, number, number][] = [];
      for (let x = from; x <= to; x += COLUMN) { const body = land(x - lean.x, y - lean.y); points.push([x, y - high(x, y), body]); }
      const run = () => { ctx.beginPath(); points.forEach(([x, up], i) => (i ? ctx.lineTo(x, up) : ctx.moveTo(x, up))); };
      // 手前の山が、奥の線を隠す
      run();
      ctx.lineTo(to, y + 1);
      ctx.lineTo(from, y + 1);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = ink;
      // 端へ行くほど、薄く消える
      ctx.lineWidth = 0.5;
      ctx.globalAlpha = 0.42;
      run();
      ctx.stroke();
      ctx.lineWidth = 0.95;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      points.forEach(([x, up, body], i) => {
        if (body < 0.16) return;
        if (i && points[i - 1][2] >= 0.16) ctx.lineTo(x, up);
        else ctx.moveTo(x, up);
      });
      ctx.stroke();
    }
    // 線の集まりが、四角い板に見えないよう、まわりへ溶かす
    ctx.save();
    ctx.translate(60, 58);
    ctx.scale(1, 0.8);
    const fade = ctx.createRadialGradient(0, 0, 58, 0, 0, 104);
    fade.addColorStop(0, '#000');
    fade.addColorStop(1, 'transparent');
    ctx.fillStyle = fade;
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillRect(-300, -300, 600, 600);
    ctx.restore();

    const open = ease(0.24, 0.4, at) * (1 - ease(0.95, 1, at));
    floatEyes(look, open, RISE * lift * 0.8);
  };
}
