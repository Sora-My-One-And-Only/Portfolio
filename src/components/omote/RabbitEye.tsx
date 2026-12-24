import type { FC } from 'react';
import { EYE_LETTER } from '../../lib/mark-shape';

/**
 * うさぎの左目に隠れた S。本文を見て戻ってきた人の前で、うさぎが故障してずれるたびに × の縫い目と入れ替わる（動きは hooks/useRabbitGlitch.ts）。
 * StudioMark の目の輪は残し、その内側だけを頭と同じ色で塗って × を隠し、代わりに S を縫い付けたように見せる。
 */
export const RabbitEye: FC = () => (
  <svg viewBox="-7 -7 14 14" className="omote-eye" aria-hidden="true">
    <circle r="4.5" />
    <path d={EYE_LETTER} />
  </svg>
);
