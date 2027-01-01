import { useEffect, useRef, useState, type CSSProperties, type FC, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { animate } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { allArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import type { Locale } from '../../../content/interface-copy';
import { RYZA_WORDS } from '../../../content/world-words/ryza';
import { useMedia } from '../../../hooks/useWide';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { shortGame } from '../../../lib/short-game';
import { WIDE } from '../../../lib/ryza/link';
import { soundFX } from '../../../lib/sound';
import { Leafer } from '../Leafer';
import type { AnalysisProps } from '../props';
import { useLeaves, type Leaves } from '../useLeaves';
import { InkTitle } from './RyzaBits';

const ARTICLES = allArticles('ryza'), /** 目次の 1 ページに並ぶ行（world-ryza-book.css とそろえる） */ ROWS = 6;

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** めくる紙を、縦に何枚に分けて曲げるか */
const STRIPS = 9, SLICES = Array.from({ length: STRIPS }, (_, i) => i);
/** 最後に開いていた記事。戻ったときに、同じ所を開いておく */
let last = 0;

/** 左のページ：選んだ記事 */
const Recipe: FC<{ locale: Locale; at: number; onOpen?: () => void; onAll?: () => void }> = ({ locale, at, onOpen, onAll }) => {
  const one = ARTICLES[at], live = !!onOpen, stay = live ? {} : { tabIndex: -1 };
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
/** 右のページ：題名と、目次。6 本ずつで、下の隅から、次のページへめくる。どの行にも、その記事の載っているページの番号 */
const Contents: FC<{ locale: Locale; at: number; onPick?: (i: number) => void; list?: Ref<HTMLOListElement>; keys?: (event: KeyboardEvent) => void; turn?: (page: number) => void }> = ({ locale, at, onPick, list, keys, turn = () => {} }) => {
  const t = ANALYSIS_COPY[locale], w = RYZA_WORDS[locale], page = Math.floor(at / ROWS), from = page * ROWS, leaves: Leaves = { page, pages: Math.ceil(ARTICLES.length / ROWS), from, to: from + ROWS, turn };
  return (
    <div className="rz-contents">
      {onPick ? <InkTitle>{t.title}</InkTitle> : <p className="rz-title"><span>{t.title}</span></p>}<p className="rz-lead">{t.lead}</p>
      <ol ref={list} start={from + 1} aria-label={w.book} onKeyDown={keys}>{ARTICLES.slice(from, leaves.to).map((item, k) => <li key={item.id}><button type="button" aria-current={from + k === at || undefined} onClick={() => onPick?.(from + k)}><span><b>{phrase(item.title[locale])}</b><small>{shortGame(item.game[locale])}</small></span><em aria-hidden="true">{(from + k) * 2 + 2}</em></button></li>)}</ol>
      <Leafer className="rz-turns" leaves={leaves} locale={locale} prev={<><ChevronLeft />{w.back}</>} next={<>{w.next}<ChevronRight /></>} />
      <span className="rz-folio" aria-hidden="true">{at * 2 + 3}</span>
    </div>
  );
};

/** ゲーム分析：開いたレシピの本。記事を選ぶと、紙が 1 枚、しなりながらめくれる */
export const RyzaAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const [now, setNow] = useState(last), [turn, setTurn] = useState<{ from: number; to: number; way: 1 | -1 } | null>(null), leaf = useRef<HTMLDivElement>(null), wide = useMedia(WIDE);
  // held は、キーで送った人の、めくる前に押していた所。めくっている間は inert になって、焦点が外れるので、あとで戻す（目次の行なら、いま選ばれている行へ）
  const held = useRef<HTMLElement | null>(null), go = (i: number) => { if (i === now || turn) return; last = i; soundFX.playTurn(); if (calm || !wide) { setNow(i); return; } const on = document.activeElement; held.current = on instanceof HTMLElement && on.closest('.rz-book') && on.matches(':focus-visible') ? on : null; setTurn({ from: now, to: i, way: i > now ? 1 : -1 }); };
  // 1 ページずつ縦に並ぶ版面では、左のページが見えない所にあるので、そのまま記事を開く
  const pick = (i: number) => { if (wide) { go(i); return; } last = i; setNow(i); onOpen(ARTICLES[i].id); };
  const { list, keys, turn: turnTo } = useLeaves<HTMLOListElement>(ARTICLES.length, ROWS, now, go);
  useEffect(() => { if (turn || !held.current) return; const back = held.current.isConnected && !list.current?.contains(held.current) ? held.current : list.current?.querySelector<HTMLElement>('[aria-current]'); held.current = null; back?.focus({ preventScroll: true }); }, [turn, list]);
  useEffect(() => {
    if (!turn || !leaf.current) return;
    const { style } = leaf.current, { way } = turn, play = animate(0, 1, { duration: 1.05, ease: [0.45, 0.03, 0.22, 1], onUpdate: t => { const k = way > 0 ? t : 1 - t, bend = Math.sin(t * Math.PI) * way; style.setProperty('--turn', `${(-180 * k).toFixed(2)}deg`); style.setProperty('--bend', `${(bend * 9.5).toFixed(2)}deg`); style.setProperty('--lean', `${(-bend * 30).toFixed(2)}deg`); style.setProperty('--dim', Math.abs(bend).toFixed(3)); }, onComplete: () => { setNow(turn.to); setTurn(null); } });
    return () => play.stop();
  }, [turn]);
  const open = () => { carry(document.querySelector('.rz-left .rz-plate img'), '.world-ryza > div .card-3d-console > button > img', { ms: 860, className: 'rz-carried' }); onOpen(ARTICLES[now].id); };
  // めくっている間：下の左ページ・下の右ページ・めくれる紙の表（はじめに見える面）と裏
  const [left, right, front, back] = turn ? (turn.way > 0 ? [turn.from, turn.to, turn.from, turn.to] : [turn.to, turn.from, turn.to, turn.from]) : [now, now, now, now];
  return (
    <section id="analysis" className="rz-analysis">
      <i className="rz-view" data-view="desk" aria-hidden="true" />
      <div className="rz-book" data-turning={turn ? '' : undefined}>
        <i className="rz-binding" aria-hidden="true" /><i className="rz-marker" aria-hidden="true" />
        <div className="rz-page rz-left" inert={!!turn}><Recipe key={left} locale={locale} at={left} onOpen={open} onAll={() => onOpen()} /></div>
        <div className="rz-page rz-right" inert={!!turn}><Contents locale={locale} at={right} onPick={pick} list={list} keys={keys} turn={turnTo} /></div>
        {turn && <div className="rz-leaf" ref={leaf} aria-hidden="true" inert>
          {SLICES.reduceRight<ReactNode>((inner, i) => <div className="rz-strip" style={{ '--i': i } as CSSProperties}><div className="rz-face rz-front"><div className="rz-page"><Contents locale={locale} at={front} /></div></div><div className="rz-face rz-back"><div className="rz-page"><Recipe locale={locale} at={back} /></div></div>{inner}</div>, null)}
        </div>}
      </div>
    </section>
  );
};
