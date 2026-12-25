import type { FC } from 'react';
import { OUTER_WORLD } from '../../../lib/stage/outer/world';
import '../../../styles/world-outer.css';
import '../../../styles/world-outer-sections.css';
import '../../../styles/world-outer-eggs.css';
import type { WorldSiteProps } from '../sites';
import { WorldHeader } from '../WorldHeader';
import { WorldShell } from '../WorldShell';
import { LoopClock } from './LoopClock';
import { OuterAbout } from './OuterAbout';
import { OuterAnalysis } from './OuterAnalysis';
import { OuterContact } from './OuterContact';
import { OuterCover } from './OuterCover';
import { OuterEnding } from './OuterEnding';
import { OuterWorks } from './OuterWorks';
import { CHAPTER_STARS } from './stars';

/**
 * Outer Wilds の世界。たき火のある小さな星から飛び立ち、章ごとに別の星のそばを通る（景色は lib/stage/outer）。
 * 自己紹介は信号探知機、作品は太陽を回る星、記事は線でつながる航行記録、連絡先は旅の海図。最後は太陽が爆発して、また初めに戻れる。
 */
const OuterSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props;
  const { locale } = nav;
  return (
    <WorldShell {...props} id="outer" spec={OUTER_WORLD} still={1.6} flows header={<WorldHeader {...props} className="ow-header" glyph={i => <img src={CHAPTER_STARS[i]} alt="" />}><LoopClock locale={locale} /></WorldHeader>}>
      <OuterCover locale={locale} />
      <OuterAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <OuterWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <OuterAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <OuterContact locale={locale} />
      <OuterEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};

export default OuterSite;
