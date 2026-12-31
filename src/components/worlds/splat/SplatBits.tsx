import { useLayoutEffect, useRef, useSyncExternalStore, type CSSProperties, type FC, type ReactNode } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { SPLAT_WORDS } from '../../../content/world-words/splat';
import { said, touch, watchLine, type Egg, type Line } from '../../../lib/splat/link';
import { Spot } from '../Spot';

/** 題名：場面があれば、同じ所の墨の上に、白い字がふくらむ（lib/scene/splat-words が、場所と大きさを読む） */
export const Title: FC<{ children: string }> = ({ children }) => <h2 className="sp-title" data-cast>{children}</h2>;
/** 墨の上に載る文章。ink は、墨の濃さ（a 明るい・b 濃い）と、塗る道具（lib/scene/splat-tools） */
export const Ink: FC<{ ink: string; className: string; children?: ReactNode }> = ({ ink, className, children }) => <div className={`sp-ink ${className}`} data-ink={ink}>{children}</div>;
/** 墨の道の目印（at は、章の中の割合）。rest の所では、兔が止まって、顔を出す */
export const Road: FC<{ name: string; rest?: boolean }> = ({ name, rest }) => <i className={`sp-road sp-road-${name}`} data-road={rest ? 'rest' : ''} aria-hidden="true" />;
/** 彩蛋の居場所。貼り紙や、兔の出てくる水たまり */
export const Seat: FC<{ name: string; pool?: boolean; style?: CSSProperties }> = ({ name, pool, style }) => <i className={`sp-seat sp-seat-${name}`} data-seat={name} data-ink={pool ? 'a puddle' : undefined} style={style} aria-hidden="true" />;
export const SplatSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="sp-spot" touch={touch} />;
/** 兔のひとこと：白いシールに、黒い字。場所は壁の上なので、ページと一緒に流れる */
export const SplatVoice: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useSyncExternalStore(watchLine, said) as Line | null, box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const one = box.current; if (!line || !one) return;
    // 頭の上に場所がない（ヘッダーに隠れる）ときは、左どなりに出す
    const { width, height } = one.getBoundingClientRect(), wide = document.documentElement.clientWidth, top = scrollY + (document.querySelector('.sp-header')?.getBoundingClientRect().bottom ?? 0) + height + 14, high = line.y < top, x = high ? line.x - width / 2 - 78 : line.x;
    one.style.left = `${Math.max(width / 2 + 14, Math.min(wide - width / 2 - 14, x))}px`; one.style.top = `${high ? top : line.y}px`;
  }, [line, locale]);
  return <p role="status" ref={box} className="sp-voice">{line && <span key={line.word}>{SPLAT_WORDS[locale][line.word] as string}</span>}</p>;
};
