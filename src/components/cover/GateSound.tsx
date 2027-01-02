import { useCallback, useEffect, useRef, useState, type CSSProperties, type FC } from 'react';
import { Music, Volume2, VolumeOff } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { SETTINGS_COPY } from '../../content/settings-copy';
import { useDismiss } from '../../hooks/useDismiss';
import { useSoundSettings } from '../../hooks/useSiteSettings';
import { DEFAULT_SFX_VOLUME } from '../../lib/audio/sfx-outlet';
import { DEFAULT_BGM_VOLUME, soundFX } from '../../lib/sound';
import { VolumeInput } from '../common/VolumeInput';
import '../../styles/cover-sound.css';

/** 1 本分：押すと消える・また鳴る印と、つまみ。消してある間は、つまみも 0 の所に見せ、動かせば、また鳴る */
const Channel: FC<{
  kind: 'music' | 'sfx';
  name: string;
  label: string;
  on: boolean;
  volume: number;
  /** はじめの位置。0 まで下げて消した人が、印を押して戻したときに使う */
  usual: number;
  onSwitch: (on: boolean) => void;
  onVolume: (volume: number) => void;
  onDone?: () => void;
}> = ({ kind, name, label, on, volume, usual, onSwitch, onVolume, onDone }) => {
  const level = on ? volume : 0;
  const Icon = kind === 'music' ? Music : level ? Volume2 : VolumeOff;
  const flip = () => {
    if (!level && !volume) onVolume(usual);
    onSwitch(!level);
  };
  return (
    <div className="cover-sound-row" data-kind={kind} data-off={!level || undefined} style={{ '--level': level } as CSSProperties}>
      <button type="button" role="switch" aria-checked={level > 0} aria-label={name} title={name} onClick={flip}><Icon aria-hidden="true" /></button>
      <span aria-hidden="true">{name}</span>
      <VolumeInput label={label} value={level} onDone={onDone} onChange={next => { onVolume(next); if (!on) onSwitch(true); }} />
    </div>
  );
};

/**
 * 宇宙の入口の、曲と効果音の音量。右上の隅に小さな印を 1 つだけ浮かべ、押すと、つまみが 1 本ずつ出る。
 * 値は、いつものサイトの設定や、ゲームの世界の「サウンド」と同じもの（lib/sound.ts）。銀河を外から見ている間も使える。
 */
export const GateSound: FC<{ locale: Locale; shown: boolean }> = ({ locale, shown }) => {
  const t = SETTINGS_COPY[locale];
  const { bgmEnabled, sfxEnabled, volume, sfxVolume } = useSoundSettings().soundState;
  const [open, setOpen] = useState(false);
  const [root, knob] = [useRef<HTMLDivElement>(null), useRef<HTMLButtonElement>(null)];
  const silent = !(bgmEnabled && volume) && !(sfxEnabled && sfxVolume);
  const Icon = silent ? VolumeOff : Volume2;

  useDismiss(root, open, useCallback(() => {
    // 枠は閉じると押せなくなるので、中にあった焦点を、印へ戻す
    if (root.current?.contains(document.activeElement)) knob.current?.focus();
    setOpen(false);
  }, []));
  useEffect(() => { if (!shown) setOpen(false); }, [shown]);

  return (
    <div ref={root} className="cover-sound" data-shown={shown || undefined} data-open={open || undefined}
      onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <button ref={knob} type="button" className="cover-sound-knob" aria-label={t.sound} title={t.sound} aria-expanded={open} disabled={!shown} onClick={() => setOpen(!open)}>
        <Icon aria-hidden="true" />
      </button>
      <div role="group" aria-label={t.sound} className="cover-sound-panel" inert={!open}>
        <Channel kind="music" name={t.bgm} label={t.volume} on={bgmEnabled} volume={volume} usual={DEFAULT_BGM_VOLUME}
          onSwitch={on => soundFX.setBgmEnabled(on)} onVolume={next => soundFX.setVolume(next)} />
        <Channel kind="sfx" name={t.sfx} label={t.sfxVolume} on={sfxEnabled} volume={sfxVolume} usual={DEFAULT_SFX_VOLUME}
          onSwitch={on => { soundFX.setSfxEnabled(on); if (on) soundFX.sampleSfx(); }} onVolume={next => soundFX.setSfxVolume(next)} onDone={() => soundFX.sampleSfx()} />
      </div>
    </div>
  );
};
