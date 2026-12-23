import { useContext, type FC } from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import { ANALYSIS_COPY } from '../../content/game-analysis';
import { useSurfaceWords } from '../../hooks/useSurfaceWords';
import { LampContext } from '../../lib/lamp';
import { LISTED_ARTICLES, OPEN_ARTICLES, listedArticle } from '../../lib/omote-sealed';
import { InkedText } from './Mosaic';
import { OmoteChapter } from './OmoteChapter';
import { RestlessWord } from './RestlessWord';
import type { ChapterProps } from './types';

const ARTICLES = Array.from({ length: LISTED_ARTICLES }, (_, index) => listedArticle(index));

/** 第 3 章：先頭の記事は全文、残りは題名をところどころ黒塗りにして、鍵をかける。名前を探している人の明かりが割れると、REPORT の R だけが、ときどき裏返ったり逆さになったりする */
export const OmoteAnalysis: FC<ChapterProps> = ({ locale, onOpen, onSealed, puzzle }) => {
  const a = ANALYSIS_COPY[locale];
  const { locked: status } = useSurfaceWords(locale);
  const dark = useContext(LampContext) === 'out';

  return (
    <OmoteChapter id="analysis" locale={locale} chapter={a.chapter} title={a.title}>
      <ul className="border-y border-[var(--c-rule)] divide-y divide-[var(--c-rule)]">
        {ARTICLES.map((article, idx) => {
          const open = idx < OPEN_ARTICLES;
          return (
            <li key={article.id} data-knocks data-shut={!open || undefined}
              onClick={open ? () => onOpen({ kind: 'article', index: idx }) : onSealed}
              className={`group py-5 flex flex-wrap sm:flex-nowrap items-center gap-x-5 gap-y-2 sm:gap-8 ${open ? 'cursor-pointer' : 'omote-row'}`}>
              <span className="font-mono text-xl sm:text-3xl tracking-[0.06em] flex shrink-0 w-full sm:w-auto">
                {puzzle && dark ? <RestlessWord restless="R" row={idx}>REPORT</RestlessWord> : 'REPORT'}
                <span className="ml-3 text-[var(--c-ink-3)]">0{idx + 1}</span>
              </span>
              <span className="flex-1 min-w-0">
                <h3 className="font-editorial text-base sm:text-lg font-semibold leading-snug group-hover:text-[var(--c-accent)] transition-colors"><InkedText>{article.title[locale]}</InkedText></h3>
                <span className="hidden sm:block mt-1 text-xs text-[var(--c-ink-3)]">{article.game[locale]}</span>
              </span>
              {/* 行全体のクリックと同じ動き（親に伝わる）。キーボードで選べるように、ボタンにしておく */}
              <button type="button" aria-label={open ? article.title[locale] : `REPORT 0${idx + 1} ${status}`}
                className={`shrink-0 inline-flex items-center gap-1.5 text-xs cursor-[inherit] ${open ? 'text-[var(--c-ink-3)] group-hover:text-[var(--c-accent)]' : 'text-[var(--c-accent)]'}`}>
                {open ? <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  : <span className="omote-lock"><span className="inline-flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" aria-hidden="true" /><span className="hidden sm:inline">{status}</span></span></span>}
              </button>
            </li>
          );
        })}
      </ul>
    </OmoteChapter>
  );
};
