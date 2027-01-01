import { useState, type CSSProperties, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { GTA6_WORDS } from '../../../content/world-words/gta6';
import { useMedia } from '../../../hooks/useWide';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { WIDE } from '../../../lib/gta6/link';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Board, Tile, Title, usePlace } from './Gta6Bits';

const ARTICLES = frontArticles('gta6');

/** 最後に見ていた記事 */
let last = 0;
const Post: FC<{ i: number; on: boolean; label: string; name: string; onPick: () => void }> = ({ i, on, label, name, onPick }) => <button type="button" className="vi-tile vi-post" style={usePlace(`post-${i}`)} data-tile={`post-${i}`} aria-current={on || undefined} aria-label={label} onClick={onPick}><img loading="lazy" decoding="async" src={assetUrl(ARTICLES[i].cover)} alt="" draggable={false} style={{ objectPosition: ARTICLES[i].focus }} /><b aria-hidden="true">{name}</b></button>;

/** ゲーム分析：記事の升と、1 台の電話。升を選ぶと、電話の画面が、上へ流れて、その記事で止まる */
export const Gta6Analysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], [now, setNow] = useState(last), wide = useMedia(WIDE);
  const open = (i: number) => { carry(document.querySelector(`.vi-feed article:nth-child(${i + 1}) img`), '.world-gta6 > div .card-3d-console > button > img', { ms: 860, className: 'vi-carried' }); onOpen(ARTICLES[i].id); };
  // 縦に並ぶ版面には、電話がないので、そのまま記事を開く
  const pick = (i: number) => { if (!wide) { onOpen(ARTICLES[i].id); return; } if (i === now) { open(i); return; } last = i; soundFX.playTurn(); setNow(i); };
  const head = <Tile id="reads" className="vi-wall vi-reads"><div><Title>{t.title}</Title><p className="vi-lead">{t.lead}</p></div><button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button></Tile>;
  return (
    <section id="analysis" className="vi-chapter vi-analysis">
      {!wide && head}
      <Board n={3}>
        {wide && head}
        <div role="group" aria-label={GTA6_WORDS[locale].posts}>{ARTICLES.map((one, i) => <Post key={one.id} i={i} on={wide && i === now} label={`${one.game[locale]}：${one.title[locale]}`} name={one.game[locale]} onPick={() => pick(i)} />)}</div>
        {wide && <Tile id="palms" className="vi-phone-tile">
          <div className="vi-phone"><div className="vi-screen"><div className="vi-feed" style={{ '--now': now } as CSSProperties}>
            {ARTICLES.map((one, i) => <article key={one.id} inert={i !== now} aria-hidden={i !== now || undefined}>
              <p className="vi-from">{one.game[locale]}</p>
              <button type="button" onClick={() => open(i)} tabIndex={-1} aria-hidden="true"><img loading="lazy" decoding="async" src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
              <h3>{phrase(one.title[locale])}</h3><p className="vi-summary">{one.summary[locale]}</p>
              <button type="button" className="btn-3d-primary" onClick={() => open(i)}>{GTA6_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button>
            </article>)}
          </div><i className="vi-dots" style={{ '--now': now, '--many': ARTICLES.length } as CSSProperties} aria-hidden="true" /></div></div>
        </Tile>}
      </Board>
    </section>
  );
};
