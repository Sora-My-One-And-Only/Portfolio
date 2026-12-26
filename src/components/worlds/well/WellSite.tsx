import type { FC } from 'react';
import { WELL_CAVE } from '../../../lib/scene/well-cave';
import '../../../styles/world-well.css';
import '../../../styles/world-well-sections.css';
import type { WorldSiteProps } from '../sites';
import { WorldHeader } from '../WorldHeader';
import { WorldShell } from '../WorldShell';
import { EggBasket, EggCount } from './eggs';
import { WellAbout } from './WellAbout';
import { WellAnalysis } from './WellAnalysis';
import { WellContact } from './WellContact';
import { WellCover } from './WellCover';
import { WellEnding } from './WellEnding';
import { WellWorks } from './WellWorks';

/**
 * ANIMAL WELL の世界。1 章が 1 つの部屋で、読み進めると、井戸の下の部屋へ降りる。章の一覧は、入った部屋だけが埋まる地図。
 * プロフィールは道具の袋、作品は壁画、記事は棚の品物、連絡先は電話。暗がりに 5 つの卵が隠れている。ろうそくを青く燃やすと、見えない塗料の絵と、それを描いたうさぎが見える（WellSecrets）。最後は井戸の外で花火が上がる。
 */
const WellSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props;
  const { locale } = nav;
  return (
    <EggBasket>
      <WorldShell {...props} id="well" flows spec={WELL_CAVE} still={2.45} header={<WorldHeader {...props} className="wl-header" glyph={() => null}><EggCount /></WorldHeader>}>
        <WellCover locale={locale} />
        <WellAbout locale={locale} onOpenProfile={nav.openProfilePage} />
        <WellWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
        <WellAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
        <WellContact locale={locale} />
        <WellEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
      </WorldShell>
    </EggBasket>
  );
};

export default WellSite;
