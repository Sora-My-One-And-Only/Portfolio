import type { FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { OMOTE_COPY } from '../../content/omote/copy';
import { RIDDLES } from '../../content/omote/riddles';

/** 「知りたい」と答えたあとの、ページの終わり。隠れた文字の場所を指す、4 つの謎を置いておく */
export const OmoteRiddles: FC<{ locale: Locale; onReturn: () => void }> = ({ locale, onReturn }) => {
  const { title, lines, order } = RIDDLES[locale];
  return (
    <div className="max-w-3xl mx-auto px-6 sm:px-12 py-14 card-3d-console">
      <h2 className="omote-ending-title font-editorial text-2xl sm:text-4xl font-semibold tracking-tight">{title}</h2>
      <ol className="mt-10 border-y border-[var(--c-rule)] divide-y divide-[var(--c-rule)] text-left">
        {lines.map((line, i) => (
          <li key={line} className="py-5 flex items-baseline gap-5">
            <span className="font-mono text-sm text-[var(--c-accent)]">{i + 1}</span>
            <span className="font-editorial text-base sm:text-lg leading-relaxed">{line}</span>
          </li>
        ))}
      </ol>
      <p className="mt-8 text-sm text-[var(--c-ink-2)]">{order}</p>
      <button type="button" className="mt-8 h-11 px-5 text-sm btn-3d-secondary cursor-pointer" onClick={onReturn}>{OMOTE_COPY[locale].goInput}</button>
    </div>
  );
};
