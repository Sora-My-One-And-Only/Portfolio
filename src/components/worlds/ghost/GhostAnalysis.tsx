import { useEffect, useMemo, useRef, type CSSProperties, type FC } from 'react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { GHOST_WORDS } from '../../../content/world-words/ghost';
import { useGlide } from '../../../hooks/useGlide';
import { assetUrl } from '../../../lib/asset-url';
import { hang } from '../../../lib/ghost/hang';
import { brush, type Dot } from '../../../lib/ghost/ink';
import { hasRead } from '../../../lib/ghost/read';
import { upright } from '../../../lib/ghost/upright';
import { shortGame } from '../../../lib/short-game';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { GhostInk } from './GhostInk';
import { GhostTitle } from './GhostTitle';
import { GhostWords } from './GhostWords';

const ARTICLES = frontArticles('ghost');

/** 縄のたるみ。u は左から何割か */
const sag = (u: number) => 1 - (2 * u - 1) ** 2;

/** 最後に開いていた所。記事から戻ったときに、同じ場面を広げておく */
let last = 0;

/**
 * ゲーム分析：縄に下がった名札と、その下の絵巻。絵巻は、詞（題名）と絵が交互に続く 1 枚の長い紙で、両端の軸に巻き取られていく。
 * 日本語と中国語は、絵巻と同じに、右から左へ読み進む。読んだ記事の名前は、筆で消してある
 */
export const GhostAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], words = GHOST_WORDS[locale], many = ARTICLES.length, back = locale !== 'en';
  // 並びは、左から何番目か。右から読むときは、番号を裏返す
  const list = useMemo(() => (back ? [...ARTICLES].reverse() : ARTICLES), [back]);
  const at = (i: number) => (back ? many - 1 - i : i);
  const paper = useRef<HTMLDivElement>(null), rope = useRef<HTMLUListElement>(null);
  const glide = useGlide({ count: many, start: at(last), unit: () => (paper.current?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 900, spring: { stiffness: 96, damping: 20, mass: 1.2 }, flick: 0.2, onTurn: i => { last = at(i); soundFX.playTurn(); } });

  useEffect(() => {
    const put = (v: number) => paper.current?.closest<HTMLElement>('.gh-emaki')!.style.setProperty('--at', v.toFixed(4));
    put(glide.at.get());
    return glide.at.on('change', put);
  }, [glide.at, list]);
  useEffect(() => hang([...rope.current!.querySelectorAll<HTMLElement>('button')]), [list]);
  useEffect(() => {
    const row = rope.current!, box = row.parentElement!, strip = row.children[glide.index] as HTMLElement;
    if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: strip.offsetLeft + strip.offsetWidth / 2 - box.clientWidth / 2, behavior: 'smooth' });
  }, [glide.index, list]);

  return (
    <section id="analysis" className="gh-analysis">
      <header className="gh-head">
        <GhostTitle text={t.title} locale={locale} />
        <p className="gh-lead">{t.lead}</p>
        <button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button>
      </header>
      <div className="gh-hung">
        <GhostInk className="gh-rope" ms={700} draw={(ctx, w, h) => brush(ctx, { path: Array.from({ length: 13 }, (_, i): Dot => [w * i / 12, 6 + (h - 14) * sag(i / 12), 1]), wide: 6, dry: 0.4, seed: 5 })} />
        <ul ref={rope}>
          {list.map((one, i) => (
            <li key={one.id} style={{ '--sag': sag((i + 0.5) / many) } as CSSProperties}>
              <button type="button" aria-current={i === glide.index || undefined} onClick={() => (i === glide.index ? onOpen(one.id) : glide.go(i))}>
                <span>{upright(shortGame(one.game[locale]))}</span>
                {hasRead(one.id) && <GhostInk className="gh-struck" ms={500} draw={(ctx, w, h) => brush(ctx, { path: [[w * 0.66, h * 0.05, 0.7], [w * 0.5, h * 0.4, 1], [w * 0.42, h * 0.94, 0.7]], wide: w * 0.17, dry: 0.8, seed: i + 2 })} />}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="gh-emaki" {...glide.bind} role="group" aria-label={t.title} style={{ '--n': many - 1 } as CSSProperties}>
        <i className="gh-spool" aria-hidden="true" />
        <div className="gh-emaki-window">
          <div className="gh-emaki-paper" ref={paper}>
            {list.map((one, i) => (
              <article key={one.id} data-here={i === glide.index || undefined} inert={i !== glide.index}>
                <div className="gh-kotoba"><small>{upright(one.game[locale])}</small><h3><GhostWords text={one.title[locale]} /></h3><button type="button" className="gh-go" onClick={() => onOpen(one.id)}>{words.read}</button></div>
                <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(one.id)}><img src={assetUrl(one.cover)} alt="" width={1920} height={620} loading="lazy" draggable={false} /></button>
              </article>
            ))}
          </div>
        </div>
        <i className="gh-spool" aria-hidden="true" />
      </div>
    </section>
  );
};
