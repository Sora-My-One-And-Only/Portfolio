import { useState, type FC } from 'react';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import type { Locale } from '../../../content/interface-copy';
import { articleOtherWords } from '../../../content/omote/otherside';
import { assetUrl } from '../../../lib/asset-url';
import { listedArticle } from '../../../lib/omote-sealed';
import { ArticleBody } from '../../analysis/ArticleBody';
import { ImageCredit } from '../../analysis/ImageCredit';
import { ImageLightbox } from '../../common/ImageLightbox';
import { SubPageFrame } from '../../common/SubPageFrame';
import { TwoSides } from './TwoSides';

/** 記事のページ。里版と同じ全文を出し、ときどき、もうひとつの文章に入れ替わる（鍵のかかった記事は、1 階層目で止まるのでここには来ない） */
export const ArticleSheet: FC<{ index: number; locale: Locale; backLabel: string; onBack: () => void }> = ({ index, locale, backLabel, onBack }) => {
  const [zoomed, setZoomed] = useState<{ src: string; caption: string } | null>(null);
  const article = listedArticle(index);

  return (
    <TwoSides words={articleOtherWords(article, locale)} page={article.id}>
      <SubPageFrame backLabel={backLabel} onBack={onBack} tag={`REPORT 0${index + 1} // ${article.game[locale]}`} title={article.title[locale]}>
        <img src={assetUrl(article.fullCover ?? article.cover)} alt={article.game[locale]} className="omote-fades w-full aspect-[1920/620] object-cover border border-[var(--c-rule)]" />
        <ImageCredit game={article.coverGame ?? article.game} credit={article.credit} locale={locale} className="mt-2" />
        <div className="mt-12 max-w-3xl mx-auto grid gap-10">
          <ArticleBody article={article} locale={locale} onZoom={setZoomed} />
        </div>
        {zoomed && <ImageLightbox src={zoomed.src} caption={zoomed.caption} closeLabel={ANALYSIS_COPY[locale].closeZoom} onClose={() => setZoomed(null)} />}
      </SubPageFrame>
    </TwoSides>
  );
};
