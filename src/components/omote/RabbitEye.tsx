import type { FC } from 'react';

/**
 * うさぎの左目に隠れた S。本文を見て戻ってきた人の前で、うさぎが故障してずれるたびに × の縫い目と入れ替わる（動きは hooks/useRabbitGlitch.ts）。
 * StudioMark の目の輪は残し、その内側だけを頭と同じ色で塗って × を隠し、代わりに S を縫い付けたように見せる。
 */
export const RabbitEye: FC = () => (
  <svg viewBox="0 0 14 14" className="omote-eye" aria-hidden="true">
    <circle cx="7" cy="7" r="4.5" />
    <path d="M9.1 5 C8.4 3.6 5.3 3.6 5.1 5.3 C4.8 7.1 9.2 6.7 9 8.8 C8.9 10.5 5.6 10.5 4.8 8.9" />
  </svg>
);
