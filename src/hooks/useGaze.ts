import { useEffect, useRef } from 'react';
import { isCalm } from '../lib/omote';

/** 見る向きを決め直す間隔（ミリ秒）。目は滑らかには動かず、ちらっ、ちらっと移るので、わざと粗くする */
const GLANCE_MS = 160;
/** マウスがこれより離れていたら、端まで寄せて見る（画面の短いほうに対する割合） */
const FAR = 0.45;

/**
 * 返した ref の中の目（[data-gaze]）を、マウスや指のある所へ向ける。
 * 向きは --gaze-x・--gaze-y（-1〜1）に書き、どれだけ寄せるかは CSS が決める。
 */
export function useGaze<T extends HTMLElement>() {
  const room = useRef<T>(null);

  useEffect(() => {
    if (isCalm()) return;
    // まだ触っていない人は、画面の真ん中にいるものとして見る。
    let target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const onPoint = ({ clientX: x, clientY: y }: PointerEvent) => { target = { x, y }; };
    const timer = window.setInterval(() => {
      // 昼の表示や別のタブを見ている間は、計算もしない。
      if (document.hidden || !room.current?.offsetParent) return;
      const eyes = [...room.current.querySelectorAll<HTMLElement>('[data-gaze]')];
      // 読み取りと書き込みを分けて、1 つごとに配置を計算し直させない。
      const boxes = eyes.map(eye => eye.getBoundingClientRect());
      const reach = Math.min(window.innerWidth, window.innerHeight) * FAR;
      eyes.forEach((eye, i) => {
        const { left, top, width, height } = boxes[i];
        const x = target.x - left - width / 2;
        const y = target.y - top - height / 2;
        const pull = Math.min(1, Math.hypot(x, y) / reach) / (Math.hypot(x, y) || 1);
        eye.style.setProperty('--gaze-x', (x * pull).toFixed(3));
        eye.style.setProperty('--gaze-y', (y * pull).toFixed(3));
      });
    }, GLANCE_MS);
    window.addEventListener('pointermove', onPoint, { passive: true });
    window.addEventListener('pointerdown', onPoint, { passive: true });
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('pointermove', onPoint);
      window.removeEventListener('pointerdown', onPoint);
    };
  }, []);

  return room;
}
