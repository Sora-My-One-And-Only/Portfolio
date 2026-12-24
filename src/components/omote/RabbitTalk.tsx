import { useRef, type FC, type ReactNode, type RefObject } from 'react';
import { OMOTE_COPY } from '../../content/omote/copy';
import type { Locale } from '../../content/interface-copy';
import type { useRabbitTalk } from '../../hooks/useRabbitTalk';
import type { useRabbitVoice } from '../../hooks/useRabbitVoice';
import type { ShapeId } from '../../lib/pokes';
import { useTypingSound } from '../../hooks/useTypingSound';
import { Decay } from './Decay';
import { NightmareRabbit } from './NightmareRabbit';
import { OmoteRabbit } from './OmoteRabbit';
import { TalkLines } from './TalkLines';
import { VisitorInput } from './VisitorInput';

/** うさぎと、話している言葉の枠。children は答えの入力欄（最後の問いに答えたあとだけ渡す） */
export const RabbitTalk: FC<{
  locale: Locale;
  talk: ReturnType<typeof useRabbitTalk>;
  /** 会話の途中で話しかけてくる声。話している間だけ、枠の言葉と入れ替わる */
  voice: ReturnType<typeof useRabbitVoice>;
  rabbitRef: RefObject<HTMLDivElement | null>;
  /** 悪夢の間だけ渡す。うさぎが別のものになり、出だしを話し終えたら、目を閉じるボタンを出す */
  onCloseEyes?: () => void;
  /** 悪夢の外で、うさぎが少しの間だけ別のものになっている（hooks/useGlimpse.ts） */
  changed?: boolean;
  /** 続けて呼び間違えられて、まわりが汚れていく度合い（0〜1） */
  decay?: number;
  /** 悪夢から抜け出そうとした回数 */
  tries?: number;
  /** まだ何も起きていない、開いたばかりの表紙か */
  fresh?: boolean;
  /** うさぎも枠も、いなくなっている（lib/vacancy.ts）。場所だけは残す */
  gone?: boolean;
  /** うさぎが押された。どんな形になるかを返す（lib/pokes.ts） */
  onPoke: () => ShapeId;
  children?: ReactNode;
}> = ({ locale, talk, voice, rabbitRef, onCloseEyes, changed, decay = 0, tries = 0, fresh, gone, onPoke, children }) => {
  const boxRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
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
    // 左目の S は、自分で visibility を切り替えているので、invisible だけでは S だけが残って、答えが丸見えになる。
    <div ref={rootRef} className={`omote-rabbit-talk ${gone ? 'invisible opacity-0' : ''}`} inert={gone} onPointerDownCapture={voice.hold} onKeyDownCapture={voice.hold}>
      {decay > 0 && <Decay rage={decay} focusRef={rootRef} />}
      {onCloseEyes || changed ? <NightmareRabbit rabbitRef={rabbitRef} tries={changed ? 1 : tries} /> : <OmoteRabbit rabbitRef={rabbitRef} still={fresh} locale={locale} onPoke={onPoke} />}
      <button ref={boxRef} type="button" className="omote-talk" data-voice={speaking}
        onClick={speaking ? voice.press : talk.advance} aria-disabled={!speaking && !talk.pressable}>
        <span className="sr-only" aria-live={repeating ? 'off' : 'polite'}>{text.replace(/█+/g, '—')}</span>
        <TalkLines talk={talk} voice={voice} speaking={speaking} />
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
        {onCloseEyes && talk.over && (
          <button type="button" className="h-10 px-5 text-sm btn-3d-secondary cursor-pointer" onClick={onCloseEyes}>{OMOTE_COPY[locale].closeEyes}</button>
        )}
        {talk.inputVisible && children}
      </div>
    </div>
  );
};
