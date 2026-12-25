import { useEffect, useState } from 'react';
import { GATE_VOICE } from '../content/gate-voice';
import type { Locale } from '../content/interface-copy';
import { isCalm } from '../lib/omote';
import { read, write } from '../lib/reader-storage';
import { useTyping } from './useTyping';

/** 標志が見えてから、話し始めるまで */
const STARTS_MS = 1500;
/** 言い終えてから次へ移るまで。長い言葉ほど、読む時間を長く取る */
const readingTime = (text: string) => 1700 + text.length * 45;
/** 前の言葉が消えてから、次を書き始めるまで（styles/cover-voice.css の消える速さに合わせる） */
const SWAP_MS = 420;

/** このページを開いてから、もう話しかけたか。2 回目からは、どこかの世界から戻ってきた人 */
let greeted = false;

/** この端末で、これまでに何回言ったか。同じ言葉を続けて言わないよう、順に使う */
function next(list: 'back' | 'again') {
  const turn = Number(read(`gate-${list}`)) || 0;
  write(`gate-${list}`, String(turn + 1));
  return turn;
}

/** いま着いた人に話す言葉を選ぶ。言葉そのものでなく選び方を返すので、言語を替えても続きを話せる */
function choose(calm: boolean): (locale: Locale) => string[] {
  const met = read('gate-met') === '1';
  const kind = greeted ? 'back' : met ? 'again' : null;
  greeted = true;
  write('gate-met', '1');
  if (kind) {
    const turn = next(kind);
    return locale => [GATE_VOICE[locale][kind][turn % GATE_VOICE[locale][kind].length]];
  }
  return locale => {
    const { place, marks, galaxy } = GATE_VOICE[locale].welcome;
    // 動きを減らす設定では、標志は流れない
    return calm ? [place, galaxy] : [place, marks, galaxy];
  };
}

/**
 * 里版の入口で、うさぎが、着いた人に 1 度だけ話しかける。話し終えると、自分で消える。
 * ready は、標志がもう見えているか。hushed になったら（標志や銀河を押したら）、途中でもやめて、もう話さない。
 */
export function useGateVoice(locale: Locale, ready: boolean, hushed: boolean) {
  const [speech, setSpeech] = useState<{ lines: (locale: Locale) => string[]; calm: boolean } | null>(null);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const lines = speech?.lines(locale) ?? [];
  const text = lines[index] ?? '';
  const typing = useTyping(`${index}`, text, undefined, speech?.calm ?? false, !open);

  useEffect(() => {
    if (!ready || hushed || speech) return;
    const timer = window.setTimeout(() => {
      const calm = isCalm();
      setSpeech({ lines: choose(calm), calm });
      setOpen(true);
    }, STARTS_MS);
    return () => window.clearTimeout(timer);
  }, [ready, hushed, speech]);

  useEffect(() => {
    if (!speech || !open || !typing.done) return;
    const timer = window.setTimeout(() => setOpen(false), readingTime(text));
    return () => window.clearTimeout(timer);
  }, [speech, open, typing.done, text]);

  const more = index + 1 < lines.length;
  useEffect(() => {
    if (!speech || open || hushed || !more) return;
    const timer = window.setTimeout(() => { setIndex(index + 1); setOpen(true); }, SWAP_MS);
    return () => window.clearTimeout(timer);
  }, [speech, open, hushed, more, index]);

  return { text, shown: typing.shown, open: open && !hushed };
}
