import type { FC } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { IDEA_BOOK_COPY } from '../../content/idea-book';
import { EDITORIAL_COPY } from '../../content/site-copy';

/** 作品の章の終わりに置く、作品一覧とアイデア帳への入口 */
export const WorksMore: FC<{ locale: Locale; className?: string; onOpenList: () => void; onOpenIdeas: () => void }> = ({ locale, className = '', onOpenList, onOpenIdeas }) => (
  <div className={`world-more ${className}`}>
    <button type="button" onClick={onOpenList}>{EDITORIAL_COPY[locale].viewAllWorks}<ArrowRight className="h-4 w-4 shrink-0" /></button>
    <button type="button" onClick={onOpenIdeas}>{IDEA_BOOK_COPY[locale].entry}<ArrowRight className="h-4 w-4 shrink-0" /></button>
  </div>
);
