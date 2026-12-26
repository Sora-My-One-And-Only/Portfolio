import { useRef, type FC, type MouseEvent, type PointerEvent } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { GHOST_WORDS } from '../../../content/world-words/ghost';
import { brush } from '../../../lib/ghost/ink';
import { rabbit } from '../../../lib/ghost/rabbit';
import { wind } from '../../../lib/ghost/wind';
import { soundFX } from '../../../lib/sound';
import { WorldCanvas, type Pen } from '../WorldCanvas';

/** 竹の、並ぶ場所と背丈（どちらも、画布に対する割合） */
const POLES = [[0.13, 0.7], [0.32, 0.5], [0.51, 0.93], [0.7, 0.36], [0.88, 0.6]] as const;
const TILT = -0.34;
/** ぜんぶ斬ったあとの、うさぎの出番：顔を出す・おじぎをする・引っこむ・竹が伸びる の、始まる時刻（秒） */
const SHOW = { rise: 0.8, bow: 1.7, sink: 3.7, grow: 4.1 };

interface Pole { cut: number; at: number }
const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
/** おじぎの深さごとの、うさぎの絵。はじめて使うときに書いて、取っておく */
const bows: HTMLCanvasElement[] = [];
function bowed(deep: number) {
  const step = Math.round(deep * 6);
  return bows[step] ??= (() => { const one = document.createElement('canvas'); one.width = one.height = 480; const ctx = one.getContext('2d')!; ctx.scale(1.6, 1.6); rabbit(ctx, step / 6, { ink: '#15130f', gold: '#cd921e' }); return one; })();
}

/** 5 本の竹。押すと、斜めに斬れて落ちる。ぜんぶ斬ると、うしろに座っていたうさぎが、笠を傾けて挨拶し、竹はまた伸びてくる */
export const GhostBamboo: FC<{ locale: Locale }> = ({ locale }) => {
  const poles = useRef<Pole[]>(POLES.map(() => ({ cut: 0, at: 0 })));
  const drawn = useRef<{ key: string; pictures: HTMLCanvasElement[] }>({ key: '', pictures: [] });
  /** ぜんぶ斬った時刻。斬り残しがある間は 0 */
  const bare = useRef(0), slash = useRef({ x: 0, y: 0, at: -9 }), clock = useRef(0);

  const cut = (i: number, y: number) => {
    // 根もとすぎる所と、先すぎる所では斬らない
    poles.current[i] = { cut: Math.min(0.9, Math.max(1 - POLES[i][1] + 0.12, y)), at: clock.current };
    soundFX.playBlip(420 - poles.current.filter(p => p.cut).length * 30);
    if (poles.current.every(p => p.cut)) { bare.current = clock.current; wind.gust(2.6); }
  };
  const strike = (event: PointerEvent<HTMLElement>) => {
    const { clientWidth: w, clientHeight: h } = event.currentTarget, x = event.nativeEvent.offsetX / w, y = event.nativeEvent.offsetY / h;
    slash.current = { x, y, at: clock.current };
    const i = POLES.findIndex(([at, tall], k) => Math.abs(at - x) < 0.085 && y > 1 - tall - 0.05 && !poles.current[k].cut);
    if (i >= 0) cut(i, y);
  };
  /** キーボードでは、左から順に斬る */
  const next = (event: MouseEvent) => {
    const i = poles.current.findIndex(p => !p.cut);
    if (event.detail || i < 0) return;
    const y = 1 - POLES[i][1] * 0.45;
    slash.current = { x: POLES[i][0], y, at: clock.current };
    cut(i, y);
  };

  const draw = ({ ctx, w, h, t }: Pen) => {
    clock.current = t;
    const key = `${w}x${h}`;
    if (drawn.current.key !== key) drawn.current = { key, pictures: POLES.map(([, tall], i) => {
      const one = document.createElement('canvas'), wide = Math.max(20, w * 0.058), long = tall * h, joints = Math.max(2, Math.round(tall * 5.4));
      [one.width, one.height] = [Math.ceil(wide * 5) * 2, Math.ceil(long) * 2];
      const pen = one.getContext('2d')!, x = wide * 2.5;
      pen.scale(2, 2);
      for (let k = 0; k < joints; k++) {
        const a = long * (1 - k / joints) + 3, b = long * (1 - (k + 1) / joints) + 3;
        // 節は、少しだけふくらんで、細いすき間を残す
        brush(pen, { path: [[x, a, 1.12], [x, a - wide * 0.3, 0.92], [x + 0.6, (a + b) / 2, 0.86], [x, b + wide * 0.36, 0.92], [x, b + wide * 0.1, 1.1]], wide, dry: 0.5, from: 0.1, seed: 3 + i * 9 + k * 5, paint: '#15130f' });
        if (k < 1 || (k + i) % 2) continue;
        const way = (k + i) % 4 < 2 ? 1 : -1, y = b + wide * 0.12;
        for (const [lean, reach] of [[0.5, 1.5], [1.05, 1.9], [1.5, 1.3]]) {
          const [dx, dy] = [Math.sin(lean) * way * wide * reach, (0.35 - Math.cos(lean) * 0.7) * wide * reach];
          brush(pen, { path: [[x + way * wide * 0.4, y, 0.25], [x + way * wide * 0.4 + dx * 0.5, y + dy * 0.36, 1], [x + way * wide * 0.4 + dx, y + dy, 0.02]], wide: wide * 0.42, dry: 0.4, seed: 5 + k * 3 + i, paint: '#15130f' });
        }
      }
      return one;
    }) };
    const u0 = bare.current ? t - bare.current : 0, grown = Math.min(1, Math.max(0, u0 - SHOW.grow));
    if (grown >= 1) { bare.current = 0; poles.current = POLES.map(() => ({ cut: 0, at: 0 })); }
    if (u0 > SHOW.rise && u0 < SHOW.grow) {
      const size = Math.min(w * 0.62, h * 0.46), up = ease((u0 - SHOW.rise) / 0.5) * (1 - ease((u0 - SHOW.sink) / 0.4)), deep = Math.sin(Math.PI * Math.min(1, Math.max(0, (u0 - SHOW.bow) / 1.7)));
      ctx.drawImage(bowed(deep), w * 0.5 - size / 2, h - size * 0.86 * up, size, size);
    }
    POLES.forEach(([at, tall], i) => {
      const picture = drawn.current.pictures[i], p = poles.current[i], pw = picture.width / 2, ph = picture.height / 2, left = at * w - pw / 2, top = h - tall * h, sway = Math.sin(t * 0.9 + i) * 0.008 * wind.blow;
      const y = p.cut * h, r = pw * 0.13, dy = Math.tan(-TILT) * r;
      ctx.save();
      ctx.translate(at * w, h); ctx.rotate(sway); ctx.translate(-at * w, -h);
      if (!p.cut) ctx.drawImage(picture, left, top, pw, ph);
      else {
        // 残った下の竹。伸び直すときは、斬り口が上へ戻っていく
        const from = y + (top - 20 - y) * grown;
        ctx.save();
        // 斜めなのは、竹の幅の中だけ。わきの葉は、斬り口より上なら、まるごと落とす
        ctx.beginPath(); ctx.moveTo(left, from + dy); ctx.lineTo(at * w - r, from + dy); ctx.lineTo(at * w + r, from - dy); ctx.lineTo(at * w + r, from + dy); ctx.lineTo(left + pw, from + dy); ctx.lineTo(left + pw, h + 4); ctx.lineTo(left, h + 4); ctx.clip();
        ctx.drawImage(picture, left, top, pw, ph);
        ctx.restore();
        const u = t - p.at;
        if (u < 1.6 && !grown) {
          // 斬られた先は、少し滑ってから、傾いて落ちる
          ctx.translate(at * w + Math.min(14, u * 90) + u * u * 60, y + Math.min(5, u * 30) + Math.max(0, u - 0.12) ** 2 * h * 1.9);
          ctx.rotate(Math.max(0, u - 0.1) * 0.9);
          ctx.beginPath(); ctx.moveTo(-pw, -h); ctx.lineTo(pw, -h); ctx.lineTo(pw, dy); ctx.lineTo(r, dy); ctx.lineTo(r, -dy); ctx.lineTo(-r, dy); ctx.lineTo(-pw, dy); ctx.clip();
          ctx.drawImage(picture, -pw / 2, top - y, pw, ph);
        }
      }
      ctx.restore();
    });
    // 刃の通った跡
    const s = slash.current, u = (t - s.at) / 0.22;
    if (u >= 0 && u < 1) {
      const long = w * 0.3, a = Math.max(0, u * 1.5 - 0.5), b = Math.min(1, u * 1.9), x = (v: number) => s.x * w + (v - 0.5) * long, y = (v: number) => s.y * h + (v - 0.5) * long * Math.tan(TILT) * -1;
      ctx.beginPath(); ctx.moveTo(x(a), y(a)); ctx.lineTo(x((a + b) / 2), y((a + b) / 2) - 3); ctx.lineTo(x(b), y(b)); ctx.lineTo(x((a + b) / 2), y((a + b) / 2) + 3);
      ctx.fillStyle = '#cd921e'; ctx.fill();
    }
  };
  return <button type="button" className="gh-grove" data-quiet aria-label={GHOST_WORDS[locale].bamboo} onPointerDown={strike} onClick={next}><WorldCanvas draw={draw} game /></button>;
};
