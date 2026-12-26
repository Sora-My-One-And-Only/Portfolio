import { INK, INKS, blob, brush, dice, mix, ramp } from './arcane-brush';
import { soundFX } from '../sound';
import { struck, type Doodler } from './arcane-doodle';
import { POSES, between, gallop, hare } from './arcane-hare';
import { RING, WIDE, home } from './arcane-sheet';
import { pour } from './arcane-splash';

/**
 * プロフィールの余白に、羽根ペンから落ちた、墨のしみ。押すと、しみの中からうさぎが耳を出し、あたりを見まわして、飛び出していく：
 * 紙を回して読む画面では、右の呪文の帯の色の中へ飛びこみ、縦に流れる画面では、紙の外まで走っていく。しばらくすると、また 1 滴落ちてくる
 */
const { sin, cos, PI, min, max, sqrt, random, sign, abs, atan2 } = Math;
/** 顔を出す・見まわす・飛び出すまで（秒） */
const PEEK = 0.5, LOOK = 1.25, OUT = 1.5;
/** いなくなってから、次の 1 滴が落ちるまで・落ちている間 */
const AWAY = 4.5, FALL = 0.34;
/** ひと跳び。from・to は、しみからの遠さ（px）、high は高さ（うさぎの目もり） */
interface Hop { from: number; to: number; high: number; at: number; long: number }

/** 行き先まで、何回で跳ぶか */
function route(goal: number, u: number): Hop[] {
  const way = sign(goal), far = abs(goal);
  if (WIDE.matches) return [{ from: 0, to: goal * 0.36, high: 13, at: OUT, long: 0.36 }, { from: goal * 0.36, to: goal + way * 40 * u, high: 34, at: OUT + 0.44, long: 0.58 }];
  const many = Math.ceil(far / (70 * u));
  return Array.from({ length: many }, (_, i) => ({ from: way * far * i / many, to: way * far * (i + 1) / many, high: i ? 9 : 14, at: OUT + i * 0.26, long: 0.26 }));
}

export const blot: Doodler = calm => {
  let since = -1, near = 0, hops: Hop[] = [], goal = 0, u = 1, spilt = false, dropped = 9;
  let drops: { a: number; far: number; size: number; long: number; seed: number }[] = [];
  let place = { x: 0, y: 0 };
  return {
    sounds: ['pop', 'pat', 'splash'],
    poke: ({ x, y }) => {
      if (calm) { since = since < 0 ? 0 : -1; soundFX.playEgg('pop'); return; }
      if (since >= 0 || dropped < FALL + 0.3) return;
      since = 0;
      place = { x, y };
      const own = home(1);
      // 帯の内側の線は、画面の高さで少しずつ左へ寄る。跳び上がった高さで測る
      goal = WIDE.matches ? own.x + sqrt((RING.inner * own.unit) ** 2 - (y - 30 * u - own.y) ** 2) - x : -x - 50;
      hops = route(goal, u);
      spilt = false;
      drops = Array.from({ length: 16 }, () => ({ a: PI * (0.55 + 0.9 * random()), far: (12 + 46 * random()) * u, size: 0.8 + 2.6 * random() ** 2, long: 0.24 + 0.3 * random(), seed: random() * 90 }));
    },
    draw: ({ ctx, w, h, t, dt }, { near: over }) => {
      // しみの場所は、styles/world-arcane-eggs.css の translate とそろえる
      const wide = WIDE.matches, x0 = wide ? w * 0.3 : w - 90, y0 = h * 0.62, way = wide ? 1 : -1;
      u = h / (wide ? 232 : 158);
      near = calm ? Number(over) : near + (Number(over) - near) * (1 - Math.exp(-dt * 10));
      if (since >= 0 && !calm) {
        // 耳が、しみを破って出る音と、紙を蹴る音
        if (struck(since, since + dt, 0.1)) soundFX.playEgg('pop');
        hops.forEach((hop, i) => { if (struck(since, since + dt, hop.at)) soundFX.playEgg('pat', { level: max(0.45, 1 - i * 0.09), rate: i ? 1.1 : 0.85, vary: 0.08 }); });
        since += dt;
      }
      if (struck(dropped, dropped + dt, FALL)) soundFX.playEgg('pat', { level: 0.7, rate: 1.3 });
      dropped += dt;
      const end = hops.at(-1), over_ = end ? end.at + end.long : 0;
      if (since > over_ + AWAY && !calm && end) { since = -1; dropped = 0; hops = []; }
      ctx.save();
      ctx.translate(x0, y0);
      const away = since < 0 || calm ? 0 : ramp(OUT - 0.05, OUT + 0.3, since);
      // 落ちてくる 1 滴
      if (dropped < FALL) { const p = dropped / FALL, y = -h * 0.6 * (1 - p * p); brush(ctx, [[0, y - 15 * u], [0, y - 7 * u], [0, y]], q => 3.4 * u * q ** 1.4, INK); ctx.restore(); return; }
      const splat = 1 + 0.5 * Math.exp(-(dropped - FALL) * 9) * cos((dropped - FALL) * 22);
      // しみ。うさぎが出ていくと、墨を持っていかれて、小さくなる
      const r = 9.6 * u * splat * (1 - 0.86 * away) * (1 + 0.05 * near * sin(t * 9));
      const puddle = () => { ctx.save(); ctx.scale(1.12, 0.74); blob(ctx, 0, 0, r, INK, 5, 0.17); ctx.restore(); };
      // ペンの先から、ここまで垂れてきた跡
      ([[-17, -7, 2.5], [-27, -13, 1.6], [-34, -21, 1.1], [13, 7, 1.7]] as const).forEach(([x, y, size], i) => blob(ctx, x * u, y * u, size * u, INK, i + 3, 0.12));
      puddle();
      const figure = (draw: () => void) => { ctx.save(); ctx.scale(u * 0.86 * way, -u * 0.86); draw(); ctx.restore(); };
      if (calm && since >= 0) figure(() => { ctx.translate(2, 2); hare(ctx, POSES.sit); });
      else if (since < OUT) {
        // しみの中から、耳、顔の順に出てくる。指しただけのときは、耳の先だけがのぞく
        const up = since < 0 ? near * 13 : mix(13, 45, ramp(0.06, PEEK, since)) + 9 * ramp(OUT - 0.18, OUT, since) - 5 * ramp(LOOK, OUT - 0.18, since);
        const turned = since > PEEK + 0.18 && since < LOOK - 0.12 ? -1 : 1, twitch = sin(t * 13) * near * 1.2;
        if (up > 0.4) figure(() => {
          ctx.beginPath(); ctx.rect(-60, 0, 120, 90); ctx.clip();
          ctx.scale(turned, 1);
          const pose = between(POSES.alert, POSES.alert, 0);
          pose.ear[4] += twitch; pose.ear2[4] -= twitch;
          ctx.translate(-5, up - 70);
          hare(ctx, pose);
        });
        // 手前の縁は、うさぎにかぶせる
        ctx.save(); ctx.beginPath(); ctx.rect(-40 * u, 0, 80 * u, 30 * u); ctx.clip(); puddle(); ctx.restore();
      } else {
        const now = hops.find(hop => since < hop.at + hop.long);
        // 着いた所に、足あとを残す
        for (const hop of hops.slice(0, -1)) { const old = since - hop.at - hop.long; if (old > 0) { ctx.save(); ctx.globalAlpha = 1 - ramp(1.6, 3.4, old); for (const [x, y] of [[-3, 0], [5, 2], [2, -3]]) blob(ctx, hop.to + x * u, y * u, 1.3 * u, INK, x + 9, 0.15); ctx.restore(); } }
        if (now) {
          const p = max(0, (since - now.at) / now.long), x = mix(now.from, now.to, p), y = 4 * now.high * p * (1 - p), slope = atan2(4 * now.high * (1 - 2 * p) * u, abs(now.to - now.from));
          ctx.save();
          if (wide) { ctx.beginPath(); ctx.rect(-w, -h, w + goal, h * 2); ctx.clip(); }
          ctx.translate(x, 0);
          figure(() => { ctx.translate(0, y / 0.86); ctx.rotate(slope * 0.7); hare(ctx, gallop(p).pose); });
          ctx.restore();
        }
      }
      // 帯の色の中へ、飛びこんだところ
      if (wide && end && since > end.at) {
        const p = (goal - end.from) / (end.to - end.from), hit = end.at + end.long * p, old = since - hit, top = -4 * end.high * p * (1 - p) * u;
        if (old > 0) {
          if (!spilt) { spilt = true; soundFX.playEgg('splash', { pan: 0.3 }); pour('about', place.x + goal + 6 * u, place.y + top, 40 * u, 0, { stay: 1.4 }); }
          for (const d of drops) {
            const q = min(1, old / d.long), far = d.far * (1 - (1 - q) ** 2.2), x = goal + cos(d.a) * far, y = top - sin(d.a) * far * 0.9 + 26 * u * q * q;
            ctx.globalAlpha = 1 - ramp(1.6, 2.8, old);
            blob(ctx, x, y, d.size * u * mix(0.8, 1.15, q), dice(d.seed) > 0.35 ? INKS[0] : INK, d.seed, 0.12);
          }
          ctx.globalAlpha = 1;
        }
      }
      ctx.restore();
    },
  };
};
