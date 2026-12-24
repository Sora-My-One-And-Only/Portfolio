import { useRef, useState, type FC, type FormEvent } from 'react';
import type { OmoteCopy } from '../../content/omote/copy';
import { PASSWORD_LENGTH, isRabbitName } from '../../lib/omote';

/**
 * うさぎの名前の入力欄。見た目は 4 つのマス、実体は 1 つの入力欄にして、
 * 貼り付け・日本語入力・スマホのキーボードでもふつうに打てるようにする。
 */
export const NameInput: FC<{
  t: OmoteCopy;
  solved: boolean;
  onSolve: () => void;
  /** 呼ばれた、別の名前 */
  onWrong: (name: string) => void;
  /** 空いているマスを × で縫う（続けて呼び間違えたとき。lib/miscall.ts） */
  sewn?: boolean;
}> = ({ t, solved, onSolve, onWrong, sewn }) => {
  const [value, setValue] = useState('');
  const [misses, setMisses] = useState(0);
  const composing = useRef(false);

  function check(text: string) {
    if (solved || !text.trim()) return;
    if (isRabbitName(text)) onSolve();
    else {
      setMisses(count => count + 1);
      setValue('');
      onWrong(text);
    }
  }

  function change(text: string) {
    setValue(text);
    // 変換中の文字は確定するまで判定しない。
    if (!composing.current && [...text.trim()].length >= PASSWORD_LENGTH) check(text);
  }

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
          onChange={event => change(event.target.value)}
          onCompositionStart={() => { composing.current = true; }}
          onCompositionEnd={event => { composing.current = false; change(event.currentTarget.value); }}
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
