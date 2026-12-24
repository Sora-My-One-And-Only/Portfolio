import { useEffect, useEffectEvent, useRef } from 'react';
import type { Locale } from '../content/interface-copy';
import { META_TALK } from '../content/omote/meta';
import { RABBIT } from '../content/omote/rabbit';
import { VISITOR_TALK } from '../content/omote/visitor';
import { AWAY_MS } from '../lib/away-knocks';
import { isTouchOnly } from '../lib/omote';
import { readVisitor } from '../lib/omote-visitor';
import { soundFX } from '../lib/sound';
import { setTabIcon } from '../lib/tab-icon';

/** 離れてから、タブの題名が次の言葉に変わるまで（ミリ秒） */
const TITLE_AT = [8_000, 25_000, 60_000];
/** これより長く離れていたら、何分いなかったかを言う */
const LONG_MS = 60_000;
/** ちょっと見てきただけの人には、何も言わない。離れるたびに話すと、うるさくなる */
const SHORT_MS = 8_000;
const MOST_GREETINGS = 2;
/** この回数より多く離れる人には、そのことを言う */
const OFTEN = 3;

/** 別のタブへ行った人を、タブの題名で呼び続け、戻ってきたら話しかける。speak は、ほかの話の途中なら何もせず false を返す */
export function useTabWatch(locale: Locale, speak: (lines: (locale: Locale) => string[]) => boolean) {
  const times = useRef(0);
  const told = useRef(new Set<string>());
  const greet = useEffectEvent((gone: number) => {
    if (gone < SHORT_MS || told.current.size >= MOST_GREETINGS) return;
    const once = (kind: string, lines: (locale: Locale) => string[]) => {
      if (!told.current.has(kind) && speak(lines)) told.current.add(kind);
    };
    const minutes = Math.floor(gone / 60_000);
    const { bgmEnabled, omoteVolume } = soundFX.getSnapshot();
    // 離れている間に、扉を叩く音がしていた人。音を切っていた人には、聞こえていない（hooks/useAwayKnocks.ts）。
    if (gone >= AWAY_MS + 3000 && !isTouchOnly() && !told.current.has('knocked')) once('knocked', language => META_TALK[language][bgmEnabled && omoteVolume > 0 ? 'knocked' : 'knockedUnheard']);
    else if (gone >= LONG_MS) once('away', language => META_TALK[language].away(minutes));
    else if (times.current >= OFTEN) once('often', language => META_TALK[language].awayAgain(times.current));
    else once('back', language => [RABBIT[language].welcomeBack]);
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
      // 替えたままのときだけ戻す。里版へ移ったときに戻すと、新しい題名を消してしまう。
      if (leftAt) document.title = title;
      showIcon(false);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [locale]);
}
