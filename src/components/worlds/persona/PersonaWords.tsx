import { useEffect, useEffectEvent, useLayoutEffect, useRef, type CSSProperties, type FC, type ReactNode } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { bridge, leap, shard, type Box, type Spot } from '../../../lib/persona/burst';
import { soundFX } from '../../../lib/sound';
import { CutText } from './CutText';

export interface Word { id: string; label: string; open: () => void; here?: boolean; /** はじめの字と終わりの字の大きさの割合 */ taper?: [number, number] }

/** 要素の場所。傾きは CSS の --tilt（度）から読む（回したあとの四角は、ひと回り大きくなって使えないため） */
function boxOf(el: HTMLElement, base: HTMLElement): Box {
  let [x, y, at] = [0, 0, el as HTMLElement | null];
  while (at && at !== base) { x += at.offsetLeft; y += at.offsetTop; at = at.offsetParent as HTMLElement | null; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight, tilt: parseFloat(getComputedStyle(el).getPropertyValue('--tilt') || '0') * Math.PI / 180 };
}

/**
 * 斜めに積んだ、大きな言葉のメニュー。赤い紙のかけらが、選んだ言葉へ跳び移り、かかった所の白と黒が入れ替わる。
 * 同じ言葉を 2 枚重ね、上の赤い 1 枚を、かけらの形に切り抜いて見せている。
 * at は選んでいる番号。onShake は、すばやく行き来したとき（選択枠が目を回す）
 */
export const PersonaWords: FC<{ words: Word[]; at: number; onAt: (i: number) => void; locale: Locale; className?: string; first?: boolean; onShake?: () => void; note?: (i: number) => ReactNode;
  /** かけらの形を、言葉の箱からではなく、自分で決めるとき（size は、外側の大きさ） */
  shape?: (i: number, size: [number, number], seed: number, fat?: number, thin?: number) => Spot[]; }> = ({ words, at, onAt, locale, className = '', first = false, onShake, note, shape }) => {
  const base = useRef<HTMLDivElement>(null), red = useRef<HTMLDivElement>(null), white = useRef<HTMLElement>(null);
  const was = useRef<Box | null>(null), seed = useRef(1), hops = useRef<number[]>([]);
  const place = useEffectEvent((jump: boolean) => {
    const el = base.current?.querySelectorAll<HTMLElement>('.ps-word')[at];
    if (!el || !el.offsetWidth) return;
    const to = boxOf(el, base.current!), size: [number, number] = [base.current!.offsetWidth, base.current!.offsetHeight];
    leap([{ el: red.current!, wide: 0 }, { el: white.current!, wide: 8 }], jump && was.current && !shape ? bridge(was.current, to) : null, (n, fat, thin) => (shape ? shape(at, size, n, fat, thin) : shard(to, n, fat, thin)), seed.current += 3);
    was.current = to;
  });
  useLayoutEffect(() => { place(true); }, [at]);
  useEffect(() => {
    // 字が切り上がったり、窓の大きさが変わったりしたら、置き直す
    const watch = new ResizeObserver(() => place(false));
    watch.observe(base.current!);
    for (const one of base.current!.querySelectorAll('.ps-word')) watch.observe(one);
    return () => watch.disconnect();
  }, [words.length, locale]);
  const pick = (i: number) => {
    if (i === at) return;
    onAt(i);
    soundFX.playTurn();
    const now = performance.now();
    hops.current = [...hops.current.filter(time => now - time < 2600), now];
    if (hops.current.length >= 11) { hops.current = []; onShake?.(); }
  };
  const list = (ghost: boolean) => words.map(({ id, label, open, here, taper }, i) => {
    const props = { className: 'ps-word', 'data-id': id, 'data-on': i === at || undefined, style: { '--k': i } as CSSProperties, children: <CutText text={label} locale={locale} seed={i * 11 + (i === at ? 1 : 0)} taper={taper} /> };
    return ghost ? <span key={id} {...props} /> : (
      <button key={id} type="button" {...props} aria-current={here || undefined} data-first={first && i === at ? '' : undefined}
        onPointerEnter={event => { if (event.pointerType === 'mouse') pick(i); }} onFocus={() => pick(i)} onClick={open} />
    );
  });
  return (
    <div className={`ps-words ${className}`} ref={base}>
      {list(false)}
      <i className="ps-words-rim" ref={white} aria-hidden="true" />
      <div className="ps-words-red" ref={red} aria-hidden="true">{list(true)}</div>
      {note?.(at)}
    </div>
  );
};
