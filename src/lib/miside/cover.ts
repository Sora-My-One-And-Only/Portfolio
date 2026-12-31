import { clamp, mix } from '../stage/maths';

/** カーテンが閉まりきるまで・開ききるまで（ミリ秒） */
export const SHUT_MS = 480;
const OPEN_MS = 680, BANDS = 30, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth = (t: number) => { const k = clamp(t); return k * k * (3 - 2 * k); };

/** 部屋がまだ組み上がっていないときの、代わりの布：ひだと、心の模様と、縁のレース。左の片側だけ */
function spare() {
  const [w, h] = [640, 720], board = Object.assign(document.createElement('canvas'), { width: w, height: h }), pen = board.getContext('2d')!, inner = w - Math.round(w * LACE); pen.fillStyle = '#ec7f9a'; pen.fillRect(0, 0, inner, h); pen.fillStyle = 'rgb(255 214 220 / 0.85)';
  for (let j = 0; j * 40 < h + 40; j++) for (let i = 0; i * 62 < inner + 62; i++) { const [x, y] = [i * 62 + (j % 2) * 31, j * 40]; pen.beginPath(); pen.moveTo(x, y + 9); pen.bezierCurveTo(x - 16, y - 3, x - 8, y - 14, x, y - 5); pen.bezierCurveTo(x + 8, y - 14, x + 16, y - 3, x, y + 9); pen.fill(); }
  const fold = pen.createLinearGradient(0, 0, inner, 0); for (let i = 0; i <= 32; i++) { const c = Math.cos(i / 32 * Math.PI * 16); fold.addColorStop(i / 32, c > 0 ? `rgb(255 232 236 / ${(c * 0.26).toFixed(3)})` : `rgb(120 16 62 / ${(-c * 0.42).toFixed(3)})`); } pen.fillStyle = fold; pen.fillRect(0, 0, inner, h);
  pen.fillStyle = '#fbeee8'; pen.fillRect(inner - 4, 0, 14, h); for (let y = 0; y < h + 18; y += 18) { pen.beginPath(); pen.arc(inner + 10, y, 11, 0, Math.PI * 2); pen.fill(); } pen.fillStyle = '#d98aa0'; for (let y = 0; y < h + 18; y += 18) { pen.beginPath(); pen.arc(inner + 9, y, 3.4, 0, Math.PI * 2); pen.fill(); } return board;
}

/** 布の絵の右の端の、レースの幅（絵の幅を 1 とする） */
const LACE = 0.0327;
let hemUrl = '';
/** 専用ページの紙の上に下げる、短いカーテン。部屋の布を写した絵の上の端に、縁のレースを横にして付け、CSS の --mi-hem に渡す */
function hem(from: HTMLCanvasElement) {
  const [w, h] = [from.width, from.height], lace = Math.round(w * LACE), edge = w - lace, piece = Math.round(w * 0.9), high = 60, board = Object.assign(document.createElement('canvas'), { width: h * 2, height: high + lace }), pen = board.getContext('2d')!;
  for (const way of [-1, 1]) { pen.setTransform(0, 1, way, 0, h, high - 3); pen.drawImage(from, edge, 0, lace, h, 0, 0, lace, h); }
  for (let i = 0; i * piece < h * 2; i++) { if (i % 2) pen.setTransform(-1, 0, 0, 1, (i + 1) * piece, 0); else pen.setTransform(1, 0, 0, 1, i * piece, 0); pen.drawImage(from, 0, 47, piece, high, 0, 0, piece, high); }
  pen.setTransform(1, 0, 0, 1, 0, 0); const dim = pen.createLinearGradient(0, 0, 0, high); dim.addColorStop(0, 'rgb(84 8 48 / 0.46)'); dim.addColorStop(0.36, 'rgb(84 8 48 / 0.08)'); dim.addColorStop(0.9, 'rgb(84 8 48 / 0)'); dim.addColorStop(1, 'rgb(84 8 48 / 0.22)'); pen.fillStyle = dim; pen.fillRect(0, 0, h * 2, high);
  board.toBlob(blob => { if (!blob) return; URL.revokeObjectURL(hemUrl); hemUrl = URL.createObjectURL(blob); document.documentElement.style.setProperty('--mi-hem', `url(${hemUrl})`); });
}

/** ページが替わる間の、カーテン。左右から閉まって、向こうで部屋を替えてから、また開く */
function drapes() {
  let art: HTMLCanvasElement | null = null, canvas: HTMLCanvasElement | null = null, pen: CanvasRenderingContext2D | null = null, raf = 0, start = 0, phase: 'shut' | 'held' | 'open' = 'shut', asked = false;
  /** k は、閉まり具合。上が先に引かれ、裾は遅れてついてくる */
  function put(k: number, now: number) {
    const [w, h] = [canvas!.width, canvas!.height], from = art!; pen!.clearRect(0, 0, w, h);
    for (const s of [1, -1]) {
      const way = -s, end = (i: number) => { const v = i / BANDS, at = smooth(k * 1.34 - v * 0.34); return [mix(-0.20 * w, -0.03 * w, at), mix(-0.02 * w, w * (0.5 + 0.55 * LACE) + 3, at) + Math.sin(now * 0.011 - v * 3.2 + s) * 0.010 * v * w * Math.sin(Math.PI * clamp(at * 0.92))]; };
      // 段ごとに、次の段の端までななめに引く。まっすぐ重ねると、縁が階段に見える
      for (let i = 0; i < BANDS; i++) { const [a, b] = end(i), next = end(i + 1)[1], y = Math.floor(i / BANDS * h), tall = Math.floor((i + 1) / BANDS * h) - y, lean = (next - b) / tall; if (Math.max(b, next) <= 0) continue; pen!.setTransform(way, 0, way * lean, 1, (s > 0 ? w : 0) - way * lean * y, 0); pen!.drawImage(from, 0, i / BANDS * from.height, from.width, from.height / BANDS, a, y, b - a, tall + 0.6); }
    }
    pen!.setTransform(1, 0, 0, 1, 0, 0);
  }
  function frame(now: number) {
    raf = requestAnimationFrame(frame); if (!start) start = now; const t = now - start;
    if (phase === 'shut') { put(Math.min(1, t / SHUT_MS) * 1.0, now); if (t >= SHUT_MS) phase = 'held'; return; }
    if (phase === 'held') { put(1, now); if (asked) { phase = 'open'; start = now; } return; }
    const k = clamp(t / OPEN_MS); put(1 - k, now); if (k >= 1) drop();
  }
  function drop() { cancelAnimationFrame(raf); canvas?.remove(); canvas = null; pen = null; start = 0; asked = false; }
  return {
    /** 前のページが、まだ見えている間は true */
    falling: () => !!canvas && phase === 'shut',
    /** 次のページに替わったあと、開ききるまでは true */
    coming: () => !!canvas && phase !== 'shut',
    /** 部屋のカーテンを写した絵に替える */
    cloth(one: HTMLCanvasElement) { art = one; hem(one); },
    shut() { drop(); if (calm()) return; art ??= spare(); const k = Math.min(1.25, devicePixelRatio || 1, Math.sqrt(2.2e6 / (innerWidth * innerHeight))); canvas = Object.assign(document.createElement('canvas'), { className: 'mi-cover', width: Math.round(innerWidth * k), height: Math.round(innerHeight * k) }); canvas.setAttribute('aria-hidden', 'true'); pen = canvas.getContext('2d')!; document.body.append(canvas); phase = 'shut'; start = 0; asked = false; raf = requestAnimationFrame(frame); },
    open() { asked = true; }, drop,
  };
}
export const curtain = drapes();
