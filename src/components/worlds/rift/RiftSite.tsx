import type { FC } from 'react';
import { RIFT_HALL } from '../../../lib/scene/rift-hall';
import '../../../styles/world-rift.css';
import '../../../styles/world-rift-sections.css';
import type { WorldSiteProps } from '../sites';
import { WorldHeader } from '../WorldHeader';
import { WorldShell } from '../WorldShell';
import { RiftAbout } from './RiftAbout';
import { RiftAnalysis } from './RiftAnalysis';
import { RiftBattle } from './RiftBattle';
import { RiftContact } from './RiftContact';
import { RiftCover } from './RiftCover';
import { RiftEnding } from './RiftEnding';
import { RIFT_CUT, RiftGate } from './RiftGate';
import { RiftWorks } from './RiftWorks';

/**
 * リーグ・オブ・レジェンドの世界。クライアントを開いてから勝つまでの、1 試合をたどる：
 * 表紙は青の陣地、プロフィールは召喚士の垂れ幕と Q・W・E・R のスキル、作品はチャンピオン選び、記事は読みこみ画面、
 * 連絡先は「試合が見つかりました」の承諾、お礼は勝利の画面。
 */
const RiftSite: FC<WorldSiteProps> = props => {
  const { nav, scroll, onLeave } = props;
  const { locale } = nav;
  return (
    <WorldShell {...props} id="rift" spec={RIFT_HALL} still={1.5} flows cut={RIFT_CUT} header={<><WorldHeader {...props} className="rf-header" /><RiftGate page={nav.page} /><RiftBattle locale={locale} /></>}>
      <RiftCover locale={locale} />
      <RiftAbout locale={locale} onOpenProfile={nav.openProfilePage} />
      <RiftWorks locale={locale} onOpen={nav.openSpecPage} onOpenList={nav.openWorksListPage} onOpenIdeas={nav.openIdeaBookPage} />
      <RiftAnalysis locale={locale} onOpen={nav.openAnalysisPage} />
      <RiftContact locale={locale} />
      <RiftEnding locale={locale} onTop={scroll.returnToTop} onLeave={onLeave} />
    </WorldShell>
  );
};

export default RiftSite;
