import { useEffect, useEffectEvent, useState, type FC, type FormEvent } from 'react';
import type { OmoteCopy } from '../../content/omote/copy';
import { PASSWORD_LENGTH, isRabbitName } from '../../lib/omote';
import { judgeAfter } from '../../lib/omote-visitor';

/**
 * うさぎの名前の入力欄。見た目は 4 つのマス、実体は 1 つの入力欄にして、
 * 貼り付け・日本語入力・スマホのキーボードでもふつうに打てるようにする。
 * 正しい名前はその場で受け取り、ほかの名前は、打ち終えるのを待ってから判定する（lib/omote-visitor.ts の judgeAfter）。
 */
export const NameInput: FC<{
  t: OmoteCopy;
  solved: boolean;
  /** 訪問者が名乗った名前 */
  own: string;
  onSolve: () => void;
  /** 呼ばれた、別の名前 */
  onWrong: (name: string) => void;
  /** 空いているマスを × で縫う（続けて呼び間違えたとき。lib/miscall.ts） */
  sewn?: boolean;
}> = ({ t, solved, own, onSolve, onWrong, sewn }) => {
  const [value, setValue] = useState('');
  const [misses, setMisses] = useState(0);
  const [composing, setComposing] = useState(false);

  function check(text: string) {
    if (solved || !text.trim()) return;
    if (isRabbitName(text)) onSolve();
    else {
      setMisses(count => count + 1);
      setValue('');
      onWrong(text);
    }
  }

  /** 変換中の文字は、確定するまで判定しない */
  function change(text: string, converting: boolean) {
    setValue(text);
    setComposing(converting);
    if (!converting && [...text.trim()].length >= PASSWORD_LENGTH && isRabbitName(text)) onSolve();
  }

  const judge = useEffectEvent(() => check(value));
  const wait = solved || composing ? null : judgeAfter(value, own);
  useEffect(() => {
    if (wait === null) return;
    const timer = window.setTimeout(judge, wait);
    return () => window.clearTimeout(timer);
  }, [value, wait]);

  function submit(event: FormEvent) {
    event.preventDefault();
    check(value);
  }

  const letters = [...(solved ? 'SORA' : value.normalize('NFKC').toUpperCase())];

  return (
    <form onSubmit={submit} className="flex flex-col items-center gap-4">
      <div key={misses} className={`omote-name ${misses ? 'is-wrong' : ''}`} data-solved={solved} data-sewn={sewn && !letters.length}>
        {Array.from({ length: PASSWORD_LENGTH }, (_, i) => (
          <span key={i} aria-hidden="true" data-filled={Boolean(letters[i])}>{letters[i] ?? (sewn && !letters.length ? '×' : '')}</span>
        ))}
        <input
          value={value}
          onChange={event => change(event.target.value, composing)}
          onCompositionStart={() => { setComposing(true); }}
          onCompositionEnd={event => change(event.currentTarget.value, false)}
          autoFocus={misses > 0}
          aria-label={t.inputLabel}
          lang="en"
          autoComplete="off"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          disabled={solved}
        />
      </div>
      <button type="submit" disabled={solved || !value.trim()}
        className="h-9 px-5 text-xs font-mono tracking-wider btn-3d-secondary cursor-pointer disabled:opacity-40 disabled:cursor-default">
        {t.submit}
      </button>
    </form>
  );
};
