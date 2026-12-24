import { useEffect, useEffectEvent, useState } from 'react';
import type { Locale } from '../content/interface-copy';
import { finaleFiles } from '../lib/audio/finale-sounds';
import { preload } from '../lib/audio/samples';
import { isCalm } from '../lib/omote';
import { soundFX } from '../lib/sound';

/** 幕切れを見せないときの、名前を呼んでから里版に切り替わるまで（styles/omote.css の omote-open と合わせる） */
const PLAIN_MS = 2600;
const load = () => import('../lib/finale/run');

/**
 * 名前を呼んだあと、里版が開くまで（中身は lib/finale/run.ts）。
 * 動きを減らす設定の人と、描けない（描くのが追いつかない）端末では、明るくなって開くだけにする。そのときは true を返す。
 */
export function useFinale(searching: boolean, solved: boolean, locale: Locale, open: () => void) {
  const [plain, setPlain] = useState(false);
  // 名前を呼ばれてから読み込むと、間が空く。
  useEffect(() => {
    if (!searching || isCalm()) return;
    preload(finaleFiles(locale));
    load().catch(() => {});
  }, [searching, locale]);

  const reveal = useEffectEvent(open);
  const openPlainly = useEffectEvent(() => {
    soundFX.playThemeSwitch(false);
    setPlain(true);
  });
  const sounds = useEffectEvent((signal: AbortSignal) => soundFX.finaleSounds(locale, signal));
  useEffect(() => {
    if (!solved) return;
    let gone = false;
    let timer = 0;
    let stop = () => {};
    const fall = () => {
      if (gone) return;
      openPlainly();
      timer = window.setTimeout(() => reveal(), PLAIN_MS);
    };
    const cover = document.querySelector<HTMLElement>('.omote-cover');
    if (isCalm() || !cover) fall();
    else {
      load().then(({ playFinale }) => gone ? undefined : playFinale({
        cover, sounds: signal => sounds(signal),
        // ここで表版の部品はなくなるが、幕切れは最後まで続ける。
        onBlack: () => { stop = () => {}; gone = true; reveal(); },
        onGiveUp: () => { stop = () => {}; fall(); },
      })).then((finish) => {
        if (!finish) return;
        if (gone) finish();
        else stop = finish;
      }).catch(fall);
    }
    return () => {
      gone = true;
      window.clearTimeout(timer);
      stop();
    };
  }, [solved]);
  return plain;
}
