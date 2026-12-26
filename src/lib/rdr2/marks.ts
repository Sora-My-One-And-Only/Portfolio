import { link } from './link';

const HERE = '.world-rdr2', TALL = 90;
/** 狙いを定めたものに、赤い × を付ける。その間、うしろの場面の時間は、ゆっくりになる（マウスのときだけ。動きを減らす設定では、× だけ） */
export function deadEye() {
  const pool = Array.from({ length: 6 }, () => { const one = document.createElement('div'); one.className = 'rd-x'; one.setAttribute('aria-hidden', 'true'); one.append(document.createElement('i'), document.createElement('i')); document.body.append(one); return one; }); let [turn, aim]: [number, Element | null] = [0, null];
  const lose = () => { if (!aim) return; aim = null; link.aim = false; pool.forEach(one => { if (one.hasAttribute('data-on')) { one.removeAttribute('data-on'); one.setAttribute('data-off', ''); } }); };
  const over = (event: PointerEvent) => {
    const one = (event.target as Element).closest?.<HTMLElement>(`${HERE} :is(a, button, [role='tab'])`) ?? null; if (one === aim) return; lose(); if (!one || one.matches(':disabled, [inert] *')) return;
    aim = one; link.aim = !one.dataset.quiet; if (event.pointerType !== 'mouse' || 'quiet' in one.dataset || one.closest('.world-tools')) { link.aim = event.pointerType === 'mouse'; return; }
    link.aim = true; const box = one.getBoundingClientRect(), small = box.height < TALL, mark = pool[turn++ % pool.length]; mark.style.left = `${small ? box.right - Math.min(14, box.width * 0.12) : event.clientX}px`; mark.style.top = `${small ? box.top + 7 : event.clientY}px`; mark.style.rotate = `${(turn * 37) % 26 - 13}deg`; mark.removeAttribute('data-off'); mark.removeAttribute('data-on'); void mark.offsetWidth; mark.setAttribute('data-on', '');
  };
  const out = (event: PointerEvent) => { if (!event.relatedTarget) lose(); };
  document.addEventListener('pointerover', over, { passive: true }); document.addEventListener('pointerout', out, { passive: true }); addEventListener('scroll', lose, { passive: true }); addEventListener('pointerdown', lose, { passive: true });
  return () => { document.removeEventListener('pointerover', over); document.removeEventListener('pointerout', out); removeEventListener('scroll', lose); removeEventListener('pointerdown', lose); lose(); pool.forEach(one => one.remove()); };
}
