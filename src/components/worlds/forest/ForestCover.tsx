import { useEffect, useState, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { FOREST_WORDS } from '../../../content/world-words/forest';
import { islandDate, watchClock } from '../../../lib/forest/clock';
import { WorldMark } from '../WorldMark';
import { Isle, Ply, Talk } from './ForestBits';

const TAGS: Record<Locale, string> = { ja: 'ja-JP', zh: 'zh-CN', en: 'en-GB' };
/** 朝・昼・夕方・夜の、どれか */
const part = (hour: number) => (hour < 5 || hour >= 19 ? 3 : hour < 11 ? 0 : hour < 16 ? 1 : 2);
/** 島の、いまの日時。広場の時計が先へ飛ぶと、一緒に変わる */
export function useIslandDate() {
  const [now, setNow] = useState(islandDate); useEffect(() => { const read = () => setNow(islandDate()), timer = window.setInterval(read, 1000), stop = watchClock(read); return () => { clearInterval(timer); stop(); }; }, []); return now;
}
/** 表紙：島の朝昼晩。訪問者の時計と同じ時刻の空の下で、もなかが、たき火のそばに座っている */
export const ForestCover: FC<{ locale: Locale }> = ({ locale }) => {
  const now = useIslandDate(), w = FOREST_WORDS[locale], tag = TAGS[locale];
  return (
    <Isle id="top">
      <h1 className="sr-only">Sora Studio</h1>
      <Ply ahead={1.6}><WorldMark world="forest" className="fr-mark" /></Ply>
      <div className="fr-over">
        <Talk who="mochi" locale={locale} className="fr-greet"><p className="fr-tagline"><span>{w.hello[part(now.getHours())]}</span> <span>{w.tagline}</span></p><p className="fr-job">{EDITORIAL_COPY[locale].titleMain}</p></Talk>
        <p className="fr-clock"><time dateTime={now.toISOString().slice(0, 16)}><b>{new Intl.DateTimeFormat(tag, { hour: 'numeric', minute: '2-digit', hour12: false }).format(now)}</b><span>{new Intl.DateTimeFormat(tag, { month: locale === 'en' ? 'short' : 'long', day: 'numeric' }).format(now)}<i>{new Intl.DateTimeFormat(tag, { weekday: 'short' }).format(now)}</i></span></time></p>
      </div>
    </Isle>
  );
};
