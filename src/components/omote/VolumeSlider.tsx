import type { FC } from 'react';
import { useSoundSettings } from '../../hooks/useSiteSettings';
import { VolumeInput } from '../common/VolumeInput';

/** 表版の音ぜんたいの音量（lib/audio/master.ts）。onTouch は、動かしたとき */
export const VolumeSlider: FC<{ label: string; className?: string; onTouch?: () => void }> = ({ label, className = '', onTouch }) => {
  const { soundState, setOmoteVolume } = useSoundSettings();
  return (
    <VolumeInput label={label} value={soundState.omoteVolume} className={`h-8 min-w-0 cursor-pointer ${className}`}
      onChange={(volume) => { setOmoteVolume(volume); onTouch?.(); }} />
  );
};
