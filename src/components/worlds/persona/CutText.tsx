import { useEffect, useMemo, useState, type CSSProperties, type ElementType, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { cut, faceOf, jitter, prepare, slackOf, type Order } from '../../../lib/persona/letters';

const LATIN = /^[\u0020-\u024f]+$/;
const pieces = (text: string) => text.split(/( )|(?<=[a-z])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])/).filter(Boolean);
/** いちばん長いひと続きの字数。枠に収まる字の大きさを決めるのに使う */
export const longest = (text: string) => Math.max(...pieces(text).map(word => word.length));

/** 脅迫状の字の、紙と墨の組。はじめのものほど、よく使う */
const SCRAPS = ['white', 'black', 'white', 'red', 'black', 'white', 'black'] as const;

/**
 * 1 字ずつ、別の紙から切り抜いた題名。輪郭は、書体をその場で切り直した、まっすぐな辺だけの形。
 * ransom は、字ごとに小さな紙が付いた、脅迫状の貼り方。seed を変えると、同じ言葉でも、切り方と貼り方が変わる。
 * taper は、はじめの字と終わりの字の大きさの割合（奥から飛び出してくる言葉）
 */
export const CutText: FC<{ text: string; locale: Locale; as?: ElementType; className?: string; ransom?: boolean; seed?: number; quiet?: boolean; taper?: [number, number] }> = ({ text: said, locale, as: Tag = 'span', className = '', ransom = false, seed = 0, quiet = false, taper }) => {
  // 欧文の題名は、大文字だけにすると、背がそろって強くなる
  const text = locale === 'en' && !ransom ? said.toUpperCase() : said;
  const orders = useMemo<(Order | null)[]>(() => [...text].map((char, i) => (char.trim() ? { char, font: faceOf(char, i + seed, locale, !ransom), seed: seed + i } : null)), [text, locale, ransom, seed]);
  const key = `${text}|${locale}|${ransom}|${seed}`, [ready, setReady] = useState('');
  useEffect(() => {
    let live = true;
    // フォントや Canvas が使えない場合は、読める本文を残す。
    void prepare(orders.filter(one => one !== null), locale).then(() => { if (live) setReady(key); }).catch(() => {});
    return () => { live = false; };
  }, [orders, key, locale]);

  let at = -1;
  // 欧文は単語ごと（GSParticleStudio のような名前は、大文字の前でも）、和文と中文は 1 字ごとに、行を替えてよい
  const words = pieces(said).map(word => ({ latin: LATIN.test(word), letters: [...word].map(() => orders[++at]) }));
  return (
    <Tag className={`ps-cut ${className}`} data-ransom={ransom || undefined} data-ready={ready === key || undefined} data-quiet={quiet || undefined}>
      <span className={ready === key ? 'sr-only' : 'ps-plain'}>{said}</span>
      {ready === key && (
        <span aria-hidden="true">
          {words.map(({ latin, letters }, w) => (letters[0] ? <b key={w} data-latin={latin || undefined}>{letters.map((one, i) => one && <Letter key={i} order={one} ransom={ransom} n={one.seed - seed} size={taper && taper[0] + (taper[1] - taper[0]) * (one.seed - seed) / Math.max(1, orders.length - 1)} />)}</b> : <span key={w} className="ps-space"> </span>))}
        </span>
      )}
    </Tag>
  );
};

const Letter: FC<{ order: Order; ransom: boolean; n: number; size?: number }> = ({ order: { char, font, seed }, ransom, n, size }) => {
  const one = cut(char, font, seed, { slack: slackOf(char) }), em = (units: number) => `${(units / 100).toFixed(3)}em`, wild = (k: number) => jitter(seed * 1.7 + 3, k);
  const pad = ransom ? 11 : 0, [w, h] = [one.w + pad * 2, one.h + pad * 2];
  // 和文と中文は、升の余白を半分に詰める。欧文は、書体の送りのまま
  const side = ransom ? 0 : Math.max(-4, (one.step - one.w) * 0.22);
  const style = {
    '--n': n, '--r': `${(wild(1) * (ransom ? 7 : 4)).toFixed(2)}deg`, '--s': (1 + wild(2) * (ransom ? 0.1 : 0.07)).toFixed(3), '--y': em(wild(3) * (ransom ? 7 : 4)),
    fontSize: size && `${size.toFixed(3)}em`, width: em(w), height: em(h), marginTop: em(ransom ? (100 - h) / 2 : one.y), marginInline: em(side),
  } as CSSProperties;
  const scrap = SCRAPS[(n * 3 + Math.floor((wild(5) + 1) * 3.5)) % SCRAPS.length];
  const corners = ransom ? [[0, 0], [w * 0.55, -3], [w, 0], [w + 1, h * 0.5], [w, h], [w * 0.4, h + 2], [0, h]].map(([x, y], i) => `${(x + wild(i + 10) * 5).toFixed(1)} ${(y + wild(i + 20) * 5).toFixed(1)}`).join('L') : '';
  return (
    <i className="ps-l" style={style} data-scrap={ransom ? scrap : undefined}>
      <svg viewBox={`0 0 ${w.toFixed(1)} ${h.toFixed(1)}`}>
        {ransom ? <path className="ps-scrap" d={`M${corners}Z`} /> : <path className="ps-back" d={one.d} />}
        <path className="ps-face" d={one.d} transform={pad ? `translate(${pad} ${pad})` : undefined} />
      </svg>
    </i>
  );
};
