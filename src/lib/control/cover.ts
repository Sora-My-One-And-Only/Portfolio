import skinUrl from '../../assets/surfaces/gpt/concrete-board-base.webp';
import { dice } from '../stage/maths';

/** 石の戸が、ぜんぶ閉まるまで（ミリ秒） */
export const SHUT_MS = 460;
const OPEN_MS = 520, ROWS = 9;
const skin = new Image(); skin.src = skinUrl;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 動き出しは重く、だんだん速くなって、ぴたりと止まる */
const slam = (t: number) => (t >= 1 ? 1 : t <= 0 ? 0 : t * t * (0.35 + 0.65 * t));
interface Door { y: number; h: number; /** 左右の石の、合わせ目 */ seam: number; late: number }

/** 石の戸 1 枚ぶんの絵：打ちっぱなしの石に、行き先の名前を、白く大きく塗る */
function paint(w: number, h: number, words: string, face: string) {
  const board = Object.assign(document.createElement('canvas'), { width: w, height: h }), pen = board.getContext('2d')!; pen.fillStyle = '#2a2d32'; pen.fillRect(0, 0, w, h);
  if (skin.complete && skin.naturalWidth) { const size = Math.max(380, h * 0.62); pen.filter = 'grayscale(1) contrast(1.5) brightness(0.50)'; for (let y = 0; y < h; y += size) for (let x = 0; x < w; x += size) pen.drawImage(skin, x, y, size, size); pen.filter = 'none'; pen.globalCompositeOperation = 'multiply'; pen.fillStyle = '#c9d2e2'; pen.fillRect(0, 0, w, h); pen.globalCompositeOperation = 'source-over'; }
  const light = pen.createLinearGradient(0, 0, w * 0.3, h); light.addColorStop(0, 'rgb(255 255 255 / 0.10)'); light.addColorStop(0.5, 'rgb(0 0 0 / 0.06)'); light.addColorStop(1, 'rgb(0 0 0 / 0.46)'); pen.fillStyle = light; pen.fillRect(0, 0, w, h);
  pen.fillStyle = '#f1f2f3'; pen.textAlign = 'center'; pen.textBaseline = 'alphabetic'; pen.font = `900 100px ${face}`; const m = pen.measureText(words), size = 100 * Math.min(w * 0.90 / Math.max(1, m.width), h * 0.46 / Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent)); pen.font = `900 ${size}px ${face}`; const n = pen.measureText(words); pen.fillText(words, w / 2, h / 2 + (n.actualBoundingBoxAscent - n.actualBoundingBoxDescent) / 2); return board;
}

function make() {
  let canvas: HTMLCanvasElement | null = null, pen: CanvasRenderingContext2D | null = null, board: HTMLCanvasElement | null = null, doors: Door[] = [], raf = 0, start = 0, phase: 'shut' | 'held' | 'open' = 'shut', asked = false;
  const [W, H] = [() => canvas!.width, () => canvas!.height];
  function frame(now: number) {
    raf = requestAnimationFrame(frame); if (!start) start = now; const t = now - start; if (phase === 'shut' && t >= SHUT_MS) { phase = 'held'; } if (phase === 'held' && asked) { phase = 'open'; start = now; }
    const gone = phase === 'open' ? now - start : 0; if (phase === 'open' && gone > OPEN_MS) { drop(); return; }
    const [w, h] = [W(), H()]; pen!.clearRect(0, 0, w, h); const jolt = phase === 'held' || (phase === 'shut' && t > SHUT_MS - 60) ? Math.exp(-(t - SHUT_MS + 60) / 50) * Math.sin(t * 0.16) * h * 0.004 : 0;
    doors.forEach(({ y, h: tall, seam, late }, i) => {
      const k = phase === 'open' ? 1 - slam((gone - late * 0.9) / (OPEN_MS - 170)) : slam((t - late) / (SHUT_MS - 175)); if (k <= 0) return;
      for (const side of [-1, 1]) {
        const long = side < 0 ? seam : w - seam, x = side < 0 ? -long * (1 - k) : seam + long * (1 - k), from = side < 0 ? 0 : seam, top = y + jolt; pen!.drawImage(board!, from, y, long, tall, x, top, long, tall);
        // 石の縁：上は明るく、下と合わせ目は暗く。すき間からは、赤い光がもれる
        pen!.fillStyle = 'rgb(255 255 255 / 0.26)'; pen!.fillRect(x, top, long, Math.max(1, h * 0.0014)); pen!.fillStyle = 'rgb(0 0 0 / 0.62)'; pen!.fillRect(x, top + tall - h * 0.003, long, h * 0.003); const end = side < 0 ? x + long : x; pen!.fillStyle = side < 0 ? 'rgb(0 0 0 / 0.5)' : 'rgb(255 255 255 / 0.22)'; pen!.fillRect(side < 0 ? end - h * 0.002 : end, top, h * 0.002, tall);
        if (k < 1) { const glow = pen!.createLinearGradient(end, 0, end + side * -w * 0.05, 0); glow.addColorStop(0, `rgb(255 40 40 / ${0.85 * (1 - k * 0.4)})`); glow.addColorStop(1, 'rgb(255 20 30 / 0)'); pen!.globalCompositeOperation = 'lighter'; pen!.fillStyle = glow; pen!.fillRect(side < 0 ? end : end - w * 0.05, top, w * 0.05, tall); pen!.globalCompositeOperation = 'source-over'; }
      } void i;
    });
  }
  function drop() { cancelAnimationFrame(raf); canvas?.remove(); canvas = null; pen = null; board = null; start = 0; asked = false; }
  return {
    /** 閉まりきるまでの間は true */
    falling: () => !!canvas && phase === 'shut',
    /** 左右から石の戸を閉める。words は、行き先の名前、face は、その書体 */
    shut(words: string, face: string) {
      drop(); if (calm()) return; const k = Math.min(1.25, devicePixelRatio || 1, Math.sqrt(2.6e6 / (innerWidth * innerHeight))); canvas = Object.assign(document.createElement('canvas'), { className: 'ct-cover', width: Math.round(innerWidth * k), height: Math.round(innerHeight * k) }); canvas.setAttribute('aria-hidden', 'true'); pen = canvas.getContext('2d')!; document.body.append(canvas); board = paint(canvas.width, canvas.height, words, face);
      const cuts = Array.from({ length: ROWS }, (_, i) => 0.75 + dice(i, words.length + 3) * 0.6), all = cuts.reduce((a, b) => a + b, 0); let y = 0; doors = cuts.map((c, i) => { const h = c / all * canvas!.height, one = { y, h, seam: canvas!.width * (0.5 + (i % 2 ? 1 : -1) * (0.08 + 0.20 * dice(i, 5))), late: 130 * dice(i, 11) + Math.abs(i - ROWS / 2) * 9 }; y += h; return one; }); phase = 'shut'; start = 0; asked = false; raf = requestAnimationFrame(frame);
    },
    open() { asked = true; }, drop,
  };
}
export const shutter = make();
