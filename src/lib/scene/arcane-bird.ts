import { GOLD, INKS, TAU, arc, brush, curve, mix, ramp, type P } from './arcane-brush';
import { soundFX } from '../sound';
import { struck, type Doodler } from './arcane-doodle';
import { blow, wind } from './arcane-wind';

/**
 * 連絡先の、風に浮かんだ手紙。押すと、ひとりでに折りたたまれて、紙の竜になる。
 * つむじ風に乗ってひと回りし、もとの所へ戻ると、また手紙に開く。手紙そのものは紙のほうに描いてあるので、その間だけ隠す（arcane-wind.ts の away）
 */
const { sin, cos, PI, min, max, hypot, atan2 } = Math;
/** 折る・飛ぶ・開くのに、かかる秒数 */
const FOLD = 1.1, FLY = 4.6, OPEN = 0.95;
/** 紙の表と、折って陰になった面、裏の色 */
const PAPER = '#fdfaf1', SHADE = '#e6e2d0', LINING = '#bdd8bb', DEEP = '#94bd99';
type Ctx = CanvasRenderingContext2D;
const to = (a: P, b: P, t: number): P => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

/** 紙の 1 面：塗ってから、折り目を墨でなぞる */
function facet(ctx: Ctx, points: readonly P[], fill: string, line: number, seed: number) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  points.forEach(p => ctx.lineTo(...p));
  ctx.closePath();
  ctx.fill();
  if (line) points.forEach((p, i) => { const q = points[(i + 1) % points.length]; brush(ctx, [p, to(p, q, 0.5), to(p, q, 1.02)], t => line * (0.55 + 0.45 * sin(PI * t)), INKS[3], { seed: seed + i, rough: 0.1 }); });
}
/** 胴の 4 つの角。手紙の四隅が、折られて、ここへ集まる */
const corners = (fold: number, half: number) => { const t = ramp(0, 0.42, fold); return [to([half, -half * 0.66], [0.38, -0.05], t), to([half, half * 0.66], [0.04, 0.3], t), to([-half, half * 0.66], [-0.54, 0.03], t), to([-half, -half * 0.66], [-0.14, -0.2], t)] as const; };
/** 紙の竜。右を向く。fold は、手紙（0）から、竜（1）まで。flap は、羽ばたき（ラジアン） */
function dragon(ctx: Ctx, fold: number, flap: number, line: number, half: number) {
  const limbs = ramp(0.26, 0.72, fold), wings = ramp(0.45, 1, fold), [front, belly, back, top] = corners(fold, half);
  const from = (root: P, x: number, y: number): P => to(root, [x, y], limbs), nod = 0.045 * sin(flap + 0.6);
  /** 羽の点。x は胴にそった場所、s は根もとからの遠さ、side は手前（1）か奥（−1）か */
  const wing = (x: number, s: number, a: number, side: number): P => [mix(-0.1, x, wings) - 0.1 * s * wings, -0.13 + (-sin(a) * s + side * 0.3 * cos(a) * s) * wings];
  const pair = (side: number, fills: readonly [string, string]) => {
    if (wings <= 0.02) return;
    const a = flap, b = flap * 1.3 - 0.16, root: P = [0.2, -0.13], tail: P = [-0.44, -0.05];
    const elbow = wing(0.44, 0.72, a, side), tip = wing(-0.22, 1.78, b, side), rib = wing(-0.5, 1.2, b * 0.94, side), notch = wing(-0.3, 0.86, a, side), hem = wing(-0.78, 0.62, a, side);
    facet(ctx, [root, elbow, notch, hem, tail], fills[0], line, 3);
    facet(ctx, [elbow, rib, notch], fills[1], line, 6);
    facet(ctx, [elbow, tip, rib], fills[0], line, 9);
    brush(ctx, [root, to(root, hem, 0.5), hem], t => line * 0.5 * (1 - t * 0.6), INKS[3]);
  };
  pair(-1, [DEEP, LINING]);
  if (limbs > 0.02) {
    // 尾。だんだん細く、先に矢じりのような折り返し
    const base: P = [-0.44, 0.02], sway = 0.1 * sin(flap - 0.8), hip = from(base, -0.98, 0.13 + sway * 0.4), end = from(base, -1.52, -0.1 + sway);
    facet(ctx, [[-0.3, -0.13], hip, [-0.4, 0.13]], SHADE, line, 12);
    facet(ctx, [to(hip, base, 0.16), end, to(hip, base, -0.05)], PAPER, line, 15);
    facet(ctx, [end, from(base, -1.86, -0.32 + sway), from(base, -1.68, -0.08 + sway), from(base, -1.9, 0.06 + sway)], LINING, line, 18);
    // 首は、途中で 1 度折れる。頭と、うしろへ流れる 2 本の角
    const neck: P = [0.2, -0.1], out = from(neck, 0.58, -0.46 + nod), bend = from(neck, 0.76, -0.26 + nod), nape = from(neck, 0.9, -0.66 + nod), jaw = from(neck, 1.02, -0.42 + nod), brow = from(neck, 1.14, -0.7 + nod), snout = from(neck, 1.58, -0.4 + nod);
    facet(ctx, [from(neck, 0.96, -0.64 + nod), from(neck, 0.42, -0.86 + nod), from(neck, 1.08, -0.72 + nod)], DEEP, line, 22);
    facet(ctx, [[0, -0.2], out, bend, [0.38, 0.03]], SHADE, line, 25);
    facet(ctx, [out, nape, jaw, bend], PAPER, line, 28);
    facet(ctx, [nape, brow, snout, jaw], PAPER, line, 32);
    facet(ctx, [jaw, snout, from(neck, 1.14, -0.36 + nod)], LINING, line, 36);
    facet(ctx, [from(neck, 1.0, -0.66 + nod), from(neck, 0.56, -1.02 + nod), brow], PAPER, line, 40);
    if (limbs > 0.9) { const [x, y] = from(neck, 1.18, -0.57 + nod); brush(ctx, [[x - 0.06, y - 0.03], [x, y - 0.01], [x + 0.06, y + 0.025]], t => 0.024 * sin(PI * t) + 0.005, INKS[3]); }
  }
  facet(ctx, [top, front, belly], PAPER, fold > 0.16 ? line : 0, 44);
  facet(ctx, [top, belly, back], fold > 0.2 ? SHADE : PAPER, fold > 0.16 ? line : 0, 48);
  pair(1, [PAPER, SHADE]);
}
/** 折る前の手紙の線。紙のほうの手紙（arcane-wind.ts の letter）と、同じ所に引く */
function face(ctx: Ctx, fold: number, half: number) {
  const fade = 1 - ramp(0.02, 0.24, fold);
  if (fade <= 0) return;
  const h = half * 0.66, w = half * 0.018, put = (points: readonly P[], width = w) => brush(ctx, points, () => width, INKS[3], { rough: 0.12 });
  const edge = corners(fold, half);
  ctx.save();
  ctx.globalAlpha *= fade;
  edge.forEach((p, i) => put([p, to(p, edge[(i + 1) % 4], 0.5), to(p, edge[(i + 1) % 4], 1.01)], w * (i === 1 ? 1.5 : 1.1)));
  // 折られて小さくなった紙からは、はみ出させない
  ctx.beginPath();
  edge.forEach(p => ctx.lineTo(...p));
  ctx.clip();
  put(curve([[-half, -h], [-0.5 * half, -0.17 * half], [-0.14 * half, 0.1 * half], [0, 0.14 * half], [0.14 * half, 0.1 * half], [0.5 * half, -0.17 * half], [half, -h]], 5));
  put([[-half, h], [-0.3 * half, 0.02 * half]], w * 0.6); put([[half, h], [0.3 * half, 0.02 * half]], w * 0.6);
  put(arc(0, 0.14 * half, 0.262 * half, 0, TAU), w * 1.4);
  brush(ctx, arc(0, 0.14 * half, 0.205 * half, 0, TAU), () => w * 0.6, GOLD);
  ctx.restore();
}

export const bird: Doodler = calm => {
  let since = -1, spun = 0, beaten = 0;
  return {
    sounds: ['fold', 'flap'],
    poke: () => {
      if (calm) { since = since < 0 ? 0 : -1; wind.away = since === 0; soundFX.playEgg('fold'); return; }
      if (since >= 0 || wind.sent >= 0 || wind.mail.grown < 0.9) return;
      since = 0;
      spun = 0;
      soundFX.playEgg('fold');
    },
    draw: ({ ctx, w, h, dt }, { near: over }) => {
      wind.near = calm ? 0 : wind.near + (Number(over && since < 0) - wind.near) * (1 - Math.exp(-dt * 7));
      if (since < 0) return;
      if (!calm) { if (struck(since, since + dt, FOLD + FLY)) soundFX.playEgg('fold', { level: 0.8, rate: 1.12 }); since += dt; }
      wind.away = calm || since < FOLD + FLY + OPEN;
      if (!wind.away) { since = -1; return; }
      // 手紙は、画布の真ん中で、風に揺れている
      const { mail } = wind, cx = w / 2 + mail.dx, cy = h / 2 + mail.dy, wide = mail.w;
      /** 竜の 1 の長さ（px）。手紙の幅の半分は、half になる */
      const unit = wide * 0.64, half = wide / unit;
      if (calm) { ctx.save(); ctx.translate(cx, cy); ctx.scale(unit, unit); dragon(ctx, 1, 0.75, 0.016, half); ctx.restore(); return; }
      const fold = min(ramp(0, FOLD, since), 1 - ramp(FOLD + FLY, FOLD + FLY + OPEN, since)), t = min(1, max(0, (since - FOLD * 0.8) / (FLY + FOLD * 0.2)));
      // つむじ風に乗って、外へふくらみながら 1 周と少し回り、真ん中へ戻る
      const at = (q: number): P => { const e = q + 0.05 * sin(TAU * q), a = -PI * 0.5 - 0.9 + e * TAU * 1.25, r = h * 0.335 * ramp(0, 0.24, q) * (1 - ramp(0.76, 1, q)); return [cos(a) * r * 1.04, sin(a) * r * 0.94]; };
      const here = at(t), ahead = at(min(1, t + 0.006)), before = at(max(0, t - 0.006)), dx = ahead[0] - before[0], dy = ahead[1] - before[1], fast = min(1, hypot(dx, dy) / (h * 0.004));
      const heading = fast > 0.02 ? atan2(dy, dx) : 0, left = cos(heading) < 0, steady = ramp(0.02, 0.6, fast);
      if (t > 0 && t < 0.8) { blow(dt * 1.5); spun += dt; }
      ctx.save();
      ctx.translate(cx + here[0], cy + here[1]);
      // 左へ飛ぶときは、裏返って、いつも腹を下にする。真上と真下を向く所では、紙の厚みだけになる
      const roll = mix(1, max(-1, min(1, cos(heading) * 2.4)), steady), lean = left ? heading - PI : heading;
      ctx.rotate(mix(mail.turn, 0, min(1, fold * 2)));
      ctx.rotate(steady * lean * 0.75);
      const near = 1 + 0.2 * sin(-PI * 0.5 - 0.9 + t * TAU * 1.25) * steady;
      ctx.scale(unit * near * (Math.abs(roll) < 0.16 ? 0.16 * (Math.sign(roll) || 1) : roll), unit * near);
      const beat = since * (7.5 + 3 * sin(since * 1.3));
      // 翼を打ちおろすたびに、紙が鳴る
      if (t > 0.02 && t < 0.97 && sin(beaten) > 0 && sin(beat) <= 0) soundFX.playEgg('flap', { level: 0.5 + 0.5 * steady, pan: here[0] / h, vary: 0.08 });
      beaten = beat;
      dragon(ctx, fold, 0.32 + 0.82 * sin(beat), 0.017 / near, half);
      face(ctx, fold, half);
      ctx.restore();
    },
  };
};
