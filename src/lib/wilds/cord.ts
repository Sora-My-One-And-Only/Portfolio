import type { MotionValue } from 'motion/react';

/** ひものたるみ（x は、真ん中を 0、画面の端を ±1 とする。戻り値は、いちばん低い所を 1 とした深さ） */
export const SAG = (x: number) => 1 - Math.min(1.2, x * x);
/** 骨の札を、たるんだ革ひもに沿って並べる。端まで来た札は、反対の端へ回る */
export function strung(root: HTMLElement, at: MotionValue<number>) {
  const tags = [...root.querySelectorAll<HTMLElement>('[data-tag]')], many = tags.length; let [wide, unit, deep] = [1, 1, 1];
  const lay = (now: number) => tags.forEach((one, i) => {
    let d = (i - now) % many; if (d > many / 2) d -= many; if (d < -many / 2) d += many;
    const x = d * unit, t = x / (wide / 2), near = Math.max(0, 1 - Math.abs(d)), off = Math.abs(t) > 1.18;
    one.style.transform = `translate3d(${x.toFixed(1)}px, ${(SAG(t) * deep).toFixed(1)}px, 0) rotate(${(-t * deep / wide * 210).toFixed(2)}deg) scale(${(1 + near * 0.16).toFixed(3)})`; one.style.zIndex = `${10 - Math.round(Math.abs(d))}`; one.style.opacity = off ? '0' : '1'; one.toggleAttribute('data-off', off);
  });
  const size = () => { const style = getComputedStyle(root); wide = root.clientWidth; unit = tags[0].offsetWidth * 1.14; deep = parseFloat(style.getPropertyValue('--sag-px')) || root.querySelector<HTMLElement>('.mw-cord-line')!.offsetHeight; lay(at.get()); };
  size(); const watch = new ResizeObserver(size), stop = at.on('change', lay); watch.observe(root); return () => { watch.disconnect(); stop(); };
}
