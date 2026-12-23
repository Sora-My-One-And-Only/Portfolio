import { useEffect, useRef, useState, type FC, type FormEvent } from 'react';
import type { Locale } from '../../content/interface-copy';
import { VISITOR_TALK } from '../../content/omote/visitor';
import { guestbookOpen } from '../../lib/guestbook';
import { VISITOR_LIMIT, type VisitorField } from '../../lib/omote-visitor';

/** 名前や会社名を尋ねられたときの入力欄。答えずに進むこともできる */
export const VisitorInput: FC<{
  locale: Locale;
  field: VisitorField;
  onTell: (value: string) => void;
}> = ({ locale, field, onTell }) => {
  const t = VISITOR_TALK[locale];
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // スマホでは、いきなりキーボードが出て会話が隠れないように、自分で触れてもらう。
  useEffect(() => {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) inputRef.current?.focus({ preventScroll: true });
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (value.trim()) onTell(value);
  }

  return (
    <form onSubmit={submit} className="w-full flex flex-wrap items-center justify-center gap-2.5">
      <input ref={inputRef} value={value} onChange={event => setValue(event.target.value)} maxLength={VISITOR_LIMIT[field]}
        aria-label={t.label[field]} placeholder={t.label[field]} autoComplete={field === 'name' ? 'name' : 'organization'} enterKeyHint="done"
        // 16px 未満だと、iOS が入力時に画面を拡大するため。
        className="h-10 w-full sm:w-64 px-3 text-base bg-[var(--c-surface)] border border-[var(--c-ink-3)] text-[var(--c-ink)] placeholder:text-[var(--c-ink-3)] focus:outline-none focus:border-[var(--c-accent)]" />
      <button type="submit" disabled={!value.trim()} className="h-10 px-5 text-sm btn-3d-primary cursor-pointer disabled:opacity-40 disabled:cursor-default">{t.submit}</button>
      <button type="button" className="h-10 px-4 text-sm btn-3d-secondary cursor-pointer" onClick={() => onTell('')}>{t.decline}</button>
      <p className="w-full max-w-md text-center text-xs leading-relaxed text-[var(--c-ink-3)]">{guestbookOpen ? t.note.sent : t.note.kept}</p>
    </form>
  );
};
