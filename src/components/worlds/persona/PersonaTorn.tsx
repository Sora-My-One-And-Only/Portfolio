import { useLayoutEffect, useRef, type FC } from 'react';
import { ripOpen, settled } from '../../../lib/persona/tear';

/** 裂けたページの向こうに見える絵。絵は切らずに四角いまま見せ、まわりにだけ、ちぎった白い紙を残す。from は、裂け始める所（絵に対する割合）。なければ、はじめから開いている */
export const PersonaTorn: FC<{ src: string; focus?: string; alt: string; seed: number; from: [number, number] | null }> = ({ src, focus, alt, seed, from }) => {
  const picture = useRef<HTMLDivElement>(null), rim = useRef<HTMLElement>(null), start = useRef(from);
  useLayoutEffect(() => {
    const fit = () => { rim.current!.style.clipPath = settled(picture.current!, seed); };
    fit();
    if (start.current) ripOpen(picture.current!, rim.current!, start.current[0] * picture.current!.offsetWidth, start.current[1] * picture.current!.offsetHeight, seed);
    const watch = new ResizeObserver(fit);
    watch.observe(picture.current!);
    return () => watch.disconnect();
  }, [seed]);
  return (
    <div className="ps-torn">
      <i ref={rim} aria-hidden="true" />
      <div ref={picture}><img src={src} alt={alt} style={{ objectPosition: focus }} draggable={false} /></div>
    </div>
  );
};
