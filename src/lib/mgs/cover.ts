/** かぶりきるまで・開ききるまで（ミリ秒）。TALL は、箱の内側の絵が、画面より縦に長い割合（下の縁まで写す） */
export const SHUT_MS = 340, TALL = 1.3;
const OPEN_MS = 620, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x: number) => Math.min(1, Math.max(0, x));

/** 場面が、まだ箱の内側を写していないときの、代わりの板 */
function spare() {
  const [w, h] = [innerWidth, Math.round(innerHeight * TALL)], board = Object.assign(document.createElement('canvas'), { width: w, height: h }), pen = board.getContext('2d')!, wash = pen.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.6); wash.addColorStop(0, '#8a5f30'); wash.addColorStop(0.3, '#3a2714'); wash.addColorStop(1, '#130d07'); pen.fillStyle = wash; pen.fillRect(0, 0, w, h * 0.97);
  const [a, b] = [Math.min(w * 0.19, 200), Math.min(w * 0.065, 66)]; pen.globalCompositeOperation = 'destination-out'; pen.beginPath(); pen.roundRect(w / 2 - a, h / 2 - b, a * 2, b * 2, b); pen.fill(); return board;
}

/**
 * ページが替わる間の、段ボール箱。上からすぽっとかぶり、中でページを入れ替える。
 * 専用ページへは、箱のふたを開くように、上下 2 枚に分かれて開き、表紙へは、箱ごと持ち上がる
 */
function carton() {
  let art: HTMLCanvasElement | null = null, all: HTMLDivElement | null = null, halves: HTMLCanvasElement[] = [], hole: HTMLElement | null = null, raf = 0, start = 0, phase: 'shut' | 'held' | 'open' = 'shut', asked = false, unpack = true;
  function frame(now: number) {
    raf = requestAnimationFrame(frame); if (!start) start = now; const t = now - start;
    if (phase === 'shut') { const k = clamp(t / 250), s = Math.max(0, t - 250) / 1000; all!.style.translate = `0 ${((k * k * (0.4 + 0.6 * k) - 1) * 116 + 1.6 * Math.sin(s * 40) * Math.exp(-s * 16)).toFixed(2)}vh`; if (t >= SHUT_MS) { phase = 'held'; start = now; all!.style.translate = '0 0'; } return; }
    if (phase === 'held') { hole!.style.opacity = '1'; all!.style.translate = `0 ${(0.5 * Math.sin(t * 0.018)).toFixed(2)}vh`; if (asked && t > 60) { phase = 'open'; start = now; } return; }
    const k = clamp(t / OPEN_MS), e = k * k * (3 - 2 * k); hole!.style.opacity = unpack ? '1' : (1 - clamp(k * 5)).toFixed(2);
    if (unpack) halves.forEach((one, i) => { one.style.transform = `perspective(150vmax) rotateX(${(i ? 1 : -1) * -112 * e ** 1.25}deg)`; one.style.filter = `brightness(${(1 + 0.5 * e).toFixed(2)})`; if (i === 0) hole!.style.scale = `1 ${Math.max(0, 1 - k * 7).toFixed(2)}`; }); else all!.style.translate = `0 ${(-118 * e ** 1.5).toFixed(2)}vh`; if (k >= 1) drop();
  }
  function drop() { cancelAnimationFrame(raf); all?.remove(); all = null; halves = []; hole = null; start = 0; asked = false; }
  return {
    /** 前のページが、まだ見えている間は true */
    falling: () => !!all && phase === 'shut',
    /** 次のページに替わったあと、開ききるまでは true */
    coming: () => !!all && phase !== 'shut',
    /** 箱の内側を写した絵に替える */
    dress(one: HTMLCanvasElement) { art = one; },
    /** かぶせる。open_ が true なら、あとで、ふたを開くように開く */
    shut(open_: boolean) {
      drop(); if (calm()) return; art ??= spare(); unpack = open_; all = Object.assign(document.createElement('div'), { className: 'mg-cover' }); all.setAttribute('aria-hidden', 'true'); all.style.translate = '0 -116vh'; hole = Object.assign(document.createElement('i'), { className: 'mg-cover-hole' }); all.append(hole); const { width: w, height: h } = art, half = Math.round(h / 2);
      halves = [0, 1].map(i => { const one = Object.assign(document.createElement('canvas'), { className: 'mg-flap', width: w, height: half }); one.dataset.half = i ? 'low' : 'top'; one.getContext('2d')!.drawImage(art!, 0, i * half, w, half, 0, 0, w, half); all!.append(one); return one; }); document.body.append(all); phase = 'shut'; start = 0; asked = false; raf = requestAnimationFrame(frame);
    },
    open() { asked = true; }, drop,
  };
}
export const lid = carton();
