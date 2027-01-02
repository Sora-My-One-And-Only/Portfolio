import { assetUrl } from '../asset-url';
import { hasSound, type Place, type WorldId } from '../worlds';
import { stringTone } from './pluck';
import { sfxOutlet } from './sfx-outlet';
import passageLevels from './passage-levels.json';

/**
 * ゲームの世界のページで鳴る音の役目。どの世界も同じ役目をそろえ、音は世界ごとに別のものを使う（public/audio/worlds/<世界>/）。
 * hover 指した・select 押した・open 専用ページを開いた・back 戻った・turn 作品や項目を切り替えた・done アドレスを写せた・
 * special その世界だけの仕掛け・chapter 次の章に着いた・enter 標志から入る・arrive 着いた。最後のお礼に着いても、音は鳴らさない
 */
export type WorldCue = 'hover' | 'select' | 'open' | 'back' | 'turn' | 'done' | 'special' | 'chapter' | 'enter' | 'arrive';

/** 音どうしの大きさの比は、ファイルに含めてある（scripts/make-world-sounds.py）。ここは、曲とのつり合い */
const LEVEL = 0.55;
/** 背景の音の大きさ。曲が鳴っている間は、うしろへ下げる */
const AIR = { alone: 0.62, under: 0.34 };
/** 背景の音の前後に付けてある余り（秒）。繰り返しの継ぎ目を、この内側に置く */
const AIR_EDGE = 0.25;
/** 続けて鳴らさない長さ（ミリ秒） */
const REST_MS: Record<WorldCue, number> = { hover: 130, select: 80, open: 220, back: 220, turn: 110, done: 500, special: 220, chapter: 1600, enter: 900, arrive: 900 };
/** 押さなくても鳴る音。まだ一度も操作していない人には鳴らさない */
const UNPROMPTED: readonly WorldCue[] = ['hover', 'chapter'];
/** 1 回の操作で、ほかの音が鳴ったばかりなら、「押した」の音は重ねない（ミリ秒） */
const SAME_PRESS_MS = 160;
/** 押さずに、指しただけで替わる一覧（記事など）の「切り替えた」の音。一覧の上をなでただけで騒がしくならないよう、小さく、間を空けて鳴らす。after は、押してからこの長さ（ミリ秒）を過ぎたら、押していないと見る */
const GLANCE = { after: 1200, rest: 260, level: 0.55 };
/** 指して替わったときは、「指した」の音を重ねない（ミリ秒） */
const SAME_GLANCE_MS = 60;
/** すぐ鳴らしたいので、着いたら先に読みこむ音。残りは、手が空いてから読む */
const FIRST: readonly WorldCue[] = ['hover', 'select', 'open', 'turn'];
const LATER: readonly WorldCue[] = ['back', 'done', 'chapter'];
/** special を鳴らす仕掛けのある世界。ほかの世界では、使わない音を読みこまない */
const TRICKS: ReadonlySet<Place> = new Set(['strand', 'well', 'last', 'arcane']);

/** 鳴らさないと決めた音。DEATH STRANDING は、黒い水から浮き上がったあとの、金具と吸いこむ息の音が、便器の水を流す音に聞こえた */
const HUSHED: ReadonlySet<string> = new Set(['strand/arrive']);

// 標志の直後に突出する紙・低音・金属音だけを整える。世界内の操作音はそのまま。
// 値は、GPT が標志に続けて聴いて決めた。その世界の enter・arrive を作り直したら、値も聴き直して決める（前の音に合わせた値なので）
const PASSAGE_LEVEL: Record<'enter' | 'arrive', Partial<Record<Place, number>>> = passageLevels;

/** 何通りか作ってある音と、その数。2 つ目からは、ファイルの名前に -2・-3 と付く。何度も聞く音が、毎回まったく同じにならないよう、順に替えて鳴らす */
const TAKES: Readonly<Record<string, number>> = { 'pt/chapter': 4, 'arcane/chapter': 2, 'arcane/eggs/flap': 2 };

/** 彩蛋（押すと何か起きる物）の音は、eggs/ に置く。名前は、世界ごとに自由 */
type File = WorldCue | `${WorldCue}-${number}` | 'air' | `eggs/${string}`;
const take = (file: File, at: number) => (at ? `${file}-${at + 1}` : file) as File;
/** level は大きさ、pan は左右（-1〜1）、rate は高さと速さ、wait は鳴るまでの秒数、vary は高さを散らす幅 */
export interface EggSound { level?: number; pan?: number; rate?: number; wait?: number; vary?: number }

export class WorldSounds {
  private ctx?: AudioContext;
  private out?: GainNode;
  private world: WorldId | null = null;
  private readonly buffers = new Map<string, Promise<AudioBuffer>>();
  private readonly last = new Map<WorldCue, number>();
  /** 何通りかある音を、これまでに鳴らした回数 */
  private readonly turns = new Map<string, number>();
  /** 最後に押した（離した）時刻 */
  private pressedAt = -Infinity;
  private air?: { source: AudioBufferSourceNode; gain: GainNode };
  /** 背景の音を頼んだ回数。読みこみ終わる前に世界が替わったら、鳴らさない */
  private asked = 0;

  constructor(private readonly isEnabled: () => boolean, private readonly musicPlays: () => boolean) {
    if (typeof document === 'undefined') return;
    document.addEventListener('visibilitychange', () => this.breathe());
    // 自動再生が許されない端末では、最初の操作を待つ
    for (const kind of ['pointerdown', 'keydown'] as const) window.addEventListener(kind, () => { if (this.world && !this.air) this.breathe(); }, { passive: true });
    for (const kind of ['pointerdown', 'pointerup', 'keydown'] as const) window.addEventListener(kind, () => { this.pressedAt = performance.now(); }, { passive: true, capture: true });
  }

  /** いまいる世界。null なら、いつものサイトなので、紙の音に任せる */
  setWorld(world: WorldId | null) {
    if (this.world === world) return;
    this.world = world;
    this.stopAir();
    // 前の世界の音を、持ち続けない
    for (const key of this.buffers.keys()) if (!key.startsWith(`${world}/`)) this.buffers.delete(key);
    this.breathe();
    if (!world || !this.isEnabled()) return;
    if (this.ready()) for (const cue of FIRST) this.stock(world, cue);
    window.setTimeout(() => { if (this.world === world && this.ready()) for (const cue of TRICKS.has(world) ? [...LATER, 'special'] as const : LATER) this.stock(world, cue); }, 2500);
  }

  /** 世界の中なら、その世界の音に置き換えて true を返す */
  play(cue: WorldCue) {
    if (!this.world) return false;
    const now = performance.now();
    const pressed = [...this.last].some(([other, at]) => other !== 'hover' && other !== 'chapter' && now - at < SAME_PRESS_MS);
    const glance = cue === 'turn' && now - this.pressedAt > GLANCE.after, turned = now - (this.last.get('turn') ?? -Infinity);
    if (cue === 'select' && pressed || cue === 'hover' && turned < SAME_GLANCE_MS || glance && turned < GLANCE.rest) return true;
    this.sound(this.world, cue, glance ? GLANCE.level : 1);
    return true;
  }

  /** 彩蛋の音。場面の動きに合わせて、場面の側が鳴らす */
  egg(name: string, { level = 1, pan = 0, rate = 1, wait = 0, vary = 0.03 }: EggSound = {}) {
    const { world } = this, made = world && this.isEnabled() && !document.hidden ? this.ready() : null;
    if (!made) return;
    const { ctx, out } = made, asked = ctx.currentTime;
    this.load(world!, this.next(world!, `eggs/${name}`)).then(buffer => {
      if (this.world !== world || ctx.currentTime - asked > wait + 0.6) return;
      const source = ctx.createBufferSource(), gain = ctx.createGain(), side = ctx.createStereoPanner();
      source.buffer = buffer;
      source.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * vary);
      gain.gain.value = level;
      side.pan.value = pan;
      source.connect(gain).connect(side).connect(out);
      source.start(Math.max(ctx.currentTime, asked + wait));
    }).catch(() => { /* 音が出せない環境でも、動きは続ける */ });
  }

  /** 彩蛋の音は、はじめの 1 回が動きに遅れないよう、押される前に読んでおく */
  prepareEggs(names: readonly string[]) {
    if (this.world && this.isEnabled() && this.ready()) for (const name of names) this.stock(this.world, `eggs/${name}`);
  }

  /** ギターの弦を 1 本はじく。録音ではなく、その場で作る（弦と和音の組み合わせが多いため） */
  pluck(hz: number, force: number, pan: number) {
    const made = this.isEnabled() && !document.hidden ? this.ready() : null;
    if (!made || made.ctx.state !== 'running') return;
    const { ctx, out } = made;
    const source = ctx.createBufferSource(), gain = ctx.createGain(), side = ctx.createStereoPanner();
    source.buffer = stringTone(ctx, hz);
    gain.gain.value = 0.55 * force;
    side.pan.value = pan;
    source.connect(gain).connect(side).connect(out);
    source.start();
  }

  /** 出入りの音。どの世界にいるかに関わらず鳴らす。signal で、途中から静かに消せる */
  pass(place: Place, cue: 'enter' | 'arrive', level = 1, signal?: AbortSignal) {
    this.sound(place, cue, level * (PASSAGE_LEVEL[cue][place] ?? 1), signal);
  }

  /** 出入りの音は、押す前に読んでおかないと、絵に遅れる */
  prepare(place: Place) {
    if (!this.isEnabled() || !this.ready()) return;
    for (const cue of ['enter', 'arrive'] as const) if (!HUSHED.has(`${place}/${cue}`)) void this.load(place, cue);
  }

  /** 音の入・切や、曲の入・切が変わった */
  refresh() {
    if (!this.isEnabled() && this.out) {
      this.out.gain.setTargetAtTime(0, this.ctx!.currentTime, 0.02);
      this.out = undefined;
    }
    this.breathe();
  }

  /** 音の出口を、先に開いておく（lib/prepaint.ts）。はじめて開くときは、ブラウザが音の機器を調べ終わるまで、画面が 0.2 秒ほど止まる。はじめて押した瞬間に、つかえないようにするため。
   * 音を切っている人と表版でも開く（1 つ開いてあれば、ほかの所が開くときも、すぐに済む） */
  open() {
    if (typeof AudioContext !== 'undefined') this.ctx ??= new AudioContext();
  }

  /** 曲（WorldMusic）と分け合う。まだ操作していない人の画面では null */
  context() { return this.ready()?.ctx ?? null; }

  /** 音を出せる状態か。まだ操作していない人の画面では、開いてあっても使わない（溜まった音が、はじめて押したときに、まとめて鳴るため） */
  private ready() {
    if (typeof window === 'undefined' || navigator.userActivation?.hasBeenActive === false) return null;
    const Context = window.AudioContext;
    if (!Context) return null;
    const ctx = this.ctx ??= new Context();
    if (!this.out) {
      this.out = ctx.createGain();
      this.out.gain.value = LEVEL;
      this.out.connect(sfxOutlet(ctx));
    }
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
    return { ctx, out: this.out };
  }

  /** 何通りかある音なら、次の番のもの */
  private next(place: Place, file: File) {
    const key = `${place}/${file}`, at = this.turns.get(key) ?? 0;
    this.turns.set(key, at + 1);
    return take(file, at % (TAKES[key] ?? 1));
  }

  /** 鳴らす前に読んでおく。何通りかある音は、ぜんぶ */
  private stock(place: Place, file: File) {
    for (let at = 0; at < (TAKES[`${place}/${file}`] ?? 1); at++) void this.load(place, take(file, at));
  }

  private load(place: Place, file: File) {
    const key = `${place}/${file}`;
    let made = this.buffers.get(key);
    if (!made) {
      const { ctx } = this.ready()!;
      made = hasSound(place) ? fetch(assetUrl(`audio/worlds/${key}.mp3`)).then(answer => {
        if (!answer.ok) throw Error(`${key}: ${answer.status}`);
        return answer.arrayBuffer();
      }).then(data => ctx.decodeAudioData(data)) : Promise.reject(Error(`${place}: no sound yet`));
      // 通信が切れていただけなら、次に鳴らすときに読み直す
      made.catch(() => this.buffers.delete(key));
      this.buffers.set(key, made);
    }
    return made;
  }

  private sound(place: Place, cue: WorldCue, level = 1, signal?: AbortSignal) {
    if (!this.isEnabled() || document.hidden || HUSHED.has(`${place}/${cue}`)) return;
    const now = performance.now();
    if (now - (this.last.get(cue) ?? -Infinity) < REST_MS[cue]) return;
    if (UNPROMPTED.includes(cue) && this.ctx?.state !== 'running') return;
    const made = this.ready();
    if (!made) return;
    this.last.set(cue, now);
    const { ctx, out } = made;
    this.load(place, this.next(place, cue)).then(buffer => {
      // 読みこみに手間取ったら、押してからずっとあとに鳴らさない
      if (signal?.aborted || (performance.now() - now > 600 && cue !== 'enter' && cue !== 'arrive')) return;
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      // 同じ音が続いても機械的に聞こえないよう、よく鳴る音だけ、高さと大きさをわずかに散らす
      const often = cue === 'hover' || cue === 'select' || cue === 'turn';
      source.playbackRate.value = often ? 0.97 + Math.random() * 0.06 : 1;
      gain.gain.value = level * (often ? 0.88 + Math.random() * 0.12 : 1);
      source.connect(gain).connect(out);
      source.start();
      signal?.addEventListener('abort', () => {
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.28);
        source.stop(ctx.currentTime + 1.8);
      }, { once: true });
    }).catch(() => { /* 音が出せない環境でも、ページの操作は続ける */ });
  }

  /** 背景の音を、いまの状態（世界・音の入切・曲・タブ）に合わせる */
  private breathe() {
    const { world } = this;
    const asked = ++this.asked;
    if (!world || !this.isEnabled() || document.hidden) return this.stopAir();
    const level = this.musicPlays() ? AIR.under : AIR.alone;
    if (this.air) {
      this.air.gain.gain.setTargetAtTime(level, this.ctx!.currentTime, 0.8);
      return;
    }
    const made = this.ready();
    if (!made) return;
    const { ctx, out } = made;
    this.load(world, 'air').then(buffer => {
      if (asked !== this.asked || this.air) return;
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = AIR_EDGE;
      source.loopEnd = buffer.duration - AIR_EDGE;
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(level, ctx.currentTime, 1.6);
      source.connect(gain).connect(out);
      source.start(0, AIR_EDGE);
      this.air = { source, gain };
    }).catch(() => {});
  }

  private stopAir() {
    if (!this.air) return;
    const { source, gain } = this.air;
    this.air = undefined;
    const now = this.ctx!.currentTime;
    gain.gain.setTargetAtTime(0, now, 0.35);
    source.stop(now + 2.4);
  }
}
