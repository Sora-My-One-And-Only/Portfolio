import type { Point } from './pencil';

export interface Stroke {
  points: readonly Point[];
  /** 引き終わるまで（ミリ秒）。0 なら、はじめから引いてある */
  ms?: number;
  /** 引き始めるまで */
  after?: number;
  /** paper は、地の色。下のものを塗りつぶして消す */
  colour?: 'ink' | 'red' | 'paper';
  width?: number;
  alpha?: number;
  /** この線だけを、引いたあとにずらす（目が、見ている先へ動く） */
  shift?: { x: number; y: number };
}
interface Drawn extends Required<Omit<Stroke, 'shift'>> { from: number; seed: number; shift?: { x: number; y: number }; gone: number; fade: number; /** 消えるとき、薄れずに、引いた線を手繰り寄せるように縮む */ reeled?: boolean }

/** 同じ種からは、いつも同じ並びの乱数 */
function seeded(seed: number) {
  let state = (seed * 2654435761) >>> 0;
  return () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
}
/** 線が生きているように描き直される間隔（ミリ秒）。毎コマだと砂嵐に見える */
const BOIL_MS = 130;

/**
 * 項目の上に 1 枚重ねて、鉛筆で線を引く。引いている間と、boil の間だけ動かし、あとは止めておく。
 * 紙からはみ出して引けるよう、項目より bleed だけ大きくする。座標は項目の左上が (0, 0)。
 */
export function createBoard(item: HTMLElement, bleed = 18) {
  const canvas = document.createElement('canvas');
  canvas.className = 'omote-pencil';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.inset = `${-bleed}px`;
  item.append(canvas);
  const ctx = canvas.getContext('2d');
  let strokes: Drawn[] = [];
  let [frame, boiling, width, height] = [0, 0, item.offsetWidth, item.offsetHeight];
  let colours = { ink: '', red: '', paper: '' };

  function fit() {
    const [w, h] = [item.offsetWidth, item.offsetHeight];
    // 画面の幅が変わったら、引いてある線も、同じ所に付いたままにする。
    if (width && height && (w !== width || h !== height)) {
      const [sx, sy] = [w / width, h / height];
      strokes = strokes.map(stroke => ({ ...stroke, points: stroke.points.map(([x, y]) => [x * sx, y * sy] as const) }));
    }
    [width, height] = [w, h];
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    [canvas.width, canvas.height] = [Math.round((w + bleed * 2) * ratio), Math.round((h + bleed * 2) * ratio)];
    [canvas.style.width, canvas.style.height] = [`${w + bleed * 2}px`, `${h + bleed * 2}px`];
    ctx?.setTransform(ratio, 0, 0, ratio, bleed * ratio, bleed * ratio);
  }

  function trace(stroke: Drawn, share: number, now: number) {
    if (!ctx) return;
    const { points, shift } = stroke;
    const turn = now < boiling ? Math.floor(now / BOIL_MS) : 0;
    const wobble = turn ? 1.5 : 0.7;
    const upto = share * (points.length - 1);
    ctx.strokeStyle = colours[stroke.colour];
    // 2 回なぞって、鉛筆の線の太さのむらを出す。
    for (let pass = 0; pass < 2; pass++) {
      const next = seeded(stroke.seed + turn * 31 + pass * 7);
      const at = (i: number): Point => {
        const [x, y] = points[i];
        return [x + (shift?.x ?? 0) + (next() - 0.5) * 2 * wobble, y + (shift?.y ?? 0) + (next() - 0.5) * 2 * wobble];
      };
      ctx.lineWidth = stroke.width * (pass ? 0.55 : 1);
      ctx.beginPath();
      let [px, py] = at(0);
      ctx.moveTo(px, py);
      for (let i = 1; i <= Math.floor(upto); i++) {
        const [x, y] = at(i);
        ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
        [px, py] = [x, y];
      }
      if (upto % 1 && Math.floor(upto) + 1 < points.length) {
        const [x, y] = at(Math.floor(upto) + 1);
        ctx.lineTo(px + (x - px) * (upto % 1), py + (y - py) * (upto % 1));
      } else ctx.lineTo(px, py);
      ctx.stroke();
    }
  }

  function paint(now: number) {
    frame = 0;
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    ctx.lineCap = ctx.lineJoin = 'round';
    strokes = strokes.filter(({ gone, fade }) => now < gone + fade);
    let busy = now < boiling;
    for (const stroke of strokes) {
      const left = now > stroke.gone ? 1 - (now - stroke.gone) / stroke.fade : 1;
      const drawn = stroke.ms ? Math.min(1, ((stroke.reeled ? Math.min(now, stroke.gone) : now) - stroke.from) / stroke.ms) : Number(now >= stroke.from);
      const share = stroke.reeled ? drawn * left ** 2 : drawn;
      if (share < 1 || now > stroke.gone) busy = true;
      if (share <= 0) continue;
      ctx.globalAlpha = stroke.alpha * (stroke.reeled ? 1 : left);
      trace(stroke, share, now);
    }
    if (busy || strokes.some(({ gone }) => Number.isFinite(gone))) wake();
  }
  function wake() { frame ||= requestAnimationFrame(paint); }

  const watcher = new ResizeObserver(() => { fit(); wake(); });
  const dress = () => {
    const style = getComputedStyle(item);
    colours = { ink: style.getPropertyValue('--c-ink').trim() || style.color, red: style.getPropertyValue('--glitch-red').trim(), paper: style.getPropertyValue('--c-bg').trim() };
  };
  dress();
  fit();
  watcher.observe(item);

  return {
    /** 線を足す。戻り値を呼ぶと、ms かけて薄れて消える。reeled なら、薄れずに、引き始めた所へ縮んで戻る */
    draw(more: readonly Stroke[]) {
      const now = performance.now();
      const added = more.map(({ ms = 0, after = 0, colour = 'ink', width: w = 1.7, alpha = 0.9, points, shift }) => (
        { points, ms, after, colour, width: w, alpha, shift, from: now + after, seed: Math.random() * 1e6, gone: Infinity, fade: 1 }));
      strokes = [...strokes, ...added];
      wake();
      const marks = new Set(added.map(({ seed }) => seed));
      return (ms: number, wait = 0, reeled = false) => {
        const at = performance.now() + wait;
        strokes = strokes.map(stroke => (marks.has(stroke.seed) ? { ...stroke, gone: at, fade: Math.max(1, ms), reeled } : stroke));
        wake();
      };
    },
    /** 引いてある線を、ms の間、何度もなぞり直されているように揺らす */
    boil(ms: number) { boiling = Math.max(boiling, performance.now() + ms); wake(); },
    refresh() { dress(); fit(); wake(); },
    redraw: wake,
    count: () => strokes.length,
    remove() {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      canvas.remove();
    },
  };
}
export type Board = ReturnType<typeof createBoard>;
