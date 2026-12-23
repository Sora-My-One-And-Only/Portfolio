import { useRef, type FC, type ReactNode, type RefObject } from 'react';
import { OMOTE_COPY } from '../../content/omote/copy';
import type { Locale } from '../../content/interface-copy';
import type { useRabbitTalk } from '../../hooks/useRabbitTalk';
import type { useRabbitVoice } from '../../hooks/useRabbitVoice';
import { useTypingSound } from '../../hooks/useTypingSound';
import type { Mark } from '../../lib/marked-text';
import { OmoteRabbit } from './OmoteRabbit';
import { VisitorInput } from './VisitorInput';

/** 台詞の表示。█ は、別の字が見えかけてから黒く塗りつぶされる。marks の範囲は、書かれたあとに色が変わる */
const Spoken: FC<{ text: string; marks?: readonly Mark[] }> = ({ text, marks = [] }) => (
  <span aria-hidden="true">
    {[...text].map((letter, i) => (letter === '█' ? <i key={i} className="omote-erase" />
      : marks.some(([from, to]) => i >= from && i < to) ? <span key={i} className="omote-mark">{letter}</span> : letter))}
  </span>
);

/** うさぎと、話している言葉の枠。children は答えの入力欄（最後の問いに答えたあとだけ渡す） */
export const RabbitTalk: FC<{
  locale: Locale;
  talk: ReturnType<typeof useRabbitTalk>;
  /** 会話の途中で話しかけてくる声。話している間だけ、枠の言葉と入れ替わる */
  voice: ReturnType<typeof useRabbitVoice>;
  rabbitRef: RefObject<HTMLDivElement | null>;
  /** 本文が溶けている間だけ渡す。話し終えたら、答え直すボタンを出す */
  onAnswerAgain?: () => void;
  children?: ReactNode;
}> = ({ locale, talk, voice, rabbitRef, onAnswerAgain, children }) => {
  const boxRef = useRef<HTMLButtonElement>(null);
  const speaking = Boolean(voice.open);
  const { text, shown } = speaking ? voice : talk;
  const repeating = !speaking && talk.repeating;
  useTypingSound(shown, boxRef, repeating);
  const waitsForPress = !speaking && talk.waitsForPress;
  /** 話しかけられている最中に答えたら、その話は切り上げて会話に戻る */
  const answer = (reply: () => void) => {
    voice.hush();
    reply();
    boxRef.current?.focus({ preventScroll: true });
  };

  return (
    <div className="omote-rabbit-talk" onPointerDownCapture={voice.hold} onKeyDownCapture={voice.hold}>
      <OmoteRabbit rabbitRef={rabbitRef} />
      <button ref={boxRef} type="button" className="omote-talk" data-voice={speaking}
        onClick={speaking ? voice.press : talk.advance} aria-disabled={!speaking && !talk.pressable}>
        <span className="sr-only" aria-live={repeating ? 'off' : 'polite'}>{text.replace(/█+/g, '—')}</span>
        <Spoken key={speaking ? 'voice' : text} text={shown} marks={speaking ? undefined : talk.marks} />
        {waitsForPress && <span className="omote-next" aria-hidden="true">▼</span>}
      </button>
      {/* 選択肢や入力欄が出ても下の本文が動かないよう、高さを先に取っておく */}
      <div className="omote-talk-below">
        {talk.choices?.map(({ id, label }) => (
          <button key={id} type="button" className="h-10 px-5 text-sm btn-3d-secondary cursor-pointer"
            onClick={() => answer(() => talk.choose(id))}>{label}</button>
        ))}
        {talk.field && <VisitorInput key={talk.field} locale={locale} field={talk.field}
          onTell={value => answer(() => talk.tell(talk.field!, value))} />}
        {talk.canSkip && !talk.choices && !talk.field && (
          <button type="button" className="h-fit text-xs font-mono tracking-wider text-[var(--c-ink-3)] hover:text-[var(--c-ink)] cursor-pointer" onClick={() => answer(talk.skip)}>{OMOTE_COPY[locale].skip}</button>
        )}
        {onAnswerAgain && talk.over && (
          <button type="button" className="h-10 px-5 text-sm btn-3d-secondary cursor-pointer" onClick={onAnswerAgain}>{OMOTE_COPY[locale].answerAgain}</button>
        )}
        {talk.inputVisible && children}
      </div>
    </div>
  );
};
