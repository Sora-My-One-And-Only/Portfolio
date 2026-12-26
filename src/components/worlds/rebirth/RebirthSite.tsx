import type { FC } from 'react';
import { REBIRTH_STREAM } from '../../../lib/scene/rebirth-stream';
import '../../../styles/world-rebirth.css';
import '../../../styles/world-rebirth-sections.css';
import type { WorldSiteProps } from '../sites';
import { WorldHeader } from '../WorldHeader';
import { WorldShell } from '../WorldShell';
import { RebirthAbout } from './RebirthAbout';
import { RebirthAnalysis } from './RebirthAnalysis';
import { RebirthContact } from './RebirthContact';
import { RebirthCover } from './RebirthCover';
import { RebirthEnding } from './RebirthEnding';
import { RebirthWorks } from './RebirthWorks';

/**
 * ファイナルファンタジー VII の世界。白い空から、隕石の赤い空まで、星の命の流れをたどって下りていく。
 * 章の一覧は、つながった穴にはめたマテリア。プロフィールはリメイク風のメニュー、作品はマテリアから広がる絵、
 * 記事はカードゲームの盤、連絡先は会話の字幕と選択肢、お礼は隕石へ昇る緑の光。
 */
const RebirthSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props;
  const { locale } = nav;
  return (
    <WorldShell {...props} id="rebirth" spec={REBIRTH_STREAM} still={1.2} flows header={<WorldHeader {...props} className="rb-header" glyph={i => <b className="rb-orb" data-kind={i} />} />}>
      <RebirthCover locale={locale} />
      <RebirthAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <RebirthWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <RebirthAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <RebirthContact locale={locale} />
      <RebirthEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};

export default RebirthSite;
