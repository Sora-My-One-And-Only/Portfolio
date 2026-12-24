import { useEffect, useEffectEvent, type RefObject } from 'react';
import type { Locale } from '../content/interface-copy';
import { OMEN_WORDS, type Denial } from '../content/omote/omens';
import { dreadNow } from '../lib/dread';
import { claimOmen } from '../lib/omens';
import { CHAPTERS, atCover, isCalm } from '../lib/omote';

/** これより長く別のタブにいた人に、戻ってきたとき、ヘッダーのリンクが話しかける */
const AWAY_MS = 5000;
/** 戻ってきて、画面に目が慣れてから。1 つずつ遅らせて、左から順に読ませる */
const NAV_MS = { wait: 700, each: 260, stay: 3400 };
/** これだけ何も触らないと、画面がひとりでに下りていく。CREEP_PX だけ動いたら止まる */
const STILL_MS = 17_000;
const CREEP_PX = 110;
const CREEP_MS = 90;
/** これより短いコピーには、手を加えない */
const LONG_COPY = 12;
/** 手を加えてよいのは、うさぎの台詞と、入れ替わった「もうひとつの文章」だけ。作品や自己紹介のふつうの文章は、仕事で使うために写したものかもしれない */
const HAUNTED = '.omote-talk, .omote-voice, [data-side="other"] :is(.omote-say > [aria-hidden], .omote-only-other)';

/**
 * 訪問者がきっかけを作ると、1 回だけ起きる異変（種類は lib/omens.ts）。
 * eager は、名前を探しているか、明かりが割れたあと。作品を見に来ただけの人には、文章や操作に触れるものを起こさない。
 */
export function useOmens(rootRef: RefObject<HTMLElement | null>, { active, copying, eager, locale, deny }: {
  active: boolean; /** コピーに手を加えてよい間。2 階層目を開いている間も含む */ copying: boolean; eager: boolean; locale: Locale; deny: (denial: Denial) => void;
}) {
  const words = OMEN_WORDS[locale];
  const denied = useEffectEvent(deny);

  // ---- 別のタブから戻ってきた ----
  useEffect(() => {
    if (!active || isCalm()) return;
    const timers: number[] = [];
    let leftAt = 0;
    const onVisibility = () => {
      if (document.hidden) {
        leftAt = Date.now();
        return;
      }
      if (!leftAt || Date.now() - leftAt < AWAY_MS || atCover()) return;
      const labels = [...rootRef.current?.querySelectorAll<HTMLElement>('.omote-glitch-nav') ?? []];
      // 狭い画面では、リンクが並んでいない。
      if (labels.length !== CHAPTERS.length || !labels[0].offsetParent || !claimOmen('nav')) return;
      labels.forEach((label, i) => {
        timers.push(window.setTimeout(() => { label.dataset.said = words.nav[CHAPTERS[i]]; }, NAV_MS.wait + i * NAV_MS.each));
        timers.push(window.setTimeout(() => { delete label.dataset.said; }, NAV_MS.wait + NAV_MS.stay));
      });
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      timers.forEach(timer => window.clearTimeout(timer));
      document.querySelectorAll<HTMLElement>('.omote-glitch-nav[data-said]').forEach((label) => { delete label.dataset.said; });
    };
  }, [rootRef, active, words]);

  // ---- 手を止めていると、画面が下りていく ----
  useEffect(() => {
    if (!active || isCalm()) return;
    let timer = 0;
    let left = 0;
    const creep = () => {
      if (left <= 0) {
        denied('creep');
        return;
      }
      left -= 1;
      window.scrollBy(0, 1);
      timer = window.setTimeout(creep, CREEP_MS);
    };
    const wait = () => {
      window.clearTimeout(timer);
      left = 0;
      timer = window.setTimeout(() => {
        // 連絡先のボタンを押そうとしている人の画面は、動かさない（hooks/useOtherHand.ts）。
        const contact = document.getElementById('contact');
        const near = contact && contact.getBoundingClientRect().top < window.innerHeight * 1.5;
        if (document.hidden || atCover() || near || !(eager || dreadNow() > 0) || !claimOmen('creep')) return;
        left = CREEP_PX;
        creep();
      }, STILL_MS);
    };
    wait();
    // ひとりでに動いた分を、訪問者の操作と間違えないよう、scroll は見ない。
    const touches = ['pointermove', 'pointerdown', 'wheel', 'touchmove', 'keydown'] as const;
    touches.forEach(name => window.addEventListener(name, wait, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      touches.forEach(name => window.removeEventListener(name, wait));
    };
  }, [active, eager]);

  // ---- コピーした文に、一行足す ----
  useEffect(() => {
    if (!copying || !eager) return;
    const onCopy = (event: ClipboardEvent) => {
      const picked = window.getSelection();
      const text = picked?.toString() ?? '';
      const haunted = [picked?.anchorNode, picked?.focusNode].every(node => (node instanceof Element ? node : node?.parentElement)?.closest(HAUNTED));
      // 連絡先やアドレスには、ぜったいに手を加えない。
      if (!event.clipboardData || text.trim().length < LONG_COPY || /@|:\/\//.test(text) || !haunted) return;
      if (!claimOmen('clipboard', true)) return;
      event.clipboardData.setData('text/plain', `${text}\n\n${words.clipboard}`);
      event.preventDefault();
    };
    document.addEventListener('copy', onCopy);
    return () => document.removeEventListener('copy', onCopy);
  }, [copying, eager, words]);
}
