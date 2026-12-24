import { useEffect, useRef, useState, type FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { CHAPTER_LEADS } from '../../content/omote/leads';
import { useSurfaceWords } from '../../hooks/useSurfaceWords';
import type { ChapterId } from '../../lib/omote';
import { Redacted } from './Redacted';

/** これだけのあいだ画面に出ていたら、読んだとみなす */
const READ_MS = 1500;

/**
 * 章の前置き。明かりがある間は里版と同じ文を出す。割れて暗くなったあとは、読んだ人が離れて戻ってくると、最後の一文が書き換わっている。
 * 変わる瞬間は見せない（画面の外に出てから入れ替える）。気づいた人にだけ、ページのほうが見ていたと分かるようにする。
 */
export const ShiftingLead: FC<{ chapter: ChapterId; locale: Locale }> = ({ chapter, locale }) => {
  const { intro, last } = CHAPTER_LEADS[chapter];
  const plain = useSurfaceWords(locale).leads?.[chapter];
  const text = useRef<HTMLSpanElement>(null);
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    if (plain || !text.current) return;
    let seenAt = 0;
    const observer = new IntersectionObserver((entries) => {
      // 処理が重いと出入りがまとめて届くので、1 件ずつ、起きた時刻で数える。
      for (const { isIntersecting, time } of entries) {
        if (!isIntersecting && seenAt && time - seenAt > READ_MS) setTurn(now => Math.min(now + 1, last.length - 1));
        seenAt = isIntersecting ? time : 0;
      }
      // 行数が変わって読んでいる所がずれないよう、少し離れてから入れ替える。
    }, { rootMargin: '120px 0px' });
    observer.observe(text.current);
    return () => observer.disconnect();
  }, [last, plain]);

  return <span ref={text}>{plain ?? <>{intro[locale]}<Redacted key={turn} text={last[turn][locale]} /></>}</span>;
};
