import type { FC } from 'react';
import { CROSS, GRIN, HEAD, MASK, TEETH, VIEW } from '../../../lib/persona/face';

/** 紙の面をかぶったうさぎ。bare にすると、面が外れて、黒い顔が出る（外れる動きは CSS） */
export const PersonaRabbit: FC<{ className?: string; bare?: boolean }> = ({ className = '', bare = false }) => (
  <svg className={`ps-rabbit ${className}`} viewBox={VIEW} aria-hidden="true" data-bare={bare || undefined}>
    <path className="ps-rabbit-rim" d={HEAD} />
    <path className="ps-rabbit-head" d={HEAD} />
    <path className="ps-rabbit-eye" d={CROSS} transform="translate(-62 -26)" /><path className="ps-rabbit-eye" d={CROSS} transform="translate(72 -28)" />
    <path className="ps-rabbit-grin" d={GRIN} /><path className="ps-rabbit-teeth" d={TEETH} />
    <path className="ps-rabbit-mask" d={MASK} fillRule="evenodd" />
  </svg>
);
