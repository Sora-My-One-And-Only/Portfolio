import { useEffect, useEffectEvent, useRef } from 'react';

/** 窓をこれだけ動かしたら、動かしたと数える（px）。最大化などの小さなずれは数えない */
const MOVED_PX = 180;
/** もう 1 つのタブが閉じたあと、読み込み直しただけではないか、確かめるために待つ（ミリ秒） */
const GONE_MS = 5000;
/** 同じカードの上でマウスが止まっていたら、迷っていると数えるまで（ミリ秒） */
const LINGERED_MS = 14_000;
const CHECK_MS = 3000;
/** 題名を書いてあるもの。鍵のかかった項目は、題名を読み上げてしまわないよう除く */
const TITLED = '.card-3d-console:not([data-shut]), [data-knocks]:not([data-shut])';

export interface WindowTraces {
  moved: boolean;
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
export function useWindowTraces(active: boolean, /** ほかに開いていたタブが、ぜんぶ閉じた */ onTwinGone: () => void) {
  const traces = useRef<WindowTraces>({ moved: false, twin: false, resting: '' });

  useEffect(() => {
    if (!active) return;
    const start = { x: window.screenX, y: window.screenY };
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
      now.resting = over && performance.now() - since > LINGERED_MS ? titleIn(over) : '';
    }, CHECK_MS);
    // 送ると、マウスの下にあるものが変わる。動かすまでは、何の上にあるか分からない。
    const onScroll = () => { over = null; };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearInterval(clock);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [active]);

  // 同じサイトを開いているタブどうしで、声をかけ合う。読み込み直したタブを、閉じたと間違えないよう、話せない間（active でない間）も返事はする。
  const gone = useEffectEvent(onTwinGone);
  useEffect(() => {
    if (!('BroadcastChannel' in window)) return;
    const channel = new BroadcastChannel('omote-here');
    let timer = 0;
    channel.onmessage = ({ data }) => {
      window.clearTimeout(timer);
      if (data === 'bye') {
        traces.current.twin = false;
        // まだほかに開いていれば、返事が来る。
        channel.postMessage('hello');
        timer = window.setTimeout(gone, GONE_MS);
        return;
      }
      traces.current.twin = true;
      if (data === 'hello') channel.postMessage('here');
    };
    channel.postMessage('hello');
    const leave = () => channel.postMessage('bye');
    window.addEventListener('pagehide', leave);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pagehide', leave);
      channel.close();
    };
  }, []);

  return traces;
}
