import type { FC } from 'react';
import { cue } from '../../../lib/nier/unit';

/** 場面の中のものを押せるようにする、見えないボタン。場所は、場面のほうが、物の見えている所へ合わせる。景色が描けない間は出さない */
export const NierSpot: FC<{ id: string; tall: number; label: string; onPress: () => void }> = ({ id, tall, label, onPress }) => (
  <button type="button" className="ni-spot" data-stand={id} data-tall={tall} data-quiet aria-label={label} onPointerEnter={() => cue('look', id)} onFocus={() => cue('look', id)} onClick={onPress} />
);
