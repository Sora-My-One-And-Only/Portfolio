import { landing } from './beat';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 押した手もとに、短い線を散らす。押した瞬間ではなく、次の 16 分音符の上で開くので、だれが押しても、拍に合って見える。返すのは、やめる関数 */
export function ticks() {
  const waiting = new Set<number>();
  const press = (event: MouseEvent) => {
    // キーボードで押したとき（detail が 0）は、手もとの場所がないので、出さない
    if (!event.detail || calm()) return;
    const [x, y] = [event.clientX, event.clientY], timer = window.setTimeout(() => {
      waiting.delete(timer); const one = Object.assign(document.createElement('div'), { className: 'hf-tick' }); one.setAttribute('aria-hidden', 'true'); one.style.left = `${x}px`; one.style.top = `${y}px`;
      for (let i = 0; i < 7; i++) { const line = document.createElement('i'); line.style.setProperty('--i', `${i}`); one.append(line); }
      document.body.append(one); window.setTimeout(() => one.remove(), 340);
    }, Math.max(0, landing(4, 0) - performance.now())); waiting.add(timer);
  };
  document.addEventListener('click', press, true);
  return () => { document.removeEventListener('click', press, true); waiting.forEach(clearTimeout); };
}
