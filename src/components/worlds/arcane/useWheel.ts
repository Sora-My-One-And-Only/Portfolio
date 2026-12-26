import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as Press } from 'react';
import { dial, NOTCH, onTop, turnTo } from '../../../lib/scene/arcane-dial';

/** これだけ動いたら、押したのではなく、つかんで回したとみなす（px） */
const GRIP = 7;

/**
 * 作品の輪を、手で回す。輪の上では、円にそって。絵の上と、指で触るときは、横へ払う。離すと、勢いの分だけ進んで、いちばん近い名前で止まる。
 * 見た目は、うしろの紙のほうが描く（lib/scene/arcane-dial.ts の角度を、ここから書き換える）
 */
export function useWheel(start: number, onHand: () => void, onTurn: (index: number) => void) {
  const [index, setIndex] = useState(start), now = useRef(start), heard = useRef(onTurn);
  heard.current = onTurn;
  useEffect(() => { turnTo(now.current, true); }, []);
  const show = (i: number) => { if (i === now.current) return; now.current = i; setIndex(i); heard.current(i); };
  /** 数がいくつ離れていても、近いほうへ回る */
  const go = (i: number) => { const n = Math.round(2 * Math.PI / NOTCH), to = ((i % n) + n) % n; turnTo(to); show(to); };
  const pick = (i: number) => { onHand(); go(i); };

  function onPointerDown(event: Press<HTMLDivElement>) {
    if (event.button !== 0) return;
    const box = event.currentTarget, { left, top, width, height } = box.getBoundingClientRect(), cx = left + width / 2, cy = top + height / 2, r = width / 2, id = event.pointerId;
    const flat = event.pointerType !== 'mouse' || Boolean((event.target as Element).closest('button'));
    let x = event.clientX, y = event.clientY, far = 0, moving = false, at = event.timeStamp, speed = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - x, dy = e.clientY - y;
      if (!moving && (far += Math.hypot(dx, dy)) < GRIP) { x = e.clientX; y = e.clientY; return; }
      if (!moving) { moving = true; box.setPointerCapture(id); box.dataset.held = ''; dial.held = true; }
      const u = x - cx, v = y - cy, by = flat ? dx / (r * 0.62) : (u * dy - v * dx) / Math.max(u * u + v * v, (r * 0.6) ** 2), dt = Math.max(1, e.timeStamp - at);
      dial.goal += by;
      speed += (by / dt - speed) * Math.min(1, dt / 40);
      [x, y, at] = [e.clientX, e.clientY, e.timeStamp];
      onHand();
      show(onTop(dial.goal));
    };
    const drop = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      removeEventListener('pointermove', move); removeEventListener('pointerup', drop); removeEventListener('pointercancel', drop);
      if (!moving) return;
      dial.held = false;
      delete box.dataset.held;
      // 回したあとの「押した」は、作品を開く合図にしない
      const swallow = (click: MouseEvent) => { click.stopPropagation(); click.preventDefault(); };
      addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => removeEventListener('click', swallow, { capture: true }), 60);
      if (e.timeStamp - at < 90) { dial.goal += speed * 170; dial.speed = speed * 1000; }
      pick(onTop(dial.goal));
    };
    addEventListener('pointermove', move); addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  }
  /** 輪に書いた名前を押す */
  function onClick(event: React.MouseEvent<HTMLDivElement>) {
    if ((event.target as Element).closest('button')) return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect(), u = (event.clientX - left) / width * 2 - 1, v = (event.clientY - top) / height * 2 - 1, r = Math.hypot(u, v);
    if (r > 0.78 && r < 1.02) pick(now.current + Math.round(Math.atan2(u, -v) / NOTCH));
  }
  function onKeyDown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (by) pick(now.current + by); else if (event.key === 'Home') pick(0); else if (event.key === 'End') pick(-1); else return;
    event.preventDefault();
  }
  return { index, go, pick, bind: { onPointerDown, onClick, onKeyDown, onDragStart: (event: { preventDefault: () => void }) => event.preventDefault(), style: { touchAction: 'pan-y' } } };
}
