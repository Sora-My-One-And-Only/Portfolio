import { assetUrl } from '../asset-url';
import type { WorldId } from '../worlds';

/** 曲の前後に付けてある余り（秒）。繰り返しの継ぎ目を、この内側に置く（scripts/make-outer-band.py が使う EDGE） */
const EDGE = 0.25;
/** 加わる・去る速さの目安（秒）と、鳴らす前に取る余裕 */
const [RISE, FALL, AHEAD] = [0.25, 0.6, 0.06];
/** これより小さな違いは、つまみを動かさない */
const STEP = 0.015;
/** 読めなかった音を、次に読み直すまで（ミリ秒）。毎コマ頼まれるので、間を空けないと、通信を続けざまに起こしてしまう */
const AGAIN_MS = 8000;

interface Part { gain: GainNode; side: StereoPannerNode; source?: AudioBufferSourceNode; level: number; pan: number }

/**
 * 世界の中で、1 人ずつ加わっていく合奏（いまは Outer Wilds の旅人たち）。どの楽器も同じ長さ・同じ頭で書き出してあるので、
 * 途中から加わる人は、いま鳴っている所の続きから鳴らせば、ぴったり合う。だれかが鳴っている間は、いつもの曲は休む（調子も速さも違うため）
 */
export class WorldBand {
  private world: WorldId | null = null;
  private out?: GainNode;
  private readonly parts = new Map<string, Part>();
  private readonly buffers = new Map<string, Promise<AudioBuffer>>();
  private readonly missed = new Map<string, number>();
  /** はじめの 1 人が鳴り始めた時刻 */
  private since = 0;
  private long = 0;

  /** level は、いまの大きさ（切ってあれば 0）。onChange は、だれも鳴っていない・だれかが鳴っている、が替わったとき */
  constructor(private readonly context: () => AudioContext | null, private readonly level: () => number, private readonly onChange: () => void) {}

  get playing() { return [...this.parts.values()].some(one => one.level > 0); }

  /** 曲の頭からの秒数。鳴っていなければ null */
  get time() {
    const ctx = this.out?.context;
    return ctx && this.long && this.playing ? Math.max(0, ctx.currentTime - this.since) % this.long : null;
  }

  setWorld(world: WorldId | null) {
    if (this.world === world) return;
    this.world = world;
    for (const name of this.parts.keys()) this.mix(name, 0);
    this.buffers.clear();
  }

  /** 音の入・切や音量が変わった */
  sync() { if (this.out) this.out.gain.setTargetAtTime(this.level(), this.out.context.currentTime, 0.12); }

  /** はじめの 1 音が動きに遅れないよう、指されたときに読んでおく */
  prepare(name: string) { if (this.context()) void this.load(name).catch(() => {}); }

  /** 1 人分の大きさ（0〜1。0 で去る）と左右（-1〜1） */
  mix(name: string, level: number, pan = 0) {
    const part = this.parts.get(name);
    if (part) {
      if (level && Math.abs(part.level - level) < STEP && Math.abs(part.pan - pan) < 0.05) return;
      const was = this.playing, now = part.gain.context.currentTime;
      Object.assign(part, { level, pan });
      part.gain.gain.setTargetAtTime(level, now, level ? RISE : FALL);
      part.side.pan.setTargetAtTime(pan, now, 0.2);
      if (!level) {
        part.source?.stop(now + FALL * 7);
        this.parts.delete(name);
      }
      if (was !== this.playing) this.onChange();
      return;
    }
    const ctx = level > 0 && this.world ? this.context() : null;
    if (!ctx || performance.now() - (this.missed.get(name) ?? -AGAIN_MS) < AGAIN_MS) return;
    if (!this.out) {
      this.out = ctx.createGain();
      this.out.gain.value = this.level();
      this.out.connect(ctx.destination);
    }
    const made: Part = { gain: ctx.createGain(), side: ctx.createStereoPanner(), level, pan };
    const first = !this.playing;
    this.parts.set(name, made);
    made.gain.gain.value = 0;
    made.side.pan.value = pan;
    made.gain.connect(made.side).connect(this.out);
    if (first) this.onChange();
    this.load(name).then(buffer => {
      if (this.parts.get(name) !== made) return;
      const at = ctx.currentTime + AHEAD, alone = ![...this.parts.values()].some(one => one.source);
      this.long = buffer.duration - EDGE * 2;
      if (alone) this.since = at;
      const source = made.source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      [source.loopStart, source.loopEnd] = [EDGE, EDGE + this.long];
      source.connect(made.gain);
      source.start(at, EDGE + (at - this.since) % this.long);
      made.gain.gain.setTargetAtTime(made.level, at, alone ? 0.02 : RISE);
    }).catch(() => {
      // 通信が切れていただけなら、少しあとに読み直す。音が出なくても、動きは続ける
      this.missed.set(name, performance.now());
      if (this.parts.get(name) === made) { this.parts.delete(name); this.onChange(); }
    });
  }

  private load(name: string) {
    let made = this.buffers.get(name);
    if (!made) {
      const url = assetUrl(`audio/worlds/${this.world}/band/${name}.mp3`);
      made = fetch(url).then(answer => {
        if (!answer.ok) throw Error(`${url}: ${answer.status}`);
        return answer.arrayBuffer();
      }).then(data => this.context()!.decodeAudioData(data));
      made.catch(() => this.buffers.delete(name));
      this.buffers.set(name, made);
    }
    return made;
  }
}
