import type { Locale } from '../content/interface-copy';
import type { Line } from './audio/girl-voice';
import type { KnockRound } from './away-knocks';
import { TRACKS, type MusicTrack } from '../content/music';
import { DEFAULT_VOLUME, setMasterVolume } from './audio/master';
import { MusicPlayer } from './audio/music-player';
import { PaperSounds } from './audio/paper-sounds';

const keys = {
  bgmEnabled: 'kurogane_bgm_enabled',
  sfxEnabled: 'kurogane_sfx_enabled',
  track: 'kurogane_bgm_track',
  repeatOne: 'kurogane_bgm_repeat',
  volume: 'kurogane_bgm_volume',
  omoteVolume: 'kurogane_omote_volume',
};

function read(key: keyof typeof keys) {
  try {
    return typeof window === 'undefined' ? null : window.localStorage.getItem(keys[key]);
  } catch {
    return null;
  }
}

function save(key: keyof typeof keys, value: boolean | number | string) {
  try {
    window.localStorage.setItem(keys[key], String(value));
  } catch {
    // 保存できない環境でも、このページでは設定を反映する。
  }
}

export interface SoundEngineSnapshot {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  bgmPlaying: boolean;
  track: MusicTrack;
  repeatOne: boolean;
  volume: number;
  /** 表版の音ぜんたいの音量（0〜1）。里版の曲の音量とは別 */
  omoteVolume: number;
  hushed: boolean;
}

function loadSettings(): SoundEngineSnapshot {
  const id = read('track');
  const level = (key: 'volume' | 'omoteVolume', usual: number) => {
    const value = Number(read(key) || NaN);
    return value >= 0 && value <= 1 ? value : usual;
  };
  return {
    bgmEnabled: read('bgmEnabled') !== 'false',
    sfxEnabled: read('sfxEnabled') !== 'false',
    bgmPlaying: false,
    track: TRACKS.find(track => track.id === id) ?? TRACKS[0],
    repeatOne: read('repeatOne') === 'true',
    volume: level('volume', 0.27),
    omoteVolume: level('omoteVolume', DEFAULT_VOLUME),
    hushed: false,
  };
}

type SoundListener = (snapshot: SoundEngineSnapshot) => void;

class SoundEngine {
  private readonly state = loadSettings();
  private readonly effects = new PaperSounds(
    // 表版には音の入・切が 1 つしかないので、切ったら効果音も止める。
    () => this.state.sfxEnabled && (this.state.bgmEnabled || !this.state.hushed),
    () => this.state.hushed,
  );
  private readonly listeners = new Set<SoundListener>();
  private readonly music?: MusicPlayer;

  constructor() {
    setMasterVolume(this.state.omoteVolume);
    if (typeof window !== 'undefined') {
      this.music = new MusicPlayer(this.state, () => this.stepTrack(1), playing => {
        this.state.bgmPlaying = playing;
        this.notify();
      });
    }
  }

  getSnapshot(): SoundEngineSnapshot {
    return { ...this.state };
  }

  subscribe(listener: SoundListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => { this.listeners.delete(listener); };
  }

  private notify() {
    const snapshot = this.getSnapshot();
    this.listeners.forEach(listener => listener(snapshot));
  }

  private updateMusic(key: 'track' | 'bgmEnabled' | 'volume' | 'repeatOne') {
    save(key, key === 'track' ? this.state.track.id : this.state[key]);
    this.music?.sync();
    this.notify();
  }

  setBgmEnabled(enabled: boolean) {
    this.state.bgmEnabled = enabled;
    this.updateMusic('bgmEnabled');
  }

  /** 表版のあいだ、曲の設定は残したまま止める（保存しない）。紙の効果音も鳴らさない */
  setHushed(hushed: boolean) {
    if (this.state.hushed === hushed) return;
    this.state.hushed = hushed;
    this.music?.sync();
    this.notify();
  }

  setSfxEnabled(enabled: boolean) {
    this.state.sfxEnabled = enabled;
    save('sfxEnabled', enabled);
    if (!enabled) this.effects.mute();
    this.notify();
  }

  selectTrack(id: string) {
    const track = TRACKS.find(item => item.id === id);
    if (!track) return;
    this.state.track = track;
    this.updateMusic('track');
  }

  stepTrack(direction: 1 | -1) {
    const index = TRACKS.indexOf(this.state.track);
    this.selectTrack(TRACKS[(index + direction + TRACKS.length) % TRACKS.length].id);
  }

  setRepeatOne(enabled: boolean) {
    this.state.repeatOne = enabled;
    this.updateMusic('repeatOne');
  }

  setVolume(value: number) {
    if (!Number.isFinite(value)) return;
    this.state.volume = Math.min(1, Math.max(0, value));
    this.updateMusic('volume');
  }

  setOmoteVolume(value: number) {
    this.state.omoteVolume = value;
    save('omoteVolume', value);
    setMasterVolume(value);
    this.notify();
  }

  playBlip(pitchHint?: number) { this.effects.playBlip(pitchHint); }
  playSelect() { this.effects.playSelect(); }
  playPageTurn() { this.effects.playPageTurn(); }
  playKnock() { this.effects.playKnock(); }
  playThump(force: number, pan: number) { this.effects.playThump(force, pan); }
  playPencil(ms: number, force: number, pan: number) { this.effects.playPencil(ms, force, pan); }
  playCrackle(force: number, pan: number) { this.effects.playCrackle(force, pan); }
  playFlip(pan: number) { this.effects.playFlip(pan); }
  playPounds({ beats, force }: KnockRound) { return this.effects.playPounds(beats, force); }
  playStep(near: number) { this.effects.playStep(near); }
  playHeart() { this.effects.playHeart(); }
  playBreath(signal: AbortSignal) { this.effects.playBreath(signal); }
  playKey(erasing: boolean) { this.effects.playKey(erasing); }
  playLock(pan: number) { this.effects.playLock(pan); }
  playCry(near: number, signal: AbortSignal) { this.effects.playCry(near, signal); }
  playDrip(pan: number, size: number) { this.effects.playDrip(pan, size); }
  playLaugh(sure = false) { return this.effects.playLaugh(sure); }
  playVoice(line: Line, locale: Locale) { return this.effects.playVoice(line, locale); }
  playWelcome(locale: Locale) { this.effects.playWelcome(locale); }
  finaleSounds(locale: Locale, signal: AbortSignal) { return this.effects.finaleSounds(locale, signal); }
  playLamp(sound: string, level: number) { return this.effects.playLamp(sound, level); }
  playDoor(opening: boolean) { this.effects.playDoor(opening); }
  playThemeSwitch(toDark: boolean) { this.effects.playThemeSwitch(toDark); }
}

export const soundFX = new SoundEngine();
