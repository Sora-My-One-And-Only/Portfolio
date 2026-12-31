import patternUrl from '../../assets/worlds/forest/pattern.webp?url';
import { clamp, dice, mix, ramp } from '../stage/maths';

/** 葉っぱが窓をふさぎきるまで・向こうで開ききるまで（ミリ秒） */
export const SHUT_MS = 480;
const OPEN_MS = 600, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const MINT = '#a6dccb', /** 葉の、ふち・地・筋 */ RIM = '#3f9a4a', GREEN = '#6cc05c', VEIN = '#a9df7c', PUFF = '#fffaf0', /** まんなかに残る、小さな葉の長さ（窓の低いほうに対する割合） */ SMALL = 0.20;
/** 地の模様（白く透けた、葉・花・貝がら）。ページが替わる前に、読みこんでおく */
let art: HTMLImageElement | null = null;
export function ready() { if (art) return; art = new Image(); art.decoding = 'async'; art.src = patternUrl; }
/** 葉の形。島に落ちている葉（lib/stage/forest/lawn.ts の foliole）と同じ輪郭。長さが 1、先が上 */
const SIDE = Array.from({ length: 25 }, (_, i) => { const v = i / 24; return [0.405 * Math.sin(Math.PI * v ** 0.74) ** 0.88, 0.5 - v] as const; });
function outline(p: CanvasRenderingContext2D, x: number, y: number, long: number, turn: number) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)], to = (u: number, v: number) => [x + (u * c - v * s) * long, y + (u * s + v * c) * long] as const; p.beginPath(); p.moveTo(...to(...SIDE[0]));
  for (const [u, v] of SIDE) p.lineTo(...to(u, v)); for (let i = SIDE.length - 1; i >= 0; i--) p.lineTo(...to(-SIDE[i][0], SIDE[i][1])); p.closePath();
}

/**
 * ページが替わる間の幕：窓が、葉っぱの形にしぼんで、1 枚の葉になる。ぽんと煙が上がると、葉がひらいて、次のページが広がっている。
 * 島では、どんな物も、葉っぱになって、持ち運べる
 */
function wrapping() {
  let pen: CanvasRenderingContext2D | null = null, canvas: HTMLCanvasElement | null = null, raf = 0, phase: 'shut' | 'held' | 'open' = 'shut', start = 0, asked = false, way = 1, [W, H] = [0, 0], ground: CanvasPattern | null = null;
  const small = () => Math.min(W, H) * SMALL, /** 穴が、窓より大きくなる、葉の長さ */ large = () => Math.hypot(W, H) * 2.3;
  function paper(p: CanvasRenderingContext2D) { p.fillStyle = MINT; p.fillRect(0, 0, W, H); if (!ground && art?.complete && art.naturalWidth) ground = p.createPattern(art, 'repeat'); if (ground) { p.fillStyle = ground; p.fillRect(0, 0, W, H); } }
  /** 1 枚の葉。hole は、まんなかに開いた、葉の形の穴（0 で閉じている） */
  function leaf(p: CanvasRenderingContext2D, long: number, turn: number, hole: number) {
    const [x, y] = [W / 2, H / 2], edge = Math.max(2, long * 0.022); p.lineJoin = 'round'; outline(p, x, y, long, turn); p.fillStyle = GREEN; p.fill(); p.lineWidth = edge * 2; p.strokeStyle = RIM; p.stroke();
    if (hole < 0.55) {
      p.save(); outline(p, x, y, long, turn); p.clip(); p.translate(x, y); p.rotate(turn); p.strokeStyle = VEIN; p.lineCap = 'round'; p.lineWidth = long * 0.030; p.beginPath(); p.moveTo(0, long * 0.5); p.quadraticCurveTo(long * 0.012, 0, 0, -long * 0.46); p.stroke(); p.lineWidth = long * 0.018;
      for (let i = 0; i < 5; i++) for (const s of [1, -1]) { const at = long * (0.34 - i * 0.155); p.beginPath(); p.moveTo(0, at); p.quadraticCurveTo(s * long * 0.17, at - long * 0.05, s * long * 0.36, at - long * 0.19); p.stroke(); } p.restore();
    }
    if (hole > 0) { p.globalCompositeOperation = 'destination-out'; outline(p, x, y, long * hole, turn); p.fill(); p.globalCompositeOperation = 'source-over'; }
  }
  /** ぽん、と上がる煙。k は 0〜1 */
  function puff(p: CanvasRenderingContext2D, k: number) { if (k <= 0 || k >= 1) return; const r = small(); p.fillStyle = PUFF; p.globalAlpha = ramp(1, 0.45, k); for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + 0.3, far = r * (0.30 + 0.62 * (1 - (1 - k) ** 3)) * (0.9 + 0.2 * dice(i, 1, 1)); p.beginPath(); p.arc(W / 2 + Math.cos(a) * far, H / 2 + Math.sin(a) * far * 0.92, r * (0.17 + 0.09 * dice(i, 2, 2)) * (1 - 0.55 * k), 0, Math.PI * 2); p.fill(); } p.globalAlpha = 1; }
  function frame(now: number) {
    raf = requestAnimationFrame(frame); const p = pen; if (!p) return; if (!start) start = now; // 時計は、はじめて描いたコマから
    if (phase === 'shut') {
      const k = clamp((now - start) / SHUT_MS), e = k * k * (3 - 2 * k), close = clamp(e / 0.86), long = large() * (small() / large()) ** close, land = clamp((k - 0.80) / 0.20); p.clearRect(0, 0, W, H); paper(p);
      leaf(p, long * (1 + 0.16 * Math.sin(land * Math.PI)), way * mix(0.75, -0.20, close), Math.min(1, 1.02 - ramp(0.45, 0.98, close) * 1.02)); if (k >= 1) phase = 'held'; return;
    }
    if (phase === 'held') { if (asked) { phase = 'open'; start = now; } return; }
    const k = (now - start) / OPEN_MS; if (k >= 1) return drop(); const e = clamp((k - 0.10) / 0.90) ** 1.7, long = small() * (1 - 0.14 * Math.sin(clamp(k / 0.14) * Math.PI)) * (large() / small()) ** e; p.clearRect(0, 0, W, H); paper(p); leaf(p, long, way * mix(-0.20, 0.55, e), ramp(0.10, 0.42, k) * 0.985); puff(p, clamp((k - 0.06) / 0.52));
  }
  function drop() { cancelAnimationFrame(raf); canvas?.remove(); canvas = null; pen = null; ground = null; asked = false; start = 0; phase = 'shut'; }
  return {
    /** 前のページが、まだ見えている間は true */ falling: () => !!canvas && phase === 'shut',
    /** 次のページに替わったあと、開ききるまでは true */ coming: () => !!canvas && phase !== 'shut',
    /** away は、表紙へ帰るとき（逆向きに回る） */
    shut(away = false) { drop(); if (calm()) return; ready(); way = away ? -1 : 1; const k = Math.min(1.5, devicePixelRatio || 1, Math.sqrt(1.6e6 / (innerWidth * innerHeight))); [W, H] = [innerWidth, innerHeight]; canvas = Object.assign(document.createElement('canvas'), { className: 'fr-cover', width: Math.round(W * k), height: Math.round(H * k) }); canvas.setAttribute('aria-hidden', 'true'); pen = canvas.getContext('2d')!; pen.scale(k, k); document.body.append(canvas); raf = requestAnimationFrame(frame); },
    open() { asked = true; }, drop, calm,
  };
}
export const leaf = wrapping();
