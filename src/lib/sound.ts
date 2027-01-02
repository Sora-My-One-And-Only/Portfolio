import type { Locale } from '../content/interface-copy';
import type { Line } from './audio/girl-voice';
import type { KnockRound } from './away-knocks';
import { TRACKS, type MusicTrack } from '../content/music';
import { DEFAULT_VOLUME, setMasterVolume } from './audio/master';
import { MusicPlayer } from './audio/music-player';
import { PaperSounds } from './audio/paper-sounds';
import { DEFAULT_SFX_VOLUME, turnSfx } from './audio/sfx-outlet';
import { GateSounds, type MapCue } from './audio/star-map';
import { WorldBand } from './audio/world-band';
import { WorldMusic } from './audio/world-music';
import { WorldSounds, type EggSound } from './audio/world-sounds';
import type { Place, WorldId } from './worlds';

const keys = {
  bgmEnabled: 'kurogane_bgm_enabled',
  sfxEnabled: 'kurogane_sfx_enabled',
  track: 'kurogane_bgm_track',
  repeatOne: 'kurogane_bgm_repeat',
  volume: 'kurogane_bgm_volume',
  sfxVolume: 'kurogane_sfx_volume',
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
  /** 里版の曲の音量と、効果音の音量（0〜1）。宇宙の入口・いつものサイト・ゲームの世界で、同じ値を使う */
  volume: number;
  sfxVolume: number;
  /** 表版の音ぜんたいの音量（0〜1）。里版の音量とは別 */
  omoteVolume: number;
  hushed: boolean;
  gate: boolean;
  /** いまいるゲームの世界。その間は、選んだ曲の代わりに、世界の曲を流す */
  world: WorldId | null;
}

/** 曲の音量の、はじめの位置 */
export const DEFAULT_BGM_VOLUME = 0.27;

function loadSettings(): SoundEngineSnapshot {
  const id = read('track');
  const level = (key: 'volume' | 'sfxVolume' | 'omoteVolume', usual: number) => {
    const value = Number(read(key) || NaN);
    return value >= 0 && value <= 1 ? value : usual;
  };
  return {
    bgmEnabled: read('bgmEnabled') !== 'false',
    sfxEnabled: read('sfxEnabled') !== 'false',
    bgmPlaying: false,
    track: TRACKS.find(track => track.id === id) ?? TRACKS[0],
    repeatOne: read('repeatOne') === 'true',
    volume: level('volume', DEFAULT_BGM_VOLUME),
    sfxVolume: level('sfxVolume', DEFAULT_SFX_VOLUME),
    omoteVolume: level('omoteVolume', DEFAULT_VOLUME),
    hushed: false,
    gate: false,
    world: null,
  };
}

/** 世界の曲を、いつもの曲と同じくらいの大きさに聞こえるようにする */
const WORLD_GAIN = 1.6;

type SoundListener = (snapshot: SoundEngineSnapshot) => void;

class SoundEngine {
  private readonly state = loadSettings();
  private readonly effects = new PaperSounds(
    // 表版には音の入・切が 1 つしかないので、切ったら効果音も止める。
    () => this.state.sfxEnabled && (this.state.bgmEnabled || !this.state.hushed),
    () => this.state.hushed,
  );
  private readonly worlds = new WorldSounds(() => this.state.sfxEnabled && !this.state.hushed, () => this.state.bgmPlaying);
  readonly gate = new GateSounds(() => this.worlds.context());
  /** 場面の中の人たちの合奏。曲を切っている人にも、自分で押して起こしたものは聞こえるようにする */
  private readonly band = new WorldBand(() => this.worlds.context(), () => (this.state.hushed || !(this.state.bgmEnabled || this.state.sfxEnabled) ? 0 : this.state.volume ** 2 * WORLD_GAIN), () => this.worldMusic.sync());
  /** 合奏の間は、世界の曲は休む */
  private readonly worldMusic = new WorldMusic(() => this.worlds.context(), () => (this.state.bgmEnabled && !this.state.hushed ? this.state.volume ** 2 * WORLD_GAIN : 0), playing => this.setPlaying(playing), () => this.band.playing);
  private readonly listeners = new Set<SoundListener>();
  private readonly music?: MusicPlayer;

  constructor() {
    setMasterVolume(this.state.omoteVolume);
    turnSfx(this.state.sfxVolume);
    if (typeof window !== 'undefined') {
      this.music = new MusicPlayer(this.state, () => this.stepTrack(1), playing => { if (!this.state.world && !this.state.gate) this.setPlaying(playing); });
    }
  }

  private setPlaying(playing: boolean) {
    this.state.bgmPlaying = playing;
    this.worlds.refresh();
    this.notify();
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
    this.worldMusic.sync();
    this.band.sync();
    this.notify();
  }

  setBgmEnabled(enabled: boolean) {
    this.state.bgmEnabled = enabled;
    this.updateMusic('bgmEnabled');
  }

  setSfxEnabled(enabled: boolean) {
    this.state.sfxEnabled = enabled;
    save('sfxEnabled', enabled);
    if (!enabled) this.effects.mute();
    this.gate.enable(enabled && this.state.gate);
    this.band.sync();
    this.worlds.refresh();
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

  setSfxVolume(value: number) {
    if (!Number.isFinite(value)) return;
    this.state.sfxVolume = Math.min(1, Math.max(0, value));
    save('sfxVolume', this.state.sfxVolume);
    turnSfx(this.state.sfxVolume);
    this.notify();
  }

  setOmoteVolume(value: number) {
    this.state.omoteVolume = value;
    save('omoteVolume', value);
    setMasterVolume(value);
    this.notify();
  }

  // ゲームの世界のページにいる間は、紙の音の代わりに、その世界の音を鳴らす。共通のページの部品は、どちらかを気にせず同じ名前で呼べる。
  playBlip(pitchHint?: number) { if (!this.worlds.play('hover')) this.effects.playBlip(pitchHint); }
  playSelect() { if (!this.worlds.play('select')) this.effects.playSelect(); }
  playPageTurn(way: 'open' | 'back' | 'turn' = 'open') { if (!this.worlds.play(way)) this.effects.playPageTurn(); }
  /** 作品や項目を、その場で切り替えた */
  playTurn() { if (!this.worlds.play('turn')) this.effects.playSelect(); }
  /** 効果音の音量を決めている人に、いまの大きさを、そこで鳴る音で 1 つ聞かせる */
  sampleSfx() { if (this.state.gate) this.gate.sample(); else this.playPageTurn(); }
  /** アドレスを写せた */
  playDone() { if (!this.worlds.play('done')) this.effects.playSelect(); }
  /** その世界だけの音。いつものサイトでは鳴らない */
  playWorld(cue: 'special' | 'chapter') { this.worlds.play(cue); }
  playString(hz: number, force: number, pan: number) { this.worlds.pluck(hz, force, pan); }
  /** 音の出口を、何も動いていない間に開いておく */
  open() { this.worlds.open(); }
  /** その世界の、彩蛋の音（public/audio/worlds/<世界>/eggs/） */
  playEgg(name: string, how?: EggSound) { this.worlds.egg(name, how); }
  prepareEggs(names: readonly string[]) { this.worlds.prepareEggs(names); }
  /** 世界の曲を、電気が切れたように止める・また回す */
  stallMusic(on: boolean) { this.worldMusic.stall(on); }
  /** 場面の中の合奏（public/audio/worlds/<世界>/band/）。level が 0 なら、その人は弾くのをやめる */
  mixBand(name: string, level: number, pan?: number) { this.band.mix(name, level, pan); }
  prepareBand(name: string) { this.band.prepare(name); }
  /** 合奏の、曲の頭からの秒数。だれも鳴っていなければ null */
  get bandTime() { return this.band.time; }
  /** 表版では里版の音を休ませる。宇宙の間も、原版で選んだ曲・繰り返しは変えない。 */
  setScene(hushed: boolean, place: Place | null) {
    const world = !hushed && place !== 'sora' ? place : null;
    const gate = !hushed && place === null;
    if (this.state.hushed === hushed && this.state.world === world && this.state.gate === gate) return;
    Object.assign(this.state, { world, gate, hushed, bgmPlaying: false });
    this.gate.enable(gate && this.state.sfxEnabled);
    this.worlds.setWorld(world);
    this.band.setWorld(world);
    this.music?.sync();
    this.worldMusic.setWorld(gate ? 'gate' : world);
    this.band.sync();
    this.worlds.refresh();
    this.notify();
  }
  /** 標志から世界へ入る・世界から戻るときの音 */
  playPassage(place: Place, cue: 'enter' | 'arrive', level?: number, signal?: AbortSignal) { this.worlds.pass(place, cue, level, signal); }
  preparePassage(place: Place) { this.worlds.prepare(place); }
  /** 入口の、銀河を外から見る画面（cover/starmap） */
  setMapOpen(open: boolean) { this.worldMusic.setMap(open); }
  playMap(cue: MapCue, direction?: number) { this.gate.map(cue, direction); }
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
  playSwitch() { this.effects.playSwitch(); }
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
