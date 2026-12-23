import { useEffect, useRef, useState, type FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { OMEN_WORDS } from '../../content/omote/omens';
import { claimOmen } from '../../lib/omens';
import { LOST_NAME, isCalm } from '../../lib/omote';

/** 目に入ってから、書き換わるまで */
const AFTER_MS = 1800;

/** フッターの著作権表示の名前。2 回目に見たときだけ、目の前で訪問者の名前に変わり、見ている所から外れると元に戻る */
export const FooterOwner: FC<{ locale: Locale; name: string }> = ({ locale, name }) => {
  const place = useRef<HTMLSpanElement>(null);
  const [taken, setTaken] = useState(false);
  useEffect(() => {
    if (isCalm()) return;
    let times = 0;
    let timer = 0;
    const observer = new IntersectionObserver(([entry]) => {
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
    <span ref={place}>
      {taken ? <span key="you" className="omote-owner">{name || OMEN_WORDS[locale].you}</span> : LOST_NAME}
    </span>
  );
};
