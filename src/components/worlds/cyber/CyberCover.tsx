import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { GAME_ANALYSES } from '../../../content/game-analysis';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { PROJECTS_DATA } from '../../../content/works';
import { WorldMark } from '../WorldMark';
import { CyberAds } from './CyberAds';
import { CyberGhost } from './CyberGhost';

const SEATS = ['ledge', 'step'] as const;

const WORDS = ['GAME', 'DESIGN', 'PORTFOLIO'];

/** 表紙：街を斜めに断ち切る黄色い板と、右の標志。下の帯には、作品と、分析したゲームの名前が流れる */
export const CyberCover: FC<{ locale: Locale }> = ({ locale }) => {
  const names = [...PROJECTS_DATA.map(project => project.title[locale]), ...GAME_ANALYSES.map(article => article.game[locale])];
  return (
    <section id="top" className="cy-cover">
      <h1 className="sr-only">Sora Studio</h1>
      <div className="cy-slab">
        <p className="cy-slab-words" aria-hidden="true">
          {WORDS.map(word => <span key={word} data-word={word}>{word}</span>)}
        </p>
        {/* 英語では、大きな題名と同じ言葉になるので出さない */}
        {locale !== 'en' && <p className="cy-slab-role">{EDITORIAL_COPY[locale].titleMain}</p>}
      </div>
      <WorldMark world="cyber" className="cy-cover-mark" />
      <div className="cy-ticker" aria-hidden="true">
        {/* 同じ並びを 2 つつなげて、切れ目なく流す */}
        <div>{[0, 1].map(copy => <p key={copy}>{names.map(name => <span key={name}>{name}</span>)}</p>)}</div>
      </div>
      <CyberGhost locale={locale} spots={SEATS} />
      <CyberAds locale={locale} room={0} />
    </section>
  );
};
