/** 斬る向き：右へ行くほど上がる。画面の幅いっぱいで、これだけ上がる（高さとの割合） */
export const RISE = 0.34;
/** 線が走る・切れたまま止まる・左右へ飛んでいく（ms） */
export const RUN = 90, HANG = 70, FLY = 330, SLASH_MS = RUN + HANG + FLY;

/** 切れた 2 枚の、いまのずれ（窓の幅・高さとの割合）と傾き。t は、斬り始めてからの ms */
export function apart(t: number) { const k = Math.min(1, Math.max(0, (t - RUN - HANG) / FLY)), e = k * k * (1.6 - 0.6 * k), nudge = t > RUN ? 0.010 * Math.min(1, (t - RUN) / 40) : 0; return { x: 0.22 * e + nudge, y: 1.12 * e - nudge * 0.2, turn: 0.10 * e }; }
/** 前の章の文章を 2 枚に写して、斜めの線の上と下に切り、画布の絵と一緒にすべらせる */
export function torn(root: HTMLElement, chapter: HTMLElement) {
  const layer = Object.assign(document.createElement('div'), { className: 'hf-torn' }), [w, h] = [innerWidth, innerHeight], low = h / 2 + h * RISE / 2, high = h / 2 - h * RISE / 2; layer.setAttribute('aria-hidden', 'true'); layer.inert = true;
  const halves = [0, 1].map(i => {
    const half = Object.assign(document.createElement('div'), { className: 'hf-half' }), copy = chapter.cloneNode(true) as HTMLElement; copy.removeAttribute('id'); copy.querySelectorAll('[id]').forEach(one => one.removeAttribute('id')); copy.querySelectorAll('[data-old], .hf-cuts, .hf-bang').forEach(one => one.remove());
    // 動く標志は 2D の画布なので、写しには、いまの絵を描き写す
    const from = chapter.querySelectorAll('canvas'); copy.querySelectorAll('canvas').forEach((one, k) => { try { one.width = from[k].width; one.height = from[k].height; one.getContext('2d')?.drawImage(from[k], 0, 0); } catch { /* 写せない標志は、空けておく */ } });
    half.style.clipPath = i ? `polygon(0 ${low}px, ${w}px ${high}px, ${w}px ${h}px, 0 ${h}px)` : `polygon(0 0, ${w}px 0, ${w}px ${high}px, 0 ${low}px)`; half.append(copy); layer.append(half); return half;
  }), line = Object.assign(document.createElement('i'), { className: 'hf-slash' }); layer.append(line); line.style.rotate = `${-Math.atan2(h * RISE, w)}rad`; root.append(layer);
  return {
    move(t: number) {
      const { x, y, turn } = apart(t); halves.forEach((one, i) => { const s = i ? 1 : -1; one.style.transform = `translate(${s * -x * w}px, ${s * y * h}px) rotate(${s * -turn}rad)`; });
      // 白い線：左下から右上へ走り、細くなって消える
      const run = Math.min(1, t / RUN), fade = Math.min(1, Math.max(0, (t - RUN * 0.6) / 220)); line.style.scale = `${run} ${1 - fade}`; line.style.visibility = fade >= 1 ? 'hidden' : 'visible';
    },
    drop() { layer.remove(); },
  };
}
