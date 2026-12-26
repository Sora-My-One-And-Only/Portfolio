import { tone } from '../stage/doctor/plate';
import { spike } from '../stage/doctor/pulse';
import { grainNow } from './link';

/** 画面が 1 本の線までつぶれきるまで（ミリ秒）と、線のまま 1 拍打つ間、また開ききるまで */
export const SHUT_MS = 300;
const [BEAT_MS, OPEN_MS] = [420, 340];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x: number) => Math.max(0, Math.min(1, x));
let canvas: HTMLCanvasElement | null = null, [frame, shut, born, opens, wants] = [0, false, 0, 0, false];

/** つぶれ始めるのは、はじめて描けた瞬間から。閉じきってから 1 拍打ち、次のページの用意ができていれば、開いていく */
function paint() {
  frame = requestAnimationFrame(paint); if (!canvas) return; const pen = canvas.getContext('2d')!, { width: w, height: h } = canvas, now = performance.now(); if (!born) born = now; const t = now - born, shutting = clamp(t / SHUT_MS); if (wants && t > SHUT_MS + BEAT_MS * 0.7 && !opens) opens = now; const out = opens ? clamp((now - opens) / OPEN_MS) : 0; if (out >= 1) return drop();
  const half = Math.round(h / 2 * (1 - (1 - (1 - shutting) ** 2.4) * (1 - out ** 2.2))), mid = Math.round(h / 2), beat = clamp((t - SHUT_MS * 0.8) / BEAT_MS); pen.clearRect(0, 0, w, h); pen.fillStyle = '#07061a'; pen.fillRect(0, 0, w, mid - half); pen.fillRect(0, mid + half, w, h);
  // 閉じていく端は、だんだん明るく光る
  const lit = clamp(1 - half / (h * 0.42)); if (half > 1) for (const [i, k] of [[0, 1], [1, 0.45], [2, 0.18]]) { pen.fillStyle = `rgba(86,255,124,${(k * lit).toFixed(3)})`; pen.fillRect(0, mid - half - 1 - i, w, 1); pen.fillRect(0, mid + half + i, w, 1); if (i === 0) { pen.fillStyle = `rgba(20,90,60,${(0.35 * lit).toFixed(3)})`; pen.fillRect(0, mid - half, w, half * 2); } }
  else { const at = (beat * 1.5 - 0.25) * w; let last = 0; for (let x = 0; x < w; x++) { const y = Math.round(spike((x - at) / 2.2) * h * 0.13), a = Math.min(y, last), b = Math.max(y, last), near = Math.exp(-Math.abs(x - at) / (w * 0.10)); pen.fillStyle = 'rgba(34,190,84,.30)'; pen.fillRect(x, mid + a - 1, 1, b - a + 3); pen.fillStyle = tone('leaf', 5.4 + near * 2); pen.fillRect(x, mid + a, 1, b - a + 1); last = y; } }
}
function drop() { cancelAnimationFrame(frame); canvas?.remove(); canvas = null; shut = wants = false; opens = born = 0; }
/** ページの切り替え：古い画面を消したときのように、1 本の緑の線までつぶれ、1 拍打って、また開く */
export const flat = {
  falling: () => shut, warm() {},
  shut(_home: boolean) { drop(); if (calm) return; const unit = grainNow(); canvas = document.createElement('canvas'); canvas.className = 'hb-cover'; canvas.setAttribute('aria-hidden', 'true'); canvas.width = Math.ceil(innerWidth / unit); canvas.height = Math.ceil(innerHeight / unit); shut = true; document.body.append(canvas); paint(); },
  open() { shut = false; wants = Boolean(canvas); }, drop,
};
