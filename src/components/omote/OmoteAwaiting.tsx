import type { FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { OMOTE_COPY } from '../../content/omote/copy';

/** 「知りたい」と答えたあとの、ページの終わり。手がかりは表紙のうさぎが話すので、ここでは戻る道だけを残す */
export const OmoteAwaiting: FC<{ locale: Locale; onReturn: () => void }> = ({ locale, onReturn }) => (
  <div className="max-w-3xl mx-auto px-6 sm:px-12 py-14 card-3d-console">
    <p className="omote-ending-title font-editorial text-2xl sm:text-4xl font-semibold tracking-tight">{OMOTE_COPY[locale].awaiting}</p>
    <button type="button" className="mt-8 h-11 px-5 text-sm btn-3d-secondary cursor-pointer" onClick={onReturn}>{OMOTE_COPY[locale].goInput}</button>
  </div>
);
