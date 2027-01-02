import { assetUrl } from '../asset-url';
import { BPM } from '../hifi/tempo';
import { hasSound, type WorldId } from '../worlds';

type Score = WorldId | 'gate';
/** 曲の前後に付けてある余り（秒）。繰り返しの継ぎ目を、この内側に置く（scripts/make-world-bgm.py の EDGE） */
const EDGE = 0.25;
/** 鳴り始め・消える・大きさを変える速さの目安（秒）。入るときは、出入りの音が終わるころに聞こえてくる */
const [RISE, FALL, FOLLOW] = [1.5, 0.45, 0.12];
/** 絵がいつも拍に乗っている世界の、1 小節の長さ（秒）。曲も、ちょうど小節の切れ目で繰り返すように切ってある */
const BAR: Partial<Record<Score, number>> = { hifi: 4 * 60 / BPM };
/**
 * 宇宙の入口で、曲に掛ける大きさ（銀河を外から眺める間は far）。小さな打音を覆わないように、各世界の曲より、ずっと引く。
 * 標志と銀河の音（star-map.ts の VOLUME）と重ねて、聴いて決めた組なので、片方だけを変えない
 */
const GATE = { near: .36, far: .27 };

/**
 * at（音の時計の秒）に鳴り始めるとき、絵の時計では、小節の頭から何秒めか。拍のない世界では 0。
 * 音は、頼んでから耳に届くまで少し遅れるので（Bluetooth では 0.2 秒ほど）、いま耳に届いている音の時刻から数える
 */
export function intoBar(world: Score, at: number, ctx: Pick<AudioContext, 'currentTime' | 'getOutputTimestamp'>) {
  const bar = BAR[world];
  if (!bar) return 0;
  const { contextTime = 0, performanceTime = 0 } = ctx.getOutputTimestamp?.() ?? {};
  const seen = performanceTime ? performanceTime / 1000 + at - contextTime : performance.now() / 1000 + at - ctx.currentTime;
  return seen % bar;
}

/** 音の時計で at になったら、曲の頭から into 秒の所を鳴らし、そのまま繰り返す */
function spin(buffer: AudioBuffer, world: Score, out: AudioNode, at: number, into: number) {
  const source = out.context.createBufferSource(), bar = BAR[world];
  source.buffer = buffer;
  source.loop = true;
  source.loopStart = EDGE;
  // 拍に乗っている世界では、読みとった長さがわずかに違っても、小節の数で決める。繰り返すたびに、絵からずれていかないように
  source.loopEnd = bar ? EDGE + Math.round((buffer.duration - 2 * EDGE) / bar) * bar : buffer.duration - EDGE;
  source.connect(out);
  const long = source.loopEnd - EDGE;
  source.start(at, EDGE + ((into % long) + long) % long);
  return { source, since: at - into };
}

/**
 * ゲームの世界のページで流す、その世界だけの曲。いつもの曲（MusicPlayer）と違い、継ぎ目なく繰り返す。
 * 再生要素（audio）だと、繰り返すたびに一瞬とぎれるので、音の波に開いてから回す。
 */
export class WorldMusic {
  private world: Score | null = null;
  /** start は、鳴り始める時刻。since は、曲の頭が鳴った（はずの）時刻。どちらも音の時計で数える */
  private deck?: { world: Score; source: AudioBufferSourceNode; gain: GainNode; start: number; since: number; distance?: BiquadFilterNode };
  private outside = false;
  /** 頼んだ回数。読みこみ終わる前に世界が替わったら、鳴らさない */
  private asked = 0;
  private loading: Score | null = null;
  private resting = false;

  /** context は、まだ操作していない人の画面では null。level は、いまの大きさ（切ってあれば 0）。rests は、ほかの曲に譲って、音だけ消しておくか */
  constructor(private readonly context: () => AudioContext | null, private readonly level: () => number, private readonly onPlaying: (value: boolean) => void, private readonly rests: () => boolean = () => false) {
    if (typeof window === 'undefined') return;
    // 自動再生が許されない端末では、最初の操作を待つ
    for (const kind of ['pointerdown', 'keydown', 'click'] as const) window.addEventListener(kind, () => { if (this.world && !this.deck) this.sync(); }, { passive: true });
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => {
      if (this.world === 'gate') this.sync();
      this.rejoin();
    });
  }

  setWorld(world: Score | null) {
    this.world = world;
    this.outside = false;
    this.sync();
  }

  /** 銀河を外から眺める間は、同じ曲を止めず、少し遠くへ。 */
  setMap(open: boolean) {
    if (this.world !== 'gate' || this.outside === open) return;
    this.outside = open;
    const filter = this.deck?.distance;
    filter?.frequency.setTargetAtTime(open ? 1750 : 16000, filter.context.currentTime, open ? .55 : .36);
    this.sync();
  }

  private get volume() {
    if (this.world !== 'gate') return this.level();
    return document.hidden ? 0 : this.level() * (this.outside ? GATE.far : GATE.near);
  }

  /** いまの世界と設定に合わせる */
  sync() {
    const wanted = this.level() > 0 && this.world && (this.world === 'gate' || hasSound(this.world)) ? this.world : null;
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
      // 再生直前にタブを隠したり銀河を開いたとき、予約した立ち上がりで元の音量に戻さない。
      const { gain, start } = this.deck, now = gain.context.currentTime;
      if (now < start) gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(rests ? 0 : this.volume, Math.max(now, start), speed);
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

  private async start(ctx: AudioContext, world: Score) {
    const asked = ++this.asked;
    this.loading = world;
    try {
      const answer = await fetch(assetUrl(world === 'gate' ? 'audio/gate/bgm.mp3' : `audio/worlds/${world}/bgm.mp3`));
      if (!answer.ok) throw Error(String(answer.status));
      if (asked !== this.asked) return;
      const buffer = await ctx.decodeAudioData(await answer.arrayBuffer());
      if (asked !== this.asked) return;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      this.resting = this.rests();
      const start = ctx.currentTime + 0.1;
      gain.gain.setTargetAtTime(this.resting ? 0 : this.volume, start, world === 'gate' ? .52 : RISE);
      const distance = world === 'gate' ? ctx.createBiquadFilter() : undefined;
      if (distance) {
        distance.type = 'lowpass';
        distance.Q.value = -3;
        distance.frequency.value = this.outside ? 1750 : 16000;
        distance.connect(gain);
      }
      gain.connect(ctx.destination);
      // 出だしの小節の中で、絵と同じ拍の所から始める。ゆっくり聞こえてくるので、途中からでも、切れて聞こえない
      this.deck = { world, gain, start, distance, ...spin(buffer, world, distance ?? gain, start, intoBar(world, start, ctx)) };
      // 同じものを何度渡しても、1 つしか付かない
      ctx.addEventListener('statechange', this.rejoin);
      this.onPlaying(true);
    } catch {
      // 通信が切れていただけなら、次の操作で読み直す
    } finally {
      if (asked === this.asked) this.loading = null;
    }
  }

  /**
   * 拍に乗っている世界の曲を、絵の拍へ乗せ直す。スマホでほかのアプリへ行くと、音の時計だけが止まることがあり、
   * そのままでは、戻ったあと、ずっとずれて聞こえる。動き出した直後は時計が落ち着かないので、少し待ってから比べる
   */
  private readonly rejoin = () => void window.setTimeout(() => {
    const { deck } = this, bar = deck && BAR[deck.world], ctx = deck?.gain.context as AudioContext | undefined;
    if (!deck || !bar || ctx?.state !== 'running' || document.hidden) return;
    const now = ctx.currentTime, at = now + 0.12, into = at - deck.since;
    const off = ((intoBar(deck.world, at, ctx) - into) % bar + bar * 1.5) % bar - bar / 2;
    if (Math.abs(off) < 0.03) return;
    // 継ぎ目で音が割れないよう、いったん消えてから、近いほうの拍へ移る
    deck.gain.gain.setTargetAtTime(0, now, 0.025);
    deck.source.stop(at);
    Object.assign(deck, spin(deck.source.buffer!, deck.world, deck.gain, at, into + off));
    deck.gain.gain.setTargetAtTime(this.resting ? 0 : this.volume, at, FOLLOW);
  }, 300);

  private stop() {
    const { source, gain, world } = this.deck!;
    this.deck = undefined;
    const now = gain.context.currentTime;
    const fall = world === 'gate' ? .1 : FALL;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0, now, fall);
    source.stop(now + fall * 7);
    this.onPlaying(false);
  }
}
