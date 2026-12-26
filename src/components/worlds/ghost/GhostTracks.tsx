import { useEffect, useState, type FC } from 'react';
import { FOX, fox, type Pose } from '../../../lib/ghost/fox';
import { wind } from '../../../lib/ghost/wind';
import { soundFX } from '../../../lib/sound';
import { GhostInk } from './GhostInk';

/** これだけ、何もしないでいると、足あとが現れる（ミリ秒） */
const STILL = 13_000;
const STEPS = 11;

/** 狐の足あと：肉球 1 つと、指 4 つ */
function paw(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const toe = (x: number, y: number, r: number, k: number, tilt: number) => { ctx.fillStyle = `rgb(${k * 40},0,0)`; ctx.beginPath(); ctx.ellipse(x * w, y * h, r * w, r * w * 1.35, tilt, 0, 7); ctx.fill(); };
  toe(0.5, 0.7, 0.17, 0, 1.57);
  [[0.22, 0.46, -0.4], [0.4, 0.25, -0.1], [0.61, 0.25, 0.1], [0.79, 0.46, 0.4]].forEach(([x, y, tilt], i) => toe(x, y, 0.082, i + 1, tilt));
}

/** 狐が通る高さ（画面の上から、px）。読んでいる文章を踏まないよう、下の縁を歩く。狭い画面では、下まで文章が続くので、文章のない章だけ */
function path() {
  const wide = innerWidth >= 1024, here = document.elementFromPoint(innerWidth / 2, innerHeight * 0.6)?.closest('section')?.id;
  return wide || here === 'top' || here === 'ending' ? innerHeight - (wide ? 58 : 122) : null;
}

/** i 番目の足あとの場所（左から %、通り道から px） */
const spot = (i: number) => ({ left: 3 + i * 8.6, top: Math.sin(i * 0.7) * 5 + (i % 2) * 17 });
/** 文字のある所は、踏まずに、またいでいく */
const free = (i: number, walk: number) => !document.elementsFromPoint(spot(i).left / 100 * innerWidth + 14, walk + spot(i).top + 14).some(one => one.matches('p, h2, h3, h4, li, dt, dd, a, button, small'));

/** 触れてからの、狐のようす：立ち止まる・尾を立てる・身を伏せる・跳ぶ（ミリ秒） */
const ACTS: [number, Pose | 'gone'][] = [[0, 0], [1100, 1], [2100, 2], [2600, 'gone'], [3500, 'gone']];

/** 手を止めて待っていると、見えない狐が、紙の下の縁を横切っていく。足あとに触れると、その先で狐が立ち止まってこちらを見て、跳び去る */
export const GhostTracks: FC = () => {
  const [walk, setWalk] = useState<{ top: number; steps: number[] } | null>(null), [met, setMet] = useState<Pose | 'gone' | null>(null);
  const meet = () => { if (met === null) { setMet(0); soundFX.playBlip(620); } };
  const seen = met !== null;
  useEffect(() => {
    if (!seen) return;
    const timers = ACTS.slice(1).map(([at, act], i) => window.setTimeout(() => { if (i === ACTS.length - 2) { setMet(null); setWalk(null); } else { setMet(act); if (act === 'gone') wind.gust(2.4); } }, at));
    return () => timers.forEach(clearTimeout);
  }, [seen]);
  useEffect(() => {
    let timer = 0;
    const wait = (event?: Event) => {
      // 出てきた足あとへ、マウスを動かすのは、かまわない
      if (event?.type !== 'pointermove') { setWalk(null); setMet(null); }
      clearTimeout(timer);
      timer = window.setTimeout(() => { if (!document.hidden) setWalk(old => { const top = path(); return old ?? (top === null ? null : { top, steps: Array.from({ length: STEPS }, (_, i) => i).filter(i => free(i, top)) }); }); }, STILL);
    };
    wait();
    const kinds = ['pointermove', 'scroll', 'keydown', 'wheel'] as const;
    kinds.forEach(kind => addEventListener(kind, wait, { passive: true }));
    return () => { clearTimeout(timer); kinds.forEach(kind => removeEventListener(kind, wait)); };
  }, []);
  if (walk === null) return null;
  return (
    <div className="gh-tracks" style={{ top: walk.top }} aria-hidden="true" onPointerDown={meet}>
      {walk.steps.map(i => (
        <span key={i} style={{ left: `${spot(i).left}%`, top: `${spot(i).top}px`, rotate: `${84 + Math.cos(i * 0.7) * 8}deg` }}><GhostInk ms={160} delay={i * 330} draw={paw} /></span>
      ))}
      {met !== null && (
        <div className="gh-fox" data-gone={met === 'gone' || undefined} style={{ left: `${spot(STEPS - 1).left}%` }}>
          <GhostInk name={String(met === 'gone' ? 2 : met)} ms={met === 0 ? 700 : 120} draw={(ctx, w) => { ctx.scale(w / FOX.width, w / FOX.width); fox(ctx, met === 'gone' ? 2 : met); }} />
        </div>
      )}
    </div>
  );
};
