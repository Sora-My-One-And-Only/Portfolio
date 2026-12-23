import { useEffect, useEffectEvent, useRef } from 'react';
import type { Locale } from '../content/interface-copy';
import { META_TALK } from '../content/omote/meta';
import { RABBIT } from '../content/omote/rabbit';
import { VISITOR_TALK } from '../content/omote/visitor';
import { isTouchOnly } from '../lib/omote';
import { readVisitor } from '../lib/omote-visitor';
import { setTabIcon } from '../lib/tab-icon';

/** 離れてから、タブの題名が次の言葉に変わるまで（ミリ秒） */
const TITLE_AT = [8_000, 25_000, 60_000];
/** これより長く離れていたら、何分いなかったかを言う */
const LONG_MS = 60_000;
/** この回数より多く離れる人には、そのことを言う */
const OFTEN = 3;

/** 別のタブへ行った人を、タブの題名で呼び続け、戻ってきたら話しかける。speak は、ほかの話の途中なら何もしない */
export function useTabWatch(locale: Locale, speak: (lines: (locale: Locale) => string[]) => void) {
  const times = useRef(0);
  const greet = useEffectEvent((gone: number) => {
    const minutes = Math.floor(gone / 60_000);
    if (gone >= LONG_MS) speak(language => META_TALK[language].away(minutes));
    else if (times.current >= OFTEN) speak(language => META_TALK[language].awayAgain(times.current));
    else speak(language => [RABBIT[language].welcomeBack]);
  });

  useEffect(() => {
    const title = document.title;
    /** near のあいだ、タブのうさぎが、のぞき込むように近づく */
    const showIcon = (near: boolean) => setTabIcon(near ? 'near' : 'usual');
    let timers: number[] = [];
    let leftAt = 0;
    const clear = () => {
      timers.forEach(timer => window.clearTimeout(timer));
      timers = [];
    };
    const onVisibility = () => {
      clear();
      if (!document.hidden) {
        document.title = title;
        showIcon(false);
        if (leftAt) greet(Date.now() - leftAt);
        leftAt = 0;
        return;
      }
      leftAt = Date.now();
      times.current += 1;
      // スマホにはタブの題名が見えない。共有の画面を開いた間に替えると、送ったリンクの題名が、うさぎの台詞になってしまう。
      if (isTouchOnly()) return;
      const { name } = readVisitor();
      document.title = name ? VISITOR_TALK[locale].leavingTitle(name) : RABBIT[locale].leavingTitle;
      timers = META_TALK[locale].titles.map((next, i) => window.setTimeout(() => {
        document.title = next;
        showIcon(true);
      }, TITLE_AT[i]));
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clear();
      document.title = title;
      showIcon(false);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [locale]);
}
