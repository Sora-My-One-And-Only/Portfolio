import type { MusicTrack } from '../../content/music';
import { assetUrl } from '../asset-url';
import type { WorldId } from '../worlds';

interface Playback {
  track: MusicTrack;
  bgmEnabled: boolean;
  repeatOne: boolean;
  volume: number;
  /** 表版にいるあいだは、設定を変えずに曲だけ止める */
  hushed: boolean;
  /** ゲームの世界のページにいるあいだは、世界の曲に譲る */
  world: WorldId | null;
  gate: boolean;
}

/** 1 つの再生要素を使い回し、連続操作でも最後に選んだ曲だけを鳴らす。 */
export class MusicPlayer {
  private readonly audio = new Audio();
  private loaded?: MusicTrack;
  private fadeId?: number;
  private fadingOut = false;

  constructor(
    private readonly state: Playback,
    onEnded: () => void,
    onPlaying: (value: boolean) => void,
  ) {
    const audio = this.audio;
    audio.preload = 'none';
    audio.addEventListener('playing', () => {
      if (audio.paused || !this.enabled || this.loaded !== state.track) return;
      if (!this.fadingOut) this.fadeTo(this.level, 950);
      onPlaying(true);
    });
    // 余韻を残したまま終わる曲も、ループの継ぎ目で急に音量が変わらないようにする。
    audio.addEventListener('timeupdate', () => {
      if (audio.paused || !this.enabled || this.loaded !== state.track) return;
      const remaining = audio.duration - audio.currentTime;
      if (remaining <= 1.4 && !this.fadingOut) {
        this.fadingOut = true;
        this.fadeTo(0, Math.max(40, remaining * 950));
      } else if (remaining > 1.4 && this.fadingOut) {
        this.fadingOut = false;
        this.fadeTo(this.level, 800);
      }
    });
    audio.addEventListener('pause', () => {
      if (audio.paused) onPlaying(false);
    });
    audio.addEventListener('ended', () => {
      if (audio.ended && this.enabled && this.loaded === state.track) onEnded();
    });

    // 自動再生が許可されない端末では、最初の操作で同じ要素を再利用する。
    const unlock = () => {
      if (this.enabled && audio.paused) this.sync();
    };
    window.addEventListener('click', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.setTimeout(unlock, 250);
  }

  private get enabled() {
    return !this.state.hushed && !this.state.gate && !this.state.world && this.state.bgmEnabled && this.state.volume > 0;
  }

  private get level() {
    return this.state.volume ** 2 * this.state.track.gain;
  }

  sync() {
    const { audio, state } = this;
    audio.loop = state.repeatOne;
    if (!audio.paused && (!this.enabled || this.loaded !== state.track)) {
      this.fadeTo(0, this.enabled ? 180 : 80, () => {
        audio.pause();
        if (this.enabled) this.sync();
      });
      return;
    }

    this.cancelFade();
    if (!this.enabled) return;
    if (this.loaded !== state.track) {
      this.loaded = state.track;
      this.fadingOut = false;
      audio.src = assetUrl('audio/' + state.track.id + '.mp3');
    }
    if (audio.paused) {
      audio.volume = 0;
      void audio.play().catch(() => {
        // 自動再生の拒否と、読み込み中の曲変更による中断は次の操作で再試行できる。
      });
    } else {
      this.fadeTo(this.fadingOut ? 0 : this.level, 100);
    }
  }

  private cancelFade() {
    window.clearInterval(this.fadeId);
    this.fadeId = undefined;
  }

  private fadeTo(target: number, duration: number, done?: () => void) {
    this.cancelFade();
    const start = this.audio.volume;
    if (start === target) {
      done?.();
      return;
    }
    const since = performance.now();
    this.fadeId = window.setInterval(() => {
      const t = Math.min(1, (performance.now() - since) / duration);
      this.audio.volume = start + (target - start) * (0.5 - 0.5 * Math.cos(Math.PI * t));
      if (t === 1) {
        this.cancelFade();
        done?.();
      }
    }, 16);
  }
}
