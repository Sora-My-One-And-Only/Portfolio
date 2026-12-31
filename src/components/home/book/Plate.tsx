import type { FC, ReactNode } from 'react';
import { soundFX } from '../../../lib/sound';
import { plate, type PlateName } from '../../../lib/plates';

/**
 * 図版 1 枚と、その説明。source を渡すと、押したときに、その絵が載っている企画書のページが開く。
 * Tab では止まらない（同じ企画書は「企画書を読む」のボタンから開けるので、何枚もの絵で足止めしない）
 */
export const Plate: FC<{
  name: PlateName;
  /** 絵の下に出す説明。alt を渡さなければ、読み上げにも同じものを使う */
  caption?: ReactNode;
  alt?: string;
  source?: { label: string; hint: string; open: () => void };
  className?: string;
}> = ({ name, caption, alt = '', source, className = '' }) => {
  const image = <img {...plate(name)} alt={alt} loading="lazy" decoding="async" draggable={false} />;
  return (
    <figure className={`bk-plate ${className}`}>
      {source ? (
        <button type="button" tabIndex={-1} className="bk-plate-art" aria-label={source.hint} onMouseEnter={() => soundFX.playBlip(560)} onClick={source.open}>
          {image}
          <span aria-hidden="true" className="bk-plate-source">{source.label}</span>
        </button>
      ) : <span className="bk-plate-art">{image}</span>}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
};
