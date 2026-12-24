import type { FC } from 'react';
import { PAIR_PATCHWORK } from '../../../lib/scene/pair-patchwork';
import '../../../styles/world-pair.css';
import '../../../styles/world-pair-sections.css';
import type { WorldSiteProps } from '../sites';
import { WorldHeader } from '../WorldHeader';
import { WorldShell } from '../WorldShell';
import { PairAbout } from './PairAbout';
import { PairAnalysis } from './PairAnalysis';
import { PairContact } from './PairContact';
import { PairCover } from './PairCover';
import { PairEnding } from './PairEnding';
import { PairWorks } from './PairWorks';

/**
 * It Takes Two の世界。画面はいつも 2 つに分かれていて、左右がそろって、はじめて 1 つになる。
 * 章の一覧は、読み進めるほど閉じていくファスナー。プロフィールは飛び出す絵本、作品は左右が逆向きに回る絵、
 * 記事はキルト、連絡先は糸でつながった 2 つのボタン、お礼で、離れていたハートが縫い合わさる。
 */
const PairSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props;
  const { locale } = nav;
  return (
    <WorldShell {...props} id="pair" spec={PAIR_PATCHWORK} still={1.5} header={<WorldHeader {...props} className="pr-header"><span className="pr-zip" aria-hidden="true"><i /></span></WorldHeader>}>
      <PairCover locale={locale} />
      <PairAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <PairWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={() => nav.openIdeaBookPage('main')} />
      <PairAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <PairContact locale={locale} />
      <PairEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};

export default PairSite;
