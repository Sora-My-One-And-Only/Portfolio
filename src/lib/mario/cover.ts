/** 帽子が、見る人の頭にすっぽりかぶさるまで・脱げきるまで（ミリ秒） */
export const SHUT_MS = 470;
const OPEN_MS = 560, still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.scene !== 'on';

/**
 * ページが替わる間の幕：本物の帽子が、見る人の頭にかぶさって、裏地で真っ暗になる。向こうで替わったら、脱げて飛んでいく。
 * 描くのは紙の上の撮影台（lib/stage/mario/world）で、ここは、いまどこまで進んだかだけを持つ。描けない端末では、何も起きない
 */
function hood() {
  let phase: 'off' | 'shut' | 'held' | 'open' = 'off', start = 0, asked = false;
  return {
    /** かぶりきるまでは true（前のページの絵のまま待つ） */ falling: () => phase === 'shut',
    /** かぶったあと、脱げきるまでは true */ coming: () => phase === 'held' || phase === 'open',
    /** いまの進みぐあい：k は 0 で外、1 で真っ暗。back は、脱げていくところ。毎コマ呼ぶ */
    at(now: number) {
      if (phase === 'shut' && now - start >= SHUT_MS) phase = 'held';
      if (phase === 'held' && asked) { phase = 'open'; start = now; }
      if (phase === 'open' && now - start >= OPEN_MS) phase = 'off';
      return phase === 'off' ? null : phase === 'shut' ? { k: (now - start) / SHUT_MS, back: false } : phase === 'held' ? { k: 1, back: false } : { k: 1 - (now - start) / OPEN_MS, back: true };
    },
    shut() { asked = false; phase = still() ? 'off' : 'shut'; start = performance.now(); }, open() { asked = true; }, drop() { asked = true; },
  };
}
export const cap = hood();
