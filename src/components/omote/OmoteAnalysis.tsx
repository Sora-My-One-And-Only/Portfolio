import { useContext, type FC } from 'react';
import { ArrowRight, Eye, Lock } from 'lucide-react';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../content/game-analysis';
import { OTHER_ARTICLES } from '../../content/omote/otherside/articles';
import { useSurfaceWords } from '../../hooks/useSurfaceWords';
import { LampContext } from '../../lib/lamp';
import { LISTED_ARTICLES, OPEN_ARTICLES, listedArticle } from '../../lib/omote-sealed';
import { scarred } from '../../lib/scars';
import { StainContext } from '../../lib/stains';
import { TurnedContext } from '../../lib/turned';
import { InkedText, SpilledText } from './Mosaic';
import { OmoteChapter } from './OmoteChapter';
import { RestlessWord } from './RestlessWord';
import { TurnedText } from './TurnedText';
import type { ChapterProps } from './types';

const ARTICLES = Array.from({ length: LISTED_ARTICLES }, (_, index) => listedArticle(index));

/** 第 3 章：先頭の記事は全文、残りには鍵をかける。読んで戻ってきた記事は、題名が「もうひとつの文章」に変わり、矢印が目になる。触れるか、明かりが割れると、題名がところどころ塗りつぶされる。REPORT の R だけが、はじめから、ごくたまに裏返ったり逆さになったりし、割れたあとは何度も起きる */
export const OmoteAnalysis: FC<ChapterProps> = ({ locale, onOpen, onSealed }) => {
  const a = ANALYSIS_COPY[locale];
  const { locked: status } = useSurfaceWords(locale);
  const dark = useContext(LampContext) === 'out';
  const stains = useContext(StainContext);
  const turned = useContext(TurnedContext);

  return (
    <OmoteChapter id="analysis" locale={locale} chapter={a.chapter} title={a.title}>
      <ul className="border-y border-[var(--c-rule)] divide-y divide-[var(--c-rule)]">
        {ARTICLES.map((article, idx) => {
          const open = idx < OPEN_ARTICLES;
          const { title, game } = GAME_ANALYSES[idx];
          const stained = stains.has(article.id);
          /** 触れるまでは、そのまま読める。触れると墨が広がり、割れたあとは、はじめから塗ってある */
          const veil = (text: string, masked: string) => (dark ? <InkedText>{masked}</InkedText>
            : stained ? <SpilledText text={text} masked={masked} /> : text);
          return (
            <li key={article.id} data-knocks data-shut={open ? undefined : article.id} data-stained={(!open && (dark || stained)) || undefined}
              onClick={open ? () => onOpen({ kind: 'article', index: idx }) : onSealed}
              className={`group flex flex-wrap sm:flex-nowrap items-center gap-x-5 gap-y-0.5 sm:gap-8 ${open ? 'cursor-pointer' : 'omote-row'}`}>
              <span className="font-mono text-lg sm:text-3xl lg:text-4xl tracking-[0.06em] flex shrink-0 w-full sm:w-auto">
                <RestlessWord key={String(dark)} restless="R" row={idx} rare={!dark}>REPORT</RestlessWord>
                <span className="ml-3 text-[var(--c-ink-3)]">0{idx + 1}</span>
              </span>
              <span className="omote-article flex-1 min-w-0">
                <h3 className="font-editorial text-base sm:text-lg lg:text-xl font-semibold leading-snug group-hover:text-[var(--c-accent)] transition-colors">{open
                  ? <TurnedText id={article.id} now={OTHER_ARTICLES[article.id]?.title[locale] ?? title[locale]}>{title[locale]}</TurnedText>
                  : veil(scarred(title[locale], article.id), article.title[locale])}</h3>
                <span className="hidden sm:block mt-1 text-xs text-[var(--c-ink-3)]">{veil(game[locale], article.game[locale])}</span>
              </span>
              {/* 行全体のクリックと同じ動き（親に伝わる）。キーボードで選べるように、ボタンにしておく */}
              <button type="button" aria-label={open ? article.title[locale] : `REPORT 0${idx + 1} ${status}`}
                className={`shrink-0 inline-flex items-center gap-1.5 text-xs cursor-[inherit] ${open ? 'text-[var(--c-ink-3)] group-hover:text-[var(--c-accent)]' : 'text-[var(--c-accent)]'}`}>
                {open ? (turned.has(article.id) ? <Eye className="w-4 h-4 text-[var(--c-accent)]" aria-hidden="true" /> : <ArrowRight className="w-4 h-4" aria-hidden="true" />)
                  : <span className="omote-lock"><span className="inline-flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" aria-hidden="true" /><span className="hidden sm:inline">{status}</span></span></span>}
              </button>
            </li>
          );
        })}
      </ul>
    </OmoteChapter>
  );
};
