import { HEXAGON } from '../mark-shape';
import type { Draw, Look } from './index';
import { aim, floatEyes, paintMark, trace, wipe } from './paint';

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (from: number, to: number, at: number) => { const t = clamp((at - from) / (to - from)); return t * t * (3 - 2 * t); };
/** 枠の中を回る、大きな花びら（マークを 120 とした長さ） */
const PETALS = 4;

/**
 * 反転：枠の中を、花びらの形をした面が回りながら閉じ、重なった所だけ、地と絵が入れ替わる。入れ替わった所は赤く刷られる。
 * 版画のように、平らな色だけで見せる。枠は動かさず、目は、入れ替わっても読めるように最後に描く。
 */
export function inverse(look: Look): Draw {
  const { ctx, ink, red } = look;
  return (at, now) => {
    const open = ease(0, 0.2, at) * (1 - ease(0.86, 1, at));
    const petals = new Path2D();
    for (let i = 0; i < PETALS; i++) {
      // 1 枚おきに逆へ回るので、重なり方が変わり続ける
      const angle = (i / PETALS) * Math.PI * 2 + (i % 2 ? -1 : 1) * now * 0.95;
      const away = 25 + 8 * Math.sin(now * 2.1 + i);
      const petal = new Path2D();
      petal.ellipse(0, 0, 34 * open + 0.01, 19 * open + 0.01, 0, 0, Math.PI * 2);
      petals.addPath(petal, new DOMMatrix().translate(60 + Math.cos(angle) * away, 60 + Math.sin(angle) * away).rotate((angle * 180) / Math.PI + 58 + 24 * Math.sin(now * 1.4)));
    }
    wipe(look);
    aim(look);
    paintMark(ctx, ink, look.gaze(), look.letter(), false);
    ctx.save();
    trace(ctx, HEXAGON);
    ctx.clip();
    ctx.globalCompositeOperation = 'xor';
    ctx.fill(petals, 'evenodd');
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = red;
    ctx.fill(petals, 'evenodd');
    ctx.restore();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.2;
    trace(ctx, HEXAGON);
    ctx.stroke();
    if (open > 0.3) floatEyes(look, 1, 0);
  };
}
