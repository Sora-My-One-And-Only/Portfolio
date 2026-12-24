import { useEffect, useRef } from 'react';

/** 窓をこれだけ動かしたら、動かしたと数える（px）。最大化などの小さなずれは数えない */
const MOVED_PX = 180;
/** 窓の広さが、はじめのこの割合より狭くなったら、狭くなったと数える */
const SHRUNK = 0.7;
/** 同じカードの上でマウスが止まっていたら、迷っていると数えるまで（ミリ秒） */
const LINGERED_MS = 14_000;
const CHECK_MS = 3000;
/** 題名を書いてあるもの。鍵のかかった項目は、題名を読み上げてしまわないよう除く */
const TITLED = '.card-3d-console:not([data-shut]), [data-knocks]:not([data-shut])';

export interface WindowTraces {
  moved: boolean;
  shrunk: boolean;
  /** 別のタブでも、このサイトを開いている */
  twin: boolean;
  /** マウスを置いたまま、手が止まっているカードの題名 */
  resting: string;
}

/** いま見えている題名。使ったあとに変わったもの（TurnedText）や、伏せてあるものは言わない */
function titleIn(card: Element | null | undefined) {
  const title = card?.querySelector('h3');
  return !title || title.querySelector('.omote-turned, .omote-ink, .sr-only') ? '' : title.textContent?.trim() ?? '';
}

/** うさぎが気づく、窓の動きと、マウスの止まっている所。この端末の中だけで見て、どこにも送らない */
export function useWindowTraces(active: boolean) {
  const traces = useRef<WindowTraces>({ moved: false, shrunk: false, twin: false, resting: '' });

  useEffect(() => {
    if (!active) return;
    const start = { x: window.screenX, y: window.screenY, area: window.innerWidth * window.innerHeight };
    let over: Element | null | undefined;
    let since = 0;
    const onMove = ({ target, pointerType }: PointerEvent) => {
      const card = pointerType === 'mouse' && target instanceof Element ? target.closest(TITLED) : null;
      if (card !== over) since = performance.now();
      over = card;
    };
    const clock = window.setInterval(() => {
      const now = traces.current;
      if (Math.hypot(window.screenX - start.x, window.screenY - start.y) > MOVED_PX) now.moved = true;
      if (window.innerWidth * window.innerHeight < start.area * SHRUNK) now.shrunk = true;
      now.resting = over && performance.now() - since > LINGERED_MS ? titleIn(over) : '';
    }, CHECK_MS);
    window.addEventListener('pointermove', onMove, { passive: true });

    // 同じサイトを開いているタブどうしで、声をかけ合う。
    const channel = 'BroadcastChannel' in window ? new BroadcastChannel('omote-here') : null;
    if (channel) {
      channel.onmessage = ({ data }) => {
        traces.current.twin = true;
        if (data === 'hello') channel.postMessage('here');
      };
      channel.postMessage('hello');
    }
    return () => {
      window.clearInterval(clock);
      window.removeEventListener('pointermove', onMove);
      channel?.close();
    };
  }, [active]);

  return traces;
}
