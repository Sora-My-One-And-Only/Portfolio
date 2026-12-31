import { carry } from '../carry';
import { BOW, EAR, EYE_RADIUS, EYES, HEAD, KNOT, MARK, STITCH } from '../mark-shape';

/** 画面が 1 枚ぶん流れて、待ち受けの絵が出そろうまで・次のページが流れてくるまで（ミリ秒） */
export const SHUT_MS = 520;
const OPEN_MS = 560, TAU = Math.PI * 2, C = { cream: '#f4e8c8', ink: '#2b2422', mint: '#93cdb4', tomato: '#d5452c', gold: '#e3a92f', sky: '#9acbca', blue: '#3f78a6', white: '#fbf6e6' };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 縦に流れるとき、いっしょに動くもの：うしろの場面・ヘッダー・ページの中身 */
const parts = () => [...document.querySelectorAll<HTMLElement>('.world-scene, .fo-header, .fo-chapter[data-on] .fo-in, .world-fallout > .relative.z-10:not(main) > :first-child')];
/** はじめは引っかかり、一気に流れて、行きすぎてから止まる */
const slip = (t: number) => { const k = Math.min(1, Math.max(0, t)); return k < 0.18 ? k * k * 1.1 : Math.min(1.028, 0.036 + 0.992 * (1 - (1 - (k - 0.18) / 0.82) ** 2.6)) - 0.028 * Math.max(0, (k - 0.8) / 0.2); };

/** 待ち受けの絵（テストカード）：色の板・目盛り・まんなかの丸に、うさぎ。下の帯に、ひとこと */
function card(w: number, h: number, words: string, face: string) {
  const board = Object.assign(document.createElement('canvas'), { width: w, height: h }), pen = board.getContext('2d')!, s = Math.min(h, w * 1.05), [cx, cy] = [w / 2, h * 0.47], r = s * 0.33, line = Math.max(1.4, s * 0.0024);
  const box = (x: number, y: number, a: number, b: number, fill: string) => { pen.fillStyle = fill; pen.fillRect(x, y, a, b); }, ring = (x: number, y: number, radius: number, fill: string | null, wide = line) => { pen.beginPath(); pen.arc(x, y, radius, 0, TAU); if (fill) { pen.fillStyle = fill; pen.fill(); } if (wide) { pen.lineWidth = wide; pen.strokeStyle = C.ink; pen.stroke(); } };
  box(0, 0, w, h, C.cream); const cell = s / 11; pen.strokeStyle = 'rgb(43 36 34 / 0.34)'; pen.lineWidth = line; pen.beginPath(); for (let x = cx % cell; x < w; x += cell) { pen.moveTo(x, 0); pen.lineTo(x, h); } for (let y = cy % cell; y < h; y += cell) { pen.moveTo(0, y); pen.lineTo(w, y); } pen.stroke();
  // 上と下の縁の、白黒の刻み
  const n = Math.ceil(w / cell), notch = s * 0.030; for (let i = 0; i < n; i++) for (const y of [0, h - notch]) box(i * cell + (cx % cell) - cell, y, cell, notch, i % 2 ? C.ink : C.white);
  for (const x of [-1, 1]) for (const y of [-1, 1]) { const [a, b] = [cx + x * Math.min(w * 0.41, s * 0.72), cy + y * s * 0.315]; ring(a, b, s * 0.085, C.white); ring(a, b, s * 0.060, null); ring(a, b, s * 0.034, C.ink, 0); pen.beginPath(); pen.moveTo(a - s * 0.085, b); pen.lineTo(a + s * 0.085, b); pen.moveTo(a, b - s * 0.085); pen.lineTo(a, b + s * 0.085); pen.lineWidth = line; pen.stroke(); }
  const bars = [C.gold, C.mint, C.tomato, C.blue], wide = Math.min(w * 0.94, s * 1.62), tall = s * 0.115; for (const side of [-1, 1]) bars.forEach((tint, i) => { const x = side < 0 ? cx - wide / 2 + i * (wide / 2 - r) / 4 : cx + r + i * (wide / 2 - r) / 4; box(x, cy - tall / 2, (wide / 2 - r) / 4 + 1, tall, side < 0 ? tint : bars[3 - i]); });
  // まんなかの丸：わずかにずれた、色の版と墨の線
  ring(cx + s * 0.006, cy + s * 0.005, r * 1.04, C.mint, 0); ring(cx, cy, r * 1.04, null, line * 2.2); ring(cx, cy, r * 0.93, null, line); pen.save(); pen.translate(cx, cy + r * 0.05); const k = r * 1.30 / 44; pen.scale(k, k); pen.translate(-MARK / 2, -MARK / 2 - 4); const ear = new Path2D(EAR); pen.fillStyle = C.ink; pen.fill(ear); pen.save(); pen.translate(MARK, 0); pen.scale(-1, 1); pen.fill(ear); pen.restore(); pen.beginPath(); pen.ellipse(HEAD.x, HEAD.y, HEAD.rx + 1.5, HEAD.ry + 1.5, 0, 0, TAU); pen.fillStyle = C.mint; pen.fill(); pen.beginPath(); pen.ellipse(HEAD.x, HEAD.y, HEAD.rx, HEAD.ry, 0, 0, TAU); pen.fillStyle = C.ink; pen.fill();
  pen.strokeStyle = C.cream; pen.lineWidth = 2; pen.lineCap = 'round'; for (const eye of EYES) { pen.beginPath(); pen.arc(eye.x, eye.y, EYE_RADIUS, 0, TAU); pen.moveTo(eye.x - STITCH, eye.y - STITCH); pen.lineTo(eye.x + STITCH, eye.y + STITCH); pen.moveTo(eye.x + STITCH, eye.y - STITCH); pen.lineTo(eye.x - STITCH, eye.y + STITCH); pen.stroke(); } pen.fillStyle = C.tomato; for (const loop of BOW) { pen.beginPath(); loop.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y))); pen.closePath(); pen.fill(); } pen.beginPath(); pen.arc(KNOT.x, KNOT.y, KNOT.r, 0, TAU); pen.fill(); pen.restore();
  pen.font = `900 100px ${face}`; const size = Math.min(s * 0.098, w * 0.80 / Math.max(1, pen.measureText(words).width) * 100), y = h * 0.885; pen.font = `900 ${size}px ${face}`; const long = pen.measureText(words).width + size * 1.7, high = size * 1.62, lean = high * 0.24, band = (dx: number, dy: number) => { pen.beginPath(); pen.moveTo(cx - long / 2 + lean + dx, y - high / 2 + dy); pen.lineTo(cx + long / 2 + lean + dx, y - high / 2 + dy); pen.lineTo(cx + long / 2 - lean + dx, y + high / 2 + dy); pen.lineTo(cx - long / 2 - lean + dx, y + high / 2 + dy); pen.closePath(); }; band(s * 0.006, s * 0.006); pen.fillStyle = C.tomato; pen.fill(); band(0, 0); pen.strokeStyle = C.ink; pen.lineWidth = line * 1.8; pen.lineJoin = 'round'; pen.stroke(); pen.fillStyle = C.white; pen.textAlign = 'center'; pen.textBaseline = 'alphabetic'; const m = pen.measureText(words); pen.save(); pen.transform(1, 0, -0.14, 1, y * 0.14, 0); pen.fillText(words, cx, y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); pen.restore(); return board;
}

/** ページが替わる間の、テレビ。前のページは下へ流れ、上から黒い帯と待ち受けの絵が下りてきて、また流れて、次のページになる */
function tube() {
  let canvas: HTMLCanvasElement | null = null, pen: CanvasRenderingContext2D | null = null, art: HTMLCanvasElement | null = null, raf = 0, start = 0, phase: 'shut' | 'held' | 'open' = 'shut', asked = false, moved: HTMLElement[] = [], seek = '', berth: HTMLElement | null = null, hidden: HTMLElement | null = null;
  const shift = (y: number) => moved.forEach(one => { one.style.translate = `0 ${y.toFixed(1)}px`; }), still = () => { moved.forEach(one => { one.style.translate = ''; }); moved = []; };
  /** 運ばれてきた絵が着いた：本物を見せて、枠を片づける */
  const land = () => { if (hidden) hidden.style.opacity = ''; hidden = null; berth?.remove(); berth = null; };
  /** 運ばれてくる絵の、着く場所。流れているページの中では場所が動くので、ページが止まっている間だけ測り（先頭へ戻るのが遅れるので、毎コマ測り直す）、見えない枠を画面に置いておく */
  function dock() {
    if (seek) { const one = document.querySelector<HTMLElement>(seek); if (!one?.getBoundingClientRect().width) return; seek = ''; hidden = one; one.style.opacity = '0'; const mine = berth = Object.assign(document.createElement('div'), { className: 'fo-berth' }); mine.style.cssText = 'position:fixed;pointer-events:none'; document.body.append(mine); setTimeout(() => { if (berth === mine) land(); }, 1700); }
    if (!hidden || !berth) return; const { left, top, width, height } = hidden.getBoundingClientRect(); Object.assign(berth.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
  }
  /** 絵を、上の端 top（px）に置く。速く流れている間は、横にもゆがむ */
  function put(top: number, speed: number, now: number) {
    const [w, h] = [canvas!.width, canvas!.height], gap = h * 0.075; pen!.clearRect(0, 0, w, h); pen!.fillStyle = '#14100f'; pen!.fillRect(0, top - gap, w, h + gap * 2); const wave = Math.min(1, speed) * h * 0.030; if (wave < 0.6) { pen!.drawImage(art!, 0, top); return; } const step = Math.ceil(h / 90);
    for (let y = 0; y < h; y += step) { const at = top + y; if (at > h || at + step < 0) continue; const k = y / h; pen!.drawImage(art!, 0, y, w, step, wave * (Math.sin(k * 5.2 + now * 0.012) * 0.7 + Math.sin(k * 13 - now * 0.02) * 0.22), at, w, step + 1); }
  }
  function frame(now: number) {
    raf = requestAnimationFrame(frame); if (!start) start = now; const t = now - start, h = canvas!.height, gap = h * 0.075;
    if (phase === 'shut') { const k = slip(t / SHUT_MS); put(-(h + gap) * (1 - k), k > 0.985 ? 0 : 1 - Math.abs(k - 0.5), now); shift(k * innerHeight * 1.075); if (t >= SHUT_MS) { phase = 'held'; still(); } return; }
    if (phase === 'held') { dock(); put(Math.sin(now * 0.05) * h * 0.0016, 0, now); if (asked) { phase = 'open'; start = now; moved = parts(); shift(-innerHeight * 1.075); } return; }
    const k = slip(t / OPEN_MS); put((h + gap) * k, k > 0.985 ? 0 : 1 - Math.abs(k - 0.5), now); shift(-innerHeight * 1.075 * (1 - k)); if (t >= OPEN_MS) drop();
  }
  function drop() { cancelAnimationFrame(raf); still(); canvas?.remove(); canvas = null; pen = null; art = null; start = 0; asked = false; }
  return {
    /** 前のページが、まだ見えている間は true */
    falling: () => !!canvas && phase === 'shut',
    /** 次のページに替わったあと、流れ終わるまでは true */
    coming: () => !!canvas && phase !== 'shut',
    /** このあと、絵が to（CSS の選び方）へ運ばれてくる。着いたら land を呼ぶ */
    expect(to: string) { seek = to; }, land,
    /** 画面を流す。words は、待ち受けの絵の、ひとこと、face は、その書体 */
    shut(words: string, face: string) { drop(); land(); if (calm()) { seek = ''; return; } const k = Math.min(1.25, devicePixelRatio || 1, Math.sqrt(2.4e6 / (innerWidth * innerHeight))); canvas = Object.assign(document.createElement('canvas'), { className: 'fo-cover', width: Math.round(innerWidth * k), height: Math.round(innerHeight * k) }); canvas.setAttribute('aria-hidden', 'true'); pen = canvas.getContext('2d')!; document.body.append(canvas); art = card(canvas.width, canvas.height, words, face); moved = parts(); phase = 'shut'; start = 0; asked = false; raf = requestAnimationFrame(frame); },
    open() { asked = true; }, drop,
  };
}
export const tuner = tube();
/** 押した絵 from を、次のページの絵 to の場所へ運ぶ */
export function bring(from: Element | null, to: string) { if (!from?.getBoundingClientRect().width) return; tuner.expect(to); carry(from, '.fo-berth', { ms: 780, className: 'fo-carried', onLand: tuner.land }); }
