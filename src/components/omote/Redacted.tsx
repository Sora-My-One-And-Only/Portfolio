import { useEffect, useRef, useState, type FC } from 'react';
import { Spoken } from './Spoken';

/**
 * 本文の中の黒塗り（█）。うさぎが自分の名前を言おうとしたときと同じように、別の字に化けてから塗りつぶされる。
 * 画面の外で終わってしまわないよう、はじめて見えたときに 1 回だけ起こし、あとは塗られたままにする。
 */
export const Redacted: FC<{ text: string }> = ({ text }) => {
  const line = useRef<HTMLSpanElement>(null);
  const [waiting, setWaiting] = useState(true);

  useEffect(() => {
    if (!line.current) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      setWaiting(false);
      observer.disconnect();
    }, { rootMargin: '0px 0px -18% 0px' });
    observer.observe(line.current);
    return () => observer.disconnect();
  }, []);

  if (!text.includes('█')) return text;
  return (
    <span ref={line} className="omote-redacted" data-waiting={waiting || undefined}>
      <span className="sr-only">{text.replace(/█+/g, '—')}</span>
      <Spoken text={text} />
    </span>
  );
};
