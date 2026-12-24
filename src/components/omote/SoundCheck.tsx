import type { FC } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { useSoundCheck } from '../../hooks/useSoundCheck';
import { VolumeSlider } from './VolumeSlider';

/** はじめの注意書きに置く、試し聴きと音量。つまみを動かしても鳴り始め、聞きながら決められる */
export const SoundCheck: FC<{ listen: string; stop: string; volume: string }> = ({ listen, stop, volume }) => {
  const { playing, start, stop: end } = useSoundCheck();
  const Icon = playing ? Square : Volume2;
  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
      <button type="button" onClick={playing ? end : start} className="omote-warning-listen h-10 min-w-28 px-4 inline-flex items-center justify-center gap-2 text-sm cursor-pointer">
        <Icon className="w-4 h-4" aria-hidden="true" />{playing ? stop : listen}
      </button>
      <VolumeSlider label={volume} className="omote-warning-volume w-44" onTouch={start} />
    </div>
  );
};
