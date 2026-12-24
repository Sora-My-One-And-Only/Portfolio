import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { Locale } from '../content/interface-copy';
import type { WhisperPlace } from '../content/omote/whispers';
import { RABBIT } from '../content/omote/rabbit';
import { readBroken } from '../lib/broken-line';
import { director } from '../lib/director';
import { isCalm } from '../lib/omote';
import { readVisitor } from '../lib/omote-visitor';
import { pickWhisper } from '../lib/omote-whispers';
import { voicePace } from '../lib/voice-pace';
import type { Whisper } from './useWhisperIn';
import { useTabWatch } from './useTabWatch';
import { useTyping } from './useTyping';
import { onFreshStart } from '../lib/fresh-start';

/** 表紙で会話を進めている人の邪魔をしないよう、最後に触ってからこれだけ手が止まるまでは話しかけない */
const QUIET_MS = 15_000;
/** 言い終えてから次へ移るまで。長い台詞ほど、読む時間を長く取る */
const readingTime = (text: string) => Math.min(3800, 1300 + text.length * 45);

/** 前の話が消えてから、次の話を始めるまで。切り替わりがぶつからないようにする（styles/omote-voice.css の消える動きに合わせる） */
const SWAP_MS = 380;
/** 話している間は、ほかの異変を起こさない。1 つの台詞につき、これだけ静かにする */
const HUSH_PER_LINE_MS = 4000;

interface Speech { id: number; lines: Record<Locale, string[]>; index: number; calm: boolean; /** こわれ具合（lib/broken-line.ts） */ wear: number }

// 一度聞いた話は、ページを読み込み直すまで繰り返さない。謎解きに移ってもそのまま覚えておく。
const told = new Set<WhisperPlace>();
onFreshStart(() => { told.clear(); });
/** 間を空けずに話す場所。最後の問いと、そのあとの話は、聞き逃すと先へ進めなくなる */
const ALWAYS = new Set<WhisperPlace>(['ending', 'riddles']);

/**
 * うさぎのほうから話しかけてくる声。押さなくても順に進み、話し終えると消える。
 * 本文では画面の下に飛び出し（RabbitVoice）、表紙（onCover）では会話の枠の言葉と、しばらくのあいだ入れ替わる（RabbitTalk）。
 * gone の間は、うさぎがいないので、だれも話しかけない。wear は、いまの台詞のこわれ具合。
 * 手が止まったとき・別のタブから戻ってきたとき（useTabWatch）にも、向こうから話しかける。
 */
export function useRabbitVoice(locale: Locale, onCover: boolean, { gone, wear, onIdle }: { gone: boolean; wear: () => number; /** 手が止まった人に、声をかけた */ onIdle?: () => void }) {
  // 時間が経ってから話し始めるものもあるので、いつでも今の値を見られるようにしておく。
  const mood = useRef({ gone, wear });
  useEffect(() => { mood.current = { gone, wear }; });
  const [speech, setSpeech] = useState<Speech | null>(null);
  // 消えていくあいだも文字を残すため、開いているかどうかは別に持つ。
  const [open, setOpen] = useState(false);
  // 表紙と本文を行き来したら、前の場所の話は持ち越さない。文字は、消えていく間の分だけ残す。
  const [place, setPlace] = useState(onCover);
  if (place !== onCover) {
    setPlace(onCover);
    setOpen(false);
  }
  const count = useRef(0);
  const talking = useRef(false);
  /** 行動への返事を話している間に着いた場所。返事が終わってから、そこの話を始める */
  const replying = useRef(false);
  const waiting = useRef<WhisperPlace | null>(null);
  /** 前の話が消え始めた時刻。見えている間は Infinity */
  const shownAt = useRef(-Infinity);
  const starting = useRef(0);
  /** 最後に話し終えた時刻 */
  const endedAt = useRef(-Infinity);
  /** 話し終えたばかりで、まだ向こうから話しかけないほうがいいか（lib/voice-pace.ts） */
  const resting = () => performance.now() - endedAt.current < voicePace().gap;
  /** 表紙の会話に、最後に触った時刻 */
  const touchedAt = useRef(0);
  const hold = () => { touchedAt.current = performance.now(); };

  const { say: text, draft, slips } = readBroken(speech?.lines[locale][speech.index] ?? '', speech?.wear);
  const lineKey = `${speech?.id}:${speech?.index}`;
  const typing = useTyping(lineKey, text, draft, speech?.calm ?? false);

  /** 声をかけてはいけない場面か。うさぎがいないとき、問い詰めている間（Decay）、本文が溶けている間（Drips） */
  const silent = () => mood.current.gone || Boolean(document.querySelector('.omote-decay, .omote-drips'));

  /** clear なら、台詞をこわさない（聞き取れないと意味がなくなる話） */
  function speak(lines: Record<Locale, string[]>, clear = false) {
    if (silent()) return;
    talking.current = true;
    replying.current = false;
    director.hush(HUSH_PER_LINE_MS * lines[locale].length);
    window.clearTimeout(starting.current);
    const start = () => {
      shownAt.current = Infinity;
      setSpeech({ id: count.current++, lines, index: 0, calm: isCalm(), wear: clear ? 0 : mood.current.wear() });
      setOpen(true);
    };
    // まだ前の話が見えていたら、先に消してから始める。
    if (shownAt.current === Infinity) shownAt.current = performance.now();
    const wait = SWAP_MS - (performance.now() - shownAt.current);
    if (wait <= 0) return start();
    setOpen(false);
    starting.current = window.setTimeout(start, wait);
  }
  const say = (line: string) => speak({ ja: [line], zh: [line], en: [line] });
  function hush() {
    window.clearTimeout(starting.current);
    if (shownAt.current === Infinity) shownAt.current = performance.now();
    if (talking.current) endedAt.current = performance.now();
    talking.current = false;
    replying.current = false;
    waiting.current = null;
    setOpen(false);
  }
  const whisper: Whisper = place => {
    if (told.has(place)) return;
    if (replying.current) {
      waiting.current = place;
      return;
    }
    // 話さずに通った所は、覚えておかない。戻ってきたときに話せるようにする。
    if (!ALWAYS.has(place) && resting()) return;
    told.add(place);
    speak(pickWhisper(place, readVisitor().name));
  };
  /** 訪問者の行動に返事をする。interrupt でなければ、ほかの話や表紙の会話の途中では黙っている。返事をしたら true */
  function reply(lines: Record<Locale, string[]>, interrupt: boolean, clear = false) {
    const busy = talking.current || resting() || (onCover && performance.now() - touchedAt.current < QUIET_MS);
    if (silent() || (busy && !interrupt)) return false;
    speak(lines, clear);
    replying.current = true;
    return true;
  }

  /** 次の台詞へ移る。最後まで話していたら終わる */
  function next() {
    if (!speech) return;
    if (speech.index + 1 < speech.lines[locale].length) {
      setSpeech({ ...speech, index: speech.index + 1 });
      return;
    }
    const later = waiting.current;
    hush();
    if (later) whisper(later);
  }
  /** 待ちきれずに押された（表紙の枠だけ）。打っている途中なら全部見せ、見せ終えていたら次へ */
  const press = () => {
    if (!typing.done) typing.finish();
    else next();
  };

  useEffect(() => {
    hold();
    hush();
  }, [onCover]);

  useEffect(() => () => window.clearTimeout(starting.current), []);

  useEffect(() => {
    if (!open || !speech || !typing.done) return;
    const timer = window.setTimeout(next, readingTime(text));
    return () => window.clearTimeout(timer);
  }, [open, speech, typing.done, locale, text]);

  const idled = useEffectEvent(() => onIdle?.());
  useEffect(() => {
    const rabbit = RABBIT[locale];
    let idle = 0;
    let asked = false;
    const active = () => {
      window.clearTimeout(idle);
      // 何度も話しかけるとわずらわしいので、放置への声かけは 1 回だけ。
      if (!asked) idle = window.setTimeout(() => {
        if (talking.current || resting() || silent()) return;
        asked = true;
        say(rabbit.idle);
        idled();
      }, voicePace().idle);
    };
    active();
    const events = ['pointermove', 'pointerdown', 'keydown', 'scroll'] as const;
    events.forEach(name => window.addEventListener(name, active, { passive: true }));
    return () => {
      window.clearTimeout(idle);
      events.forEach(name => window.removeEventListener(name, active));
    };
  }, [locale]);

  // 話の途中で席を外した人には、その話の続きを聞かせる。
  useTabWatch(locale, lines => reply({ ja: lines('ja'), zh: lines('zh'), en: lines('en') }, false));

  return {
    open: speech ? open : undefined, text, slips, shown: typing.shown, lineKey,
    /** この話の台詞ぜんぶ。枠の大きさを、先に取っておくため */
    all: speech ? speech.lines[locale].map(line => readBroken(line).say) : [],
    say, whisper, reply, hush, hold, press,
  };
}
