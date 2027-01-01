import { compactGraphics } from '../../lib/graphics';
import { watchView } from '../../lib/in-view';
import { useEffect, useRef, useState, type FC } from 'react';
import { blueprint } from './blueprint';
import { pal } from './kit';

/** 描く画素数の上限（2560×1440 ほど）。4K の画面で画素をそのまま描くと、絵を送るだけで 1 秒に数コマまで落ちることがある */
const PIXELS = 3_700_000;

/**
 * 表紙の背景（すべてコードで描くオリジナルのアニメーション）。5 枚のレベルデザインの設計図を順に見せる。
 *
 * 01 療養院     屋内の箱庭・見下ろしの平面図・3 フロア（鍵と扉で行き来し、屋上へ脱出して終わる）
 * 02 村         屋外の大きな地図・一本道の章（閉めた門・水門・裏口で前へ進むしかない流れ）
 * 03 城塞       立体の箱庭・分解アクソメ図（城壁から地下へ一方通行で下り、封印の扉の先のボスで終わる）
 * 04 地下聖堂   横から見た 1 エリア（壁と扉で区切った小部屋、能力ゲート、壊せる壁）
 * 05 世界地図   複数エリアの全体図（エリアの中の部屋割り、能力で開く関門を順に越えて王城へ）
 *
 * 各場面の地図は手で設計し、主人公の道筋は地図の「通れる」マスや道の上で探索して作るので、壁を通り抜けない。
 * 色はページの配色（CSS 変数 --cover-*）に従い、昼夜・配色の切り替え中は毎コマ読み直す。
 * 画面外・別タブでは止まり、「視差効果を減らす」設定では 01 の平面図を 1 枚だけ表示する。
 */
export const CoverBackdrop: FC<{ className?: string }> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [local, setLocal] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let running = true;
    let visible = true;
    const start = performance.now();
    const lite = compactGraphics();
    let worker: Worker | undefined, pending = 0, stopped = false, startTimer = 0;
    if (lite && !local && !reduceMotion && typeof Worker !== 'undefined' &&
        typeof OffscreenCanvas !== 'undefined' && typeof canvas.transferControlToOffscreen === 'function' &&
        location.protocol !== 'file:' && !(import.meta.env.DEV && location.hash.includes('cover='))) {
      const retry = () => { if (!stopped) setLocal(true); };
      try {
        worker = new Worker(new URL('./blueprint.worker.ts', import.meta.url), { type: 'module' });
        worker.onmessage = ({ data }) => {
          clearTimeout(startTimer);
          if (data.error) retry();
          else pending--;
        };
        worker.onerror = event => { event.preventDefault(); retry(); };
        worker.onmessageerror = retry;
        const init = canvas.transferControlToOffscreen();
        worker.postMessage({ init, start }, [init]);
        startTimer = window.setTimeout(retry, 8000);
      } catch {
        worker?.terminate();
        retry();
        return;
      }
    }
    if (!worker && !canvas.getContext('2d')) return;
    const drawing = worker ? null : blueprint(canvas, start, reduceMotion);
    const drawPaper = () => drawing?.drawPaper();
    const render = (now: number) => {
      if (drawing) drawing.render(now);
      else if (worker && pending < 2) {
        pending++;
        worker.postMessage({ now, pal, width, height, dpr });
      }
    };

    /* ---------- 配色（ページの CSS 変数から） ---------- */
    const scratch = document.createElement('canvas').getContext('2d');
    const toTriplet = (value: string, fallback: string) => {
      if (!scratch || !value) return fallback;
      scratch.fillStyle = '#000';
      scratch.fillStyle = value;
      const v = String(scratch.fillStyle);
      if (v.startsWith('#')) {
        const n = parseInt(v.slice(1, 7), 16);
        return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
      }
      const rgb = v.match(/rgba?\(([^)]+)\)/);
      if (rgb) return rgb[1].split(',').slice(0, 3).map((x) => x.trim()).join(', ');
      const srgb = v.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/);
      if (srgb) return [srgb[1], srgb[2], srgb[3]].map((x) => Math.round(parseFloat(x) * 255)).join(', ');
      return fallback;
    };
    const readPalette = () => {
      const cs = getComputedStyle(canvas);
      pal.bg = cs.getPropertyValue('--cover-bg').trim() || pal.bg;
      pal.ink = toTriplet(cs.getPropertyValue('--cover-ink').trim(), pal.ink);
      pal.accent = toTriplet(cs.getPropertyValue('--cover-accent').trim(), pal.accent);
      pal.alpha = parseFloat(cs.getPropertyValue('--cover-alpha')) || 1;
    };
    // 表版から切り替わった直後は、まだ色が移り変わっている途中なので、最初の 1 秒も追いかける
    let followUntil = start + 1000;
    const followPalette = (now: number) => {
      if (now > followUntil) return false;
      readPalette();
      drawPaper();
      return true;
    };
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(lite ? 1 : 2, window.devicePixelRatio || 1, Math.sqrt((lite ? 360_000 : PIXELS) / (width * height)));
      drawing?.resize(width, height, dpr);
    };

    const loop = (now: number) => {
      followPalette(now);
      render(now);
      if (running && visible && !reduceMotion) raf = requestAnimationFrame(loop);
    };
    const startLoop = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    };

    readPalette();
    resize();
    render(performance.now());
    if (!reduceMotion) startLoop();

    const onResize = () => {
      resize();
      if (reduceMotion || !visible) render(performance.now());
    };
    window.addEventListener('resize', onResize);

    // 画面外・別タブでは止める
    const io = watchView(entry => {
      visible = entry.isIntersecting;
      if (visible) {
        readPalette();
        drawPaper();
      }
      if (visible && running && !reduceMotion) startLoop();
    });
    io.observe(canvas);
    const onVisibility = () => {
      running = !document.hidden;
      if (running && visible && !reduceMotion) startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    // 昼夜の切り替えや配色の変更：色の移り変わり（index.css の 800ms）が終わるまで、毎コマ色を追いかける
    let followRaf = 0;
    const mo = new MutationObserver(() => {
      followUntil = performance.now() + 1000;
      if (reduceMotion || !visible || !running) {
        cancelAnimationFrame(followRaf);
        const step = (now: number) => {
          const more = followPalette(now);
          render(now);
          if (more) followRaf = requestAnimationFrame(step);
        };
        followRaf = requestAnimationFrame(step);
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-light', 'data-dark'] });

    return () => {
      stopped = true;
      clearTimeout(startTimer);
      worker?.terminate();
      mo.disconnect();
      cancelAnimationFrame(followRaf);
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      io.disconnect();
    };
  }, [local]);

  return <canvas key={local ? 1 : 0} ref={canvasRef} className={`block w-full h-full ${className}`} aria-hidden />;
};
