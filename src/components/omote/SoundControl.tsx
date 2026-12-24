import { useEffect, useRef, useState, type FC } from 'react';
import { Volume1, Volume2, VolumeX } from 'lucide-react';
import { useSoundSettings } from '../../hooks/useSiteSettings';
import type { OmoteCopy } from '../../content/omote/copy';
import { VolumeSlider } from './VolumeSlider';

/** 表版の音の入・切と音量。押すと、下に小さな枠が開く。切ると、環境音も、扉やノックの音もまとめて止まる */
export const SoundControl: FC<{ t: OmoteCopy }> = ({ t }) => {
  const { soundState, toggleBgm } = useSoundSettings();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const on = soundState.bgmEnabled;
  const Icon = !on ? VolumeX : soundState.omoteVolume < 0.35 ? Volume1 : Volume2;

  useEffect(() => {
    if (!open) return;
    const outside = ({ target }: Event) => { if (!root.current?.contains(target as Node)) setOpen(false); };
    const escape = ({ key }: KeyboardEvent) => { if (key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div ref={root} className="relative text-[var(--c-ink)]">
      <button type="button" onClick={() => setOpen(!open)} aria-label={t.sound} title={t.sound} aria-expanded={open}
        className="w-8 h-8 flex items-center justify-center border border-[var(--c-rule)] hover:border-[var(--c-ink)] cursor-pointer">
        <Icon className="w-3.5 h-3.5" />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 z-10 w-60 p-3 flex items-center gap-3 border border-[var(--c-rule)] bg-[var(--c-bg)]">
          <VolumeSlider label={t.volume} className="flex-1 accent-[var(--c-accent)]" onTouch={() => { if (!on) toggleBgm(); }} />
          <button type="button" onClick={toggleBgm} className="h-8 min-w-14 px-2 text-xs border border-[var(--c-rule)] hover:border-[var(--c-ink)] cursor-pointer">{on ? t.mute : t.unmute}</button>
        </div>
      )}
    </div>
  );
};
