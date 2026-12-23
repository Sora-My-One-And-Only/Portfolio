import type { FC } from 'react';

/** 黒塗り（█）の混じった文。塗られた所だけを包んで、ときどき変化を起こせるようにする（lib/haunts.ts） */
export const InkedText: FC<{ children: string }> = ({ children }) => children.split(/(█+)/).map((part, i) => (
  part.startsWith('█') ? <span key={i} className="omote-ink"><span className="inline-block">{part}</span></span> : part
));

/** 文字の代わりに置くモザイク。濃さは固定の並びで、表示のたびに変わらないようにする */
export const TextMosaic: FC<{ cols: number; seed: number }> = ({ cols, seed }) => (
  <span aria-hidden="true" data-mosaic className="inline-grid align-middle" style={{ gridTemplateColumns: `repeat(${cols}, 7px)` }}>
    {Array.from({ length: cols * 2 }, (_, i) => (
      <span key={i} className="h-[7px] bg-[var(--c-ink)]" style={{ opacity: 0.12 + ((i * 37 + seed * 53 + ((i * i) % 11) * 7) % 10) * 0.055 }} />
    ))}
  </span>
);
