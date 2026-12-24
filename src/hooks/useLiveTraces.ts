import { useEffect, useEffectEvent, useRef } from 'react';
import type { LiveTrace } from '../content/omote/meta';

/** すぐに話せなかったとき、話し直す間隔と、あきらめるまで（ミリ秒）。ほかの話のあとは 40 秒空ける（lib/voice-pace.ts）ので、それよりは長く待つ。遅れすぎると、「いま」のことに聞こえない */
const RETRY_MS = 3000;
const STALE_MS = 70_000;
/** 日付が変わったかを見に行く間隔 */
const DATE_MS = 15_000;

/**
 * 訪問者の手元で、たったいま起きたこと（通信が切れた・つながった・電源の線が抜けた・日付が変わった・もう 1 つのタブが閉じた）に、うさぎが気づく。
 * どれもページを開いている間に 1 回だけ。speak は、ほかの話の途中なら何もせず false を返す。どこにも送らない。
 * 戻り値は、もう 1 つのタブが閉じたことを知らせる関数（見分け方は useWindowTraces）。
 */
export function useLiveTraces(active: boolean, speak: (trace: LiveTrace) => boolean) {
  const told = useRef(new Set<LiveTrace>());
  const latest = useRef<{ trace: LiveTrace; at: number } | null>(null);

  const tell = useEffectEvent(() => {
    const now = latest.current;
    if (!now || !active) return;
    if (performance.now() - now.at > STALE_MS) latest.current = null;
    else if (speak(now.trace)) {
      told.current.add(now.trace);
      latest.current = null;
    }
  });
  const notice = (trace: LiveTrace) => {
    // 切れたことに触れていないのに、つながったとだけ言っても、伝わらない。
    if (told.current.has(trace) || (trace === 'online' && !told.current.has('offline'))) return;
    latest.current = { trace, at: performance.now() };
  };
  const noticed = useEffectEvent(notice);

  useEffect(() => {
    let stopped = false;
    const offline = () => noticed('offline');
    const online = () => {
      // つながり直したら、「切れた」とは、もう言わない。
      if (latest.current?.trace === 'offline') latest.current = null;
      noticed('online');
    };
    window.addEventListener('offline', offline);
    window.addEventListener('online', online);

    let day = new Date().getDate();
    const calendar = window.setInterval(() => {
      const today = new Date().getDate();
      if (today !== day) noticed('midnight');
      day = today;
    }, DATE_MS);
    const retry = window.setInterval(tell, RETRY_MS);

    type Battery = EventTarget & { charging: boolean };
    let battery: Battery | undefined;
    const onCharge = () => { if (battery && !battery.charging) noticed('unplugged'); };
    const { getBattery } = navigator as Navigator & { getBattery?: () => Promise<Battery> };
    getBattery?.call(navigator).then((found) => {
      if (stopped) return;
      battery = found;
      battery.addEventListener('chargingchange', onCharge);
    }).catch(() => { /* 教えてくれないブラウザでは、電源のことは話さない */ });

    return () => {
      stopped = true;
      window.removeEventListener('offline', offline);
      window.removeEventListener('online', online);
      window.clearInterval(calendar);
      window.clearInterval(retry);
      battery?.removeEventListener('chargingchange', onCharge);
    };
  }, []);

  return notice;
}
