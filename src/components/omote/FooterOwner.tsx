import { useEffect, useRef, useState, type FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { OMEN_WORDS } from '../../content/omote/omens';
import { claimOmen } from '../../lib/omens';
import { LOST_NAME, isCalm } from '../../lib/omote';
import { soundFX } from '../../lib/sound';
import { watchView } from '../../lib/in-view';

/** 目に入ってから、書き換わるまで */
const AFTER_MS = 1800;
/** 消した升が、また点くまで。続けて押さなかった人のところでは、何も起きなかったことになる */
const RELIGHT_MS = 3000;

/**
 * フッターの著作権表示の名前。2 回目に見たときだけ、目の前で訪問者の名前に変わり、見ている所から外れると元に戻る。
 * 伏せ字は、隠れたスイッチになっている：押すたびに 1 升ずつ明かりが消え、全部消えると onAllOff を呼ぶ。
 * 隠してあるので、押せる印（指の形のマウスや、触れたときの色）は出さない。
 */
export const FooterOwner: FC<{ locale: Locale; name: string; onAllOff?: () => void }> = ({ locale, name, onAllOff }) => {
  const place = useRef<HTMLSpanElement>(null);
  const [taken, setTaken] = useState(false);
  /** 消えている升の数 */
  const [off, setOff] = useState(0);
  useEffect(() => {
    if (!off) return;
    const timer = window.setTimeout(() => setOff(0), RELIGHT_MS);
    return () => window.clearTimeout(timer);
  }, [off]);
  function press() {
    if (!onAllOff || off >= LOST_NAME.length) return;
    soundFX.playSwitch();
    setOff(off + 1);
    if (off + 1 === LOST_NAME.length) onAllOff();
  }
  useEffect(() => {
    if (isCalm()) return;
    let times = 0;
    let timer = 0;
    const observer = watchView(entry => {
      window.clearTimeout(timer);
      if (!entry.isIntersecting) {
        setTaken(false);
        return;
      }
      times += 1;
      if (times > 1) timer = window.setTimeout(() => { if (claimOmen('owner')) setTaken(true); }, AFTER_MS);
    });
    observer.observe(place.current!);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);
  return (
    <span ref={place} onClick={press} className="select-none py-4 -my-4 pr-6 -mr-6">
      {taken && !off ? <span key="you" className="omote-owner">{name || OMEN_WORDS[locale].you}</span>
        : [...LOST_NAME].map((block, i) => <span key={i} data-off={i < off || undefined} className="transition-opacity duration-150 data-off:opacity-15">{block}</span>)}
    </span>
  );
};
