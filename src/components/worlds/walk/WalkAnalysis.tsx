import { useState, type CSSProperties, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { WALK_WORDS } from '../../../content/world-words/walk';
import { useMedia } from '../../../hooks/useWide';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import { link, WIDE } from '../../../lib/walk/link';
import type { AnalysisProps } from '../props';
import { Stop, WalkTitle } from './WalkBits';

const ARTICLES = frontArticles('walk');

/** ゲーム分析：林の分かれ道の、路しるべ。1 枚の板が、1 本の記事を指している。選ぶと、横の看板に、双眼鏡をのぞくように、その絵が開く */
export const WalkAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], [now, setNow] = useState(link.article), wide = useMedia(WIDE), one = ARTICLES[now];
  // 縦に並ぶ版面では、看板が見えない所にあるので、そのまま記事を開く
  const pick = (i: number) => { link.article = i; if (i !== now) { soundFX.playTurn(); setNow(i); } if (!wide) onOpen(ARTICLES[i].id); };
  const aim = (i: number) => ({ onPointerEnter: () => { link.arm = i; }, onPointerLeave: () => { link.arm = -1; }, onFocus: () => { link.arm = i; }, onBlur: () => { link.arm = -1; } });
  const open = () => { carry(document.querySelector('.wk-photo img'), '.world-walk > div .card-3d-console > button > img', { ms: 820, className: 'wk-carried' }); onOpen(one.id); };
  return (
    <Stop id="analysis" n={3} className="wk-analysis">
      <div className="wk-head wk-plate" data-seat="crown"><WalkTitle>{t.title}</WalkTitle><p className="wk-lead">{t.lead}</p></div>
      <div className="wk-panel wk-plate" data-seat="photo">
        <button type="button" className="wk-photo" onClick={open} tabIndex={-1} aria-hidden="true"><img key={one.id} src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
        <article className="wk-gist">
          <p className="wk-kind">{one.game[locale]}</p>
          <h3>{phrase(one.title[locale])}</h3>
          <p className="wk-summary">{one.summary[locale]}</p>
          <p className="wk-ways"><button type="button" className="btn-3d-primary" onClick={open}>{WALK_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button><button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button></p>
        </article>
      </div>
      <div className="wk-post">
        <i data-seat="post" aria-hidden="true" />
        <ol aria-label={WALK_WORDS[locale].arms}>{ARTICLES.map((item, i) => <li key={item.id} data-seat={`arm-${i}`} style={{ '--n': i } as CSSProperties}><button type="button" className="wk-arm" {...aim(i)} aria-current={i === now || undefined} aria-label={`${item.game[locale]}：${item.title[locale]}`} onClick={() => pick(i)}><span>{item.game[locale]}</span></button></li>)}</ol>
      </div>
    </Stop>
  );
};
