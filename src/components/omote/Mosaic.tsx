import type { CSSProperties, FC } from 'react';
import { splitByInk } from '../../lib/stains';

/** 黒塗り（█）の混じった文。塗られた所だけを包んで、ときどき変化を起こせるようにする（lib/haunts.ts） */
export const InkedText: FC<{ children: string }> = ({ children }) => children.split(/(█+)/).map((part, i) => (
  part.startsWith('█') ? <span key={i} className="omote-ink"><span className="inline-block">{part}</span></span> : part
));

/** ふつうに読めていた文が、触れたせいで塗られていく。元の文字の上に墨を広げるので、並びは動かない。masked は塗ったあとの文 */
export const SpilledText: FC<{ text: string; masked: string }> = ({ text, masked }) => splitByInk(text, masked).map((piece, i) => (
  piece.inked ? (
    <span key={i} className="omote-ink"><span className="omote-spill" style={{ '--nth': i } as CSSProperties}>{piece.text}</span></span>
  ) : piece.text
));

/** 文字の代わりに置くモザイク。濃さは固定の並びで、表示のたびに変わらないようにする */
export const TextMosaic: FC<{ cols: number; seed: number }> = ({ cols, seed }) => (
  <span aria-hidden="true" data-mosaic className="inline-grid align-middle" style={{ gridTemplateColumns: `repeat(${cols}, 7px)` }}>
    {Array.from({ length: cols * 2 }, (_, i) => (
      <span key={i} className="h-[7px] bg-[var(--c-ink)]" style={{ opacity: 0.12 + ((i * 37 + seed * 53 + ((i * i) % 11) * 7) % 10) * 0.055 }} />
    ))}
  </span>
);
