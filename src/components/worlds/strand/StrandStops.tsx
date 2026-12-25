import { useEffect, useRef, useState, type FC, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useReadingPlace } from '../../../hooks/useReadingPlace';

/** 記事の見出しを、中継地点として並べる所。StrandRoute が用意する */
export const WAY_ID = 'st-way';

/**
 * 記事の目次。目次だけの線をもう 1 本引くと、左の道のりと並んで、どちらが何の線か分からなくなるので、
 * 左の道のりそのものを、この記事の道にする：見出しが中継地点になり、読んだ所まで橙色になる。
 * 見出しの言葉は、本文を読んでいる間だけ横に出す（題名や次の記事の絵に重なるため）。ほかの間は、指すと出る
 */
export const StrandStops: FC<{ body: RefObject<HTMLElement | null>; article: string; stops: string[]; label: string }> = ({ body, article, stops, label }) => {
  const way = useRef<HTMLElement>(null);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    way.current = document.getElementById(WAY_ID);
    way.current?.style.setProperty('--count', String(stops.length));
    setSlot(way.current);
  }, [stops.length]);
  const { place, reading, jump } = useReadingPlace(way, body, article);

  return slot && createPortal(
    <ol className="st-stops" aria-label={label} data-reading={reading || undefined}>
      {stops.map((stop, i) => (
        <li key={i} data-state={i === place ? 'here' : i < place ? 'passed' : 'ahead'}>
          <button type="button" onClick={() => jump(i)} aria-current={i === place ? 'true' : undefined}><i aria-hidden="true" /><span>{stop}</span></button>
        </li>
      ))}
    </ol>,
    slot,
  );
};
