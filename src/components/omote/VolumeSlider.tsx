import type { FC } from 'react';
import { useSoundSettings } from '../../hooks/useSiteSettings';

/** 表版の音ぜんたいの音量（lib/audio/master.ts）。onTouch は、動かしたとき */
export const VolumeSlider: FC<{ label: string; className?: string; onTouch?: () => void }> = ({ label, className = '', onTouch }) => {
  const { soundState, setOmoteVolume } = useSoundSettings();
  return (
    <input type="range" min="0" max="100" aria-label={label} value={Math.round(soundState.omoteVolume * 100)}
      className={`h-8 min-w-0 cursor-pointer ${className}`}
      onChange={(event) => { setOmoteVolume(event.target.valueAsNumber / 100); onTouch?.(); }} />
  );
};
