import { useEffect, useRef, useState, type CSSProperties, type FC, type ReactNode } from 'react';
import { animate } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../../content/game-analysis';
import type { Locale } from '../../../content/interface-copy';
import { RYZA_WORDS } from '../../../content/world-words/ryza';
import { useMedia } from '../../../hooks/useWide';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { WIDE } from '../../../lib/ryza/link';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { InkTitle } from './RyzaBits';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** めくる紙を、縦に何枚に分けて曲げるか */
const STRIPS = 9, SLICES = Array.from({ length: STRIPS }, (_, i) => i);
/** 最後に開いていた記事。戻ったときに、同じ所を開いておく */
let last = 0;

/** 左のページ：選んだ記事 */
const Recipe: FC<{ locale: Locale; at: number; onOpen?: () => void; onAll?: () => void }> = ({ locale, at, onOpen, onAll }) => {
  const one = GAME_ANALYSES[at], live = !!onOpen, stay = live ? {} : { tabIndex: -1 };
  return (
    <div className="rz-recipe">
      <button type="button" className="rz-plate" onClick={onOpen} tabIndex={-1} aria-hidden="true"><img src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
      <p className="rz-kind">{one.game[locale]}</p>
      <h3>{phrase(one.title[locale])}</h3>
      <p className="rz-gist">{one.summary[locale]}</p>
      <p className="rz-ways"><button type="button" className="btn-3d-primary" onClick={onOpen} {...stay}>{RYZA_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button><button type="button" className="btn-3d-secondary" onClick={onAll} {...stay}>{ANALYSIS_COPY[locale].readAll}</button></p>
      <span className="rz-folio" aria-hidden="true">{at * 2 + 2}</span>
    </div>
  );
};
/** 右のページ：題名と、12 本の目次 */
const Contents: FC<{ locale: Locale; at: number; onPick?: (i: number) => void }> = ({ locale, at, onPick }) => {
  const t = ANALYSIS_COPY[locale];
  return (
    <div className="rz-contents">
      {onPick ? <InkTitle>{t.title}</InkTitle> : <p className="rz-title"><span>{t.title}</span></p>}<p className="rz-lead">{t.lead}</p>
      <ol aria-label={RYZA_WORDS[locale].book}>{GAME_ANALYSES.map((item, i) => <li key={item.id}><button type="button" tabIndex={onPick ? 0 : -1} aria-current={i === at || undefined} aria-label={`${item.game[locale]}：${item.title[locale]}`} onClick={() => onPick?.(i)}><span>{item.game[locale]}</span></button></li>)}</ol>
      <span className="rz-folio" aria-hidden="true">{at * 2 + 3}</span>
    </div>
  );
};

/** ゲーム分析：開いたレシピの本。記事を選ぶと、紙が 1 枚、しなりながらめくれる */
export const RyzaAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const [now, setNow] = useState(last), [turn, setTurn] = useState<{ from: number; to: number; way: 1 | -1 } | null>(null), leaf = useRef<HTMLDivElement>(null), wide = useMedia(WIDE);
  // 1 ページずつ縦に並ぶ版面では、左のページが見えない所にあるので、そのまま記事を開く
  const pick = (i: number) => { if (!wide) { last = i; setNow(i); onOpen(GAME_ANALYSES[i].id); return; } if (i === now || turn) return; last = i; soundFX.playTurn(); if (calm) setNow(i); else setTurn({ from: now, to: i, way: i > now ? 1 : -1 }); };
  useEffect(() => {
    if (!turn || !leaf.current) return;
    const { style } = leaf.current, { way } = turn, play = animate(0, 1, { duration: 1.05, ease: [0.45, 0.03, 0.22, 1], onUpdate: t => { const k = way > 0 ? t : 1 - t, bend = Math.sin(t * Math.PI) * way; style.setProperty('--turn', `${(-180 * k).toFixed(2)}deg`); style.setProperty('--bend', `${(bend * 9.5).toFixed(2)}deg`); style.setProperty('--lean', `${(-bend * 30).toFixed(2)}deg`); style.setProperty('--dim', Math.abs(bend).toFixed(3)); }, onComplete: () => { setNow(turn.to); setTurn(null); } });
    return () => play.stop();
  }, [turn]);
  const open = () => { carry(document.querySelector('.rz-left .rz-plate img'), '.world-ryza > div .card-3d-console > button > img', { ms: 860, className: 'rz-carried' }); onOpen(GAME_ANALYSES[now].id); };
  // めくっている間：下の左ページ・下の右ページ・めくれる紙の表（はじめに見える面）と裏
  const [left, right, front, back] = turn ? (turn.way > 0 ? [turn.from, turn.to, turn.from, turn.to] : [turn.to, turn.from, turn.to, turn.from]) : [now, now, now, now];
  return (
    <section id="analysis" className="rz-analysis">
      <i className="rz-view" data-view="desk" aria-hidden="true" />
      <div className="rz-book" data-turning={turn ? '' : undefined}>
        <i className="rz-binding" aria-hidden="true" /><i className="rz-marker" aria-hidden="true" />
        <div className="rz-page rz-left" inert={!!turn}><Recipe key={left} locale={locale} at={left} onOpen={open} onAll={() => onOpen()} /></div>
        <div className="rz-page rz-right" inert={!!turn}><Contents locale={locale} at={right} onPick={pick} /></div>
        {turn && <div className="rz-leaf" ref={leaf} aria-hidden="true" inert>
          {SLICES.reduceRight<ReactNode>((inner, i) => <div className="rz-strip" style={{ '--i': i } as CSSProperties}><div className="rz-face rz-front"><div className="rz-page"><Contents locale={locale} at={front} /></div></div><div className="rz-face rz-back"><div className="rz-page"><Recipe locale={locale} at={back} /></div></div>{inner}</div>, null)}
        </div>}
      </div>
    </section>
  );
};
