import { useEffect, useRef, useState, type FC, type RefObject } from 'react';
import { compactGraphics } from '../../lib/graphics';
import { curtain } from '../../lib/curtain';
import { sky } from '../../lib/passage/sky';
import timing from '../../lib/ident/timing.json';
import { watchView } from '../../lib/in-view';
import { createMultiverse, type Multiverse } from './multiverse/engine';
import { MARKS, SPACE, WORLDS } from './multiverse/worlds';

/** 標志が動いていないとき（描けない端末など）に、自分で切り替える間隔 */
const ALONE_MS = timing.coverMs;
/** 描けなくなったら、間を延ばしながら、何度でも作り直す。続けてこれだけ失敗したら、直るまでの間だけ、宇宙の絵を敷く */
const STILL_AFTER = 5;
const RETRY_MS = [60, 4000];
const STEADY_MS = 10_000;
/** 標志が切り替わる間だけ、画布の端を広く溶かす（動きが四角く切れて見えるため）。止まっている標志の耳や羽は欠けさせない */
const MELT = { '--edge': ['8%', '17%', '17%', '8%'], '--round': ['104%', '84%', '84%', '104%'], offset: [0, 0.15, 0.6, 1] };
const MELT_MS = timing.coverMs * .52;

/**
 * 宇宙の入口の背景：宇宙の中で、標志からいくつもの世界のかけらが生まれ、まわりを回りながら、外へ流れていく。
 * 標志が切り替わると（StudioIdent の画布に付く data-edition が変わったとき）、そこからは、その世界のかけらが出てくる。
 * 世界の一覧は multiverse/worlds.ts、動きは pieces.ts、描き方は piece-shader.ts、うしろの宇宙は space.ts、標志の光と勢いを宇宙へ伝えるのは echo.ts、進め方は engine.ts。
 * 画面外・別タブでは止まり、「視差効果を減らす」設定では、止まった 1 枚だけ見せる。
 * 途中で描けなくなっても（端末が描く機能を取り上げたときなど）、作り直して動き続ける。止まった絵のままにしない。
 * 描けない間と、WebGL2 が使えない端末でだけ、宇宙の絵を見せる。
 */
export const MultiverseBackdrop: FC<{ stage: RefObject<HTMLElement | null> }> = ({ stage }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [still, setStill] = useState(false);
  /** 描けなくなったら、キャンバスごと作り直す（取り上げられたキャンバスには、二度と描けない） */
  const [life, setLife] = useState(0);
  const failures = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !stage.current) return;
    const root = document.documentElement;
    const look = { day: !root.classList.contains('dark'), calm: window.matchMedia('(prefers-reduced-motion: reduce)').matches };

    let gone = false;
    let retry = 0;
    const broken = (error: unknown) => {
      if (gone) return;
      gone = true;
      const count = ++failures.current;
      if (count > STILL_AFTER) {
        if (count === STILL_AFTER + 1) console.error('Multiverse unavailable', error);
        setStill(true);
        if (error instanceof Error && error.message === 'webgl2') return;
      }
      retry = window.setTimeout(() => setLife(n => n + 1), Math.min(RETRY_MS[1], RETRY_MS[0] * 2 ** (count - 1)));
    };
    let engine: Multiverse;
    try {
      engine = createMultiverse(canvas, look, life > 0);
    } catch (error) {
      broken(error);
      return () => window.clearTimeout(retry);
    }
    let ran = 0;
    let raf = 0;
    let last = 0;
    let visible = true;
    let heard = false;
    let alone = 0;
    let turn = 0;
    const loop = (now: number) => {
      raf = 0;
      if (gone || !visible || document.hidden || sky.held) return;
      const delta = last ? now - last : 0;
      // Keep the distant view in step with the foreground on high-refresh
      // displays. A capture for the chart or a passage must never wait.
      if (last && delta < 8 && !sky.tap) { raf = requestAnimationFrame(loop); return; }
      last = now;
      try {
        // 幕切れの絵が覆っている間は、用意だけを進める
        if (curtain.covers('space')) {
          engine.prepare(delta);
          raf = requestAnimationFrame(loop);
          return;
        }
        const drawn = engine.frame(look.calm ? 0 : delta);
        // 世界へ入る間は、この宇宙が、そのまま入口の景色になる
        if (drawn) sky.tap?.(canvas);
        if (drawn && canvas.style.opacity) { canvas.style.opacity = ''; setStill(false); }
        if (drawn && (ran += delta) > STEADY_MS) failures.current = 0;
        if (!heard && (alone += delta) > ALONE_MS) {
          alone = 0;
          engine.follow(WORLDS[turn % MARKS], WORLDS[++turn % MARKS]);
        }
        if (!look.calm || !drawn || !engine.settled) raf = requestAnimationFrame(loop);
      } catch (error) {
        broken(error);
      }
    };
    const wake = () => {
      last = 0;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    sky.wake = wake;
    /** 標志の場所を、画面の高さの半分を 1 として伝える */
    const locate = () => {
      const logo = stage.current?.querySelector('canvas[data-edition]');
      if (!logo) return;
      const [a, b] = [canvas.getBoundingClientRect(), logo.getBoundingClientRect()];
      const unit = a.height / 2 || 1;
      engine.place([(b.left + b.width / 2 - a.left - a.width / 2) / unit, (a.top + a.height / 2 - b.top - b.height / 2) / unit, b.width / 2 / unit]);
    };
    const resize = () => {
      const ratio = Math.min(compactGraphics() ? 1 : 2, window.devicePixelRatio || 1);
      engine.resize(canvas.clientWidth * ratio, canvas.clientHeight * ratio);
      locate();
      wake();
    };
    const recolor = new MutationObserver(() => { look.day = !root.classList.contains('dark'); wake(); });
    recolor.observe(root, { attributes: true, attributeFilter: ['class'] });
    const hear = () => {
      const logo = stage.current?.querySelector<HTMLCanvasElement>('canvas[data-edition]');
      if (!logo?.dataset.edition) return;
      heard = true;
      locate();
      engine.follow(logo.dataset.edition, logo.dataset.next ?? '', logo);
      if (!look.calm) logo.animate(MELT, { duration: MELT_MS, easing: 'ease-in-out' });
      wake();
    };
    const leader = new MutationObserver(hear);
    leader.observe(stage.current, { subtree: true, attributes: true, attributeFilter: ['data-edition'] });
    hear();
    // 幕切れの光が標志になった勢いを、宇宙へ広げる
    const forget = curtain.onRaise('mark', () => engine.burst());
    const size = new ResizeObserver(resize);
    size.observe(canvas);
    const view = watchView(entry => { visible = entry.isIntersecting; if (visible) wake(); });
    view.observe(canvas);
    document.addEventListener('visibilitychange', wake);
    const lost = (event: Event) => {
      event.preventDefault();
      broken(event);
    };
    canvas.addEventListener('webglcontextlost', lost);
    if (import.meta.env.DEV) Object.assign(window, { __multiverse: engine });

    return () => {
      gone = true;
      if (sky.wake === wake) sky.wake = null;
      forget();
      window.clearTimeout(retry);
      cancelAnimationFrame(raf);
      recolor.disconnect();
      leader.disconnect();
      size.disconnect();
      view.disconnect();
      document.removeEventListener('visibilitychange', wake);
      canvas.removeEventListener('webglcontextlost', lost);
      engine.dispose();
    };
  }, [life, stage]);

  return (
    <>
      {still && <img src={SPACE} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      <canvas key={life} ref={canvasRef} className="relative block h-full w-full transition-opacity duration-700" style={{ opacity: 0 }} aria-hidden="true" />
    </>
  );
};
