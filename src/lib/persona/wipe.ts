import { BEAT } from './burst';
import { MASK, VIEW } from './face';
import { jitter } from './letters';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, hold = { easing: 'steps(1, end)' };
const MANY = 14, SHUT = 4;
/** 四方のかけらが、合わさって 1 枚の札になるまで（ミリ秒） */
export const SHUT_MS = SHUT * BEAT;
let layer: HTMLElement | null = null;

/** 画面のまわりを 14 に分けた、くさび形。合わさると、すきまなく画面をおおう */
function wedges(seed: number) {
  const [w, h] = [innerWidth, innerHeight], far = Math.hypot(w, h), [cx, cy] = [w * (0.5 + jitter(seed, 1) * 0.1), h * (0.5 + jitter(seed, 2) * 0.1)];
  const angles = Array.from({ length: MANY }, (_, i) => (i + jitter(seed, i + 5) * 0.32) / MANY * Math.PI * 2);
  return angles.map((a, i) => {
    const b = i + 1 < MANY ? angles[i + 1] : angles[0] + Math.PI * 2, at = (angle: number, r: number) => `${(cx + Math.cos(angle) * r).toFixed(1)}px ${(cy + Math.sin(angle) * r).toFixed(1)}px`;
    // となりと、ほんの少しだけ重ねる（合わせ目に、下の画面が見えないように）
    return { clip: `polygon(${cx.toFixed(1)}px ${cy.toFixed(1)}px, ${at(a - 0.006, far)}, ${at((a + b) / 2, far)}, ${at(b + 0.006, far)})`, mid: (a + b) / 2, far };
  });
}

/** ページの切り替え：四方から、紙のかけらが、止まりながら集まって、1 枚の赤い札の裏になる。次のページが置かれたら、また四方へ割れる */
export const wipe = {
  shut() {
    if (calm) return;
    layer?.remove();
    layer = document.createElement('div');
    layer.className = 'ps-wipe';
    layer.setAttribute('aria-hidden', 'true');
    const seed = performance.now() % 991;
    wedges(seed).forEach(({ clip, mid, far }, i) => {
      const bit = document.createElement('i'), away = (k: number) => ({ transform: `translate(${(Math.cos(mid) * far * k).toFixed(0)}px, ${(Math.sin(mid) * far * k).toFixed(0)}px)`, ...hold }), late = jitter(seed, i + 40) * 0.07;
      bit.style.clipPath = clip;
      bit.dataset.tint = String(i % 3);
      layer!.append(bit);
      bit.animate([away(0.62), away(0.4 + late), away(0.2 + late), away(0.06 + Math.max(0, late)), { transform: 'none' }], { duration: SHUT_MS, fill: 'both' });
    });
    const face = document.createElement('b');
    face.innerHTML = `<svg viewBox="${VIEW}"><path fill-rule="evenodd" d="${MASK}"/></svg>`;
    layer.append(face);
    face.animate([{ opacity: 0, ...hold }, { opacity: 0, ...hold }, { opacity: 0, ...hold }, { opacity: 0, ...hold }, { opacity: 1 }], { duration: SHUT_MS, fill: 'both' });
    document.body.append(layer);
  },
  open() {
    const old = layer;
    layer = null;
    if (!old) return;
    old.querySelector('b')?.remove();
    const seed = performance.now() % 991, parts = [...old.querySelectorAll('i')];
    wedges(seed).forEach(({ clip, mid, far }, i) => {
      const bit = parts[i], away = (k: number, turn: number) => ({ transform: `translate(${(Math.cos(mid) * far * k).toFixed(0)}px, ${(Math.sin(mid) * far * k).toFixed(0)}px) rotate(${turn.toFixed(1)}deg)`, ...hold }), spin = jitter(seed, i + 60) * 7;
      for (const run of bit.getAnimations()) run.cancel();
      bit.style.clipPath = clip;
      bit.animate([away(0, 0), away(0.05, spin * 0.3), away(0.2, spin * 0.7), away(0.44, spin), away(0.8, spin)], { duration: 5 * BEAT, fill: 'both' });
    });
    window.setTimeout(() => old.remove(), 5 * BEAT);
  },
  clear() { layer?.remove(); layer = null; },
};
