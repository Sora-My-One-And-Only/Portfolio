import type { FC } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useSoundSettings } from '../../hooks/useSiteSettings';

/** 表版の音の入・切。環境音も、扉やノックの音もまとめて止まる */
export const SoundToggle: FC<{ label: string }> = ({ label }) => {
  const { soundState, toggleBgm } = useSoundSettings();
  const Icon = soundState.bgmEnabled ? Volume2 : VolumeX;
  return (
    <button type="button" onClick={toggleBgm} aria-label={label} title={label} aria-pressed={soundState.bgmEnabled}
      className="w-8 h-8 flex items-center justify-center border border-[var(--c-rule)] hover:border-[var(--c-ink)] cursor-pointer">
      <Icon className="w-3.5 h-3.5" />
    </button>
  );
};
