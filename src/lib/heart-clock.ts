import { secondThump } from './audio/heartbeat';

/** いちばん新しい 1 拍。音（hooks/useHeartbeat.ts）と、画面の血管（components/omote/Decay.tsx）の拍子をそろえるために共有する */
export const heart = { at: -Infinity, period: 1 };

const bump = (seconds: number, center: number, width: number) => Math.exp(-(((seconds - center) / width) ** 2));

/** いまの脈の強さ（0〜1） */
export function pulseNow(now = performance.now()) {
  const seconds = (now - heart.at) / 1000;
  return bump(seconds, 0.06, 0.055) + 0.6 * bump(seconds, 0.06 + secondThump(heart.period), 0.055);
}
