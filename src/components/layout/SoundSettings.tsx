import type { FC, ReactNode } from 'react';
import { ChevronDown, Music, Repeat1, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { TRACKS, WORLD_TRACKS } from '../../content/music';
import { SETTINGS_COPY } from '../../content/settings-copy';
import { useSoundSettings } from '../../hooks/useSiteSettings';
import { hasSound } from '../../lib/worlds';

const Switch: FC<{ on: boolean; label: string; note: string; icon: ReactNode; onToggle: () => void }> = ({
  on,
  label,
  note,
  icon,
  onToggle,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    onClick={onToggle}
    className="flex items-center gap-3 px-3 py-2.5 text-left border border-[var(--c-rule)] hover:border-[var(--c-ink-3)] transition-colors cursor-pointer"
  >
    <span className={on ? 'text-[var(--c-accent)]' : 'text-[var(--c-ink-3)]'}>{icon}</span>
    <span className="flex-1 min-w-0">
      <span className="block text-sm text-[var(--c-ink)]">{label}</span>
      <span className="block text-[11px] text-[var(--c-ink-3)] truncate">{note}</span>
    </span>
    <span
      aria-hidden
      className={`relative w-9 h-5 shrink-0 border transition-colors ${
        on ? 'bg-[var(--c-accent)] border-[var(--c-accent)]' : 'bg-[var(--c-inset)] border-[var(--c-rule)]'
      }`}
    >
      <span
        className={`absolute top-[2px] w-3.5 h-3.5 transition-all ${
          on ? 'left-[18px] bg-[var(--c-bg)]' : 'left-[2px] bg-[var(--c-ink-3)]'
        }`}
      />
    </span>
  </button>
);

const control = 'flex h-9 w-9 shrink-0 items-center justify-center cursor-pointer hover:bg-[var(--c-inset)] hover:text-[var(--c-accent)] transition-colors';

export const SoundSettings: FC<{ locale: Locale }> = ({ locale }) => {
  const t = SETTINGS_COPY[locale];
  const { soundState, toggleBgm, toggleSfx, stepTrack, selectTrack, setVolume, toggleRepeat } = useSoundSettings();
  const { bgmEnabled, sfxEnabled, track, repeatOne, volume, world } = soundState;
  const silent = world && !hasSound(world) ? t.worldSilent : null;

  return (
    <section aria-label={t.sound}>
      <p className="mb-2.5 text-[10px] font-mono tracking-[0.2em] text-[var(--c-ink-3)]">{t.sound}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <Switch on={bgmEnabled} label={t.bgm} note={silent ?? (world ? WORLD_TRACKS[world][locale] : repeatOne ? t.repeatOne : t.playlist)} icon={<Music size={16} />} onToggle={toggleBgm} />
        <Switch on={sfxEnabled} label={t.sfx} note={silent ?? (world ? t.worldSfxNote : t.sfxNote)} icon={<Volume2 size={16} />} onToggle={toggleSfx} />
      </div>
      <div className="mt-2 border border-[var(--c-rule)] px-2 py-1.5">
        {/* ゲームの世界の曲は、世界ごとに決まっているので、選ばせない */}
        {!world && <div className="flex items-center gap-1 text-[var(--c-ink-2)]">
          <button type="button" className={control} onClick={() => stepTrack(-1)} aria-label={t.previous} title={t.previous}>
            <SkipBack size={15} />
          </button>
          <div className="relative flex-1 min-w-0">
            <select
              aria-label={t.track}
              className="h-9 w-full appearance-none truncate bg-[var(--c-surface)] pl-2 pr-6 cursor-pointer text-sm text-[var(--c-ink)]"
              value={track.id}
              onChange={e => selectTrack(e.target.value)}
            >
              {TRACKS.map(item => <option key={item.id} value={item.id}>{item.title[locale]}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <button type="button" className={control} onClick={() => stepTrack(1)} aria-label={t.next} title={t.next}>
            <SkipForward size={15} />
          </button>
          <button
            type="button" aria-label={t.repeatOne} title={t.repeatOne} aria-pressed={repeatOne}
            className={control + ' aria-pressed:text-[var(--c-accent)] aria-pressed:bg-[var(--c-inset)]'}
            onClick={toggleRepeat}
          >
            <Repeat1 size={16} />
          </button>
        </div>}
        <label className="flex items-center gap-3 px-2 text-[11px] text-[var(--c-ink-2)]">
          {t.volume}
          <input
            type="range" min="0" max="100" value={Math.round(volume * 100)}
            className="h-7 min-w-0 flex-1 cursor-pointer accent-[var(--c-accent)]"
            onChange={e => setVolume(e.target.valueAsNumber / 100)}
          />
          <span aria-hidden className="w-8 text-right font-mono">{Math.round(volume * 100)}%</span>
        </label>
      </div>
    </section>
  );
};
