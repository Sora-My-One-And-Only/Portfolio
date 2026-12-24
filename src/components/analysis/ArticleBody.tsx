import type { FC, Ref } from 'react';
import type { GameAnalysis } from '../../content/game-analysis';
import type { Locale } from '../../content/interface-copy';
import { assetUrl } from '../../lib/asset-url';
import { Say } from '../common/Say';
import { ImageCredit } from './ImageCredit';

/** 記事の本文（見出し・段落・図版）。里版の記事ページと、表版の公開中の記事で使う */
export const ArticleBody: FC<{
  article: GameAnalysis;
  locale: Locale;
  bodyRef?: Ref<HTMLDivElement>;
  /** 図版を押したとき（拡大表示を開く） */
  onZoom: (image: { src: string; caption: string }) => void;
}> = ({ article, locale, bodyRef, onZoom }) => (
  <div ref={bodyRef} data-body className="space-y-6">
    {article.blocks.map((block, idx) => {
      if (block.type === 'heading') {
        return (
          <h3 key={idx} className="pt-4 font-editorial text-xl sm:text-2xl font-semibold tracking-tight leading-snug text-[var(--c-ink)]">
            <Say id={`block-${idx}`}>{block.text[locale]}</Say>
          </h3>
        );
      }
      if (block.type === 'image') {
        const src = assetUrl(block.src);
        const caption = block.caption[locale];
        return (
          <figure key={idx} className="my-8 space-y-2.5">
            <button
              type="button"
              onClick={() => onZoom({ src, caption })}
              className="group block w-full overflow-hidden border border-[var(--c-rule)] bg-black/10 cursor-zoom-in text-left"
            >
              <img
                src={src}
                alt={caption}
                loading="lazy"
                className="w-full aspect-video object-cover group-hover:scale-[1.015] transition-transform duration-500"
              />
            </button>
            <figcaption className="text-xs sm:text-sm text-[var(--c-ink-3)] leading-relaxed">
              <Say id={`block-${idx}`}>{caption}</Say>
              <ImageCredit game={block.game ?? article.game} credit={article.credit} locale={locale} className="mt-1" />
            </figcaption>
          </figure>
        );
      }
      return (
        <p key={idx} className="text-[15px] sm:text-base leading-[1.9] text-[var(--c-ink-2)]"><Say id={`block-${idx}`}>{block.text[locale]}</Say></p>
      );
    })}
  </div>
);
