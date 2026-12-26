import { assetUrl } from '../asset-url';
import { hasSound, type WorldId } from '../worlds';

/** 曲の前後に付けてある余り（秒）。繰り返しの継ぎ目を、この内側に置く（scripts/make-world-bgm.py の EDGE） */
const EDGE = 0.25;
/** 鳴り始め・消える・大きさを変える速さの目安（秒）。入るときは、出入りの音が終わるころに聞こえてくる */
const [RISE, FALL, FOLLOW] = [1.5, 0.45, 0.12];

/**
 * ゲームの世界のページで流す、その世界だけの曲。いつもの曲（MusicPlayer）と違い、継ぎ目なく繰り返す。
 * 再生要素（audio）だと、繰り返すたびに一瞬とぎれるので、音の波に開いてから回す。
 */
export class WorldMusic {
  private world: WorldId | null = null;
  private deck?: { world: WorldId; source: AudioBufferSourceNode; gain: GainNode };
  /** 頼んだ回数。読みこみ終わる前に世界が替わったら、鳴らさない */
  private asked = 0;
  private loading: WorldId | null = null;
  private resting = false;

  /** context は、まだ操作していない人の画面では null。level は、いまの大きさ（切ってあれば 0）。rests は、ほかの曲に譲って、音だけ消しておくか */
  constructor(private readonly context: () => AudioContext | null, private readonly level: () => number, private readonly onPlaying: (value: boolean) => void, private readonly rests: () => boolean = () => false) {
    if (typeof window === 'undefined') return;
    // 自動再生が許されない端末では、最初の操作を待つ
    for (const kind of ['pointerdown', 'keydown'] as const) window.addEventListener(kind, () => { if (this.world && !this.deck) this.sync(); }, { passive: true });
  }

  setWorld(world: WorldId | null) {
    this.world = world;
    this.sync();
  }

  /** いまの世界と設定に合わせる */
  sync() {
    const wanted = this.level() > 0 && this.world && hasSound(this.world) ? this.world : null;
    if (this.deck && this.deck.world !== wanted) this.stop();
    if (!wanted) {
      this.asked++;
      this.loading = null;
      return;
    }
    if (this.deck) {
      // 譲るとき・戻るときは、つまみを動かしたときより、ゆっくり替える
      const rests = this.rests(), speed = rests === this.resting ? FOLLOW : rests ? FALL : RISE;
      this.resting = rests;
      this.deck.gain.gain.setTargetAtTime(rests ? 0 : this.level(), this.deck.gain.context.currentTime, speed);
      return;
    }
    if (this.loading === wanted) return;
    const ctx = this.context();
    if (ctx) void this.start(ctx, wanted);
  }

  /** 電気が切れたように、回転がゆるんで止まる・また回りだす（cyber の彩蛋） */
  stall(on: boolean) {
    if (!this.deck) return;
    const rate = this.deck.source.playbackRate, now = this.deck.gain.context.currentTime;
    rate.cancelScheduledValues(now);
    rate.setValueAtTime(rate.value, now);
    rate.linearRampToValueAtTime(on ? 0 : 1, now + (on ? 1.3 : 0.6));
  }

  private async start(ctx: AudioContext, world: WorldId) {
    const asked = ++this.asked;
    this.loading = world;
    try {
      const answer = await fetch(assetUrl(`audio/worlds/${world}/bgm.mp3`));
      if (!answer.ok) throw Error(String(answer.status));
      const buffer = await ctx.decodeAudioData(await answer.arrayBuffer());
      if (asked !== this.asked) return;
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = EDGE;
      source.loopEnd = buffer.duration - EDGE;
      gain.gain.value = 0;
      this.resting = this.rests();
      gain.gain.setTargetAtTime(this.resting ? 0 : this.level(), ctx.currentTime + 0.1, RISE);
      source.connect(gain).connect(ctx.destination);
      source.start(ctx.currentTime + 0.1, EDGE);
      this.deck = { world, source, gain };
      this.onPlaying(true);
    } catch {
      // 通信が切れていただけなら、次の操作で読み直す
    } finally {
      if (asked === this.asked) this.loading = null;
    }
  }

  private stop() {
    const { source, gain } = this.deck!;
    this.deck = undefined;
    const now = gain.context.currentTime;
    gain.gain.setTargetAtTime(0, now, FALL);
    source.stop(now + FALL * 7);
    this.onPlaying(false);
  }
}
