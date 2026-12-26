import { useEffect, useRef, useState, type FC, type PointerEvent } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS } from '../../../content/profile';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { ASTRO_WORDS } from '../../../content/world-words/astro';
import { cue, deck, spot } from '../../../lib/stage/astro/deck';
import { soundFX } from '../../../lib/sound';
import type { AboutProps } from '../props';
import { AstroSecret } from './AstroSecret';

/** 線を引ききるまでの長さ（px） */
const FAR = 190;

/** プロフィール：右に星球がまるごと 1 つ。左に、自己紹介と、押しこめる 4 つの大きなキー。星球から垂れた線の先は、つかんで引っぱれる */
export const AstroAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  return (
    <section id="about" className="as-about">
      <i className="as-ball" data-seat aria-hidden="true" />
      <div className="as-about-words">
        <h2 className="as-title">{c.aboutTitle}</h2>
        <p className="as-lead">{c.aboutLead}</p>
        <dl className="as-facts">{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
        <ul className="as-keys">
          {PROFILE_TOPICS.map(topic => (
            <li key={topic}>
              <button type="button" onClick={() => onOpenProfile(topic)} onPointerEnter={event => { if (event.pointerType === 'mouse') cue('hop', 1); }}>
                <b>{t.cards[topic].title}</b><span>{t.cards[topic].lead}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <CableEnd label={ASTRO_WORDS[locale].acts.cable} />
      <AstroSecret id="cable" locale={locale} onAct={() => cable.pull()} />
    </section>
  );
};
const cable = { pull: () => {} };

/** 線の先。つかんで遠くまで引くと、星球の中から、線にぶら下がったロボットが出てくる。放すと、ばねで戻る */
const CableEnd: FC<{ label: string }> = ({ label }) => {
  const from = useRef<{ x: number; y: number } | null>(null);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const pull = (x: number, y: number) => {
    setOff({ x, y });
    deck.tug = deck.found.has('cable') ? 1 : Math.min(1, Math.hypot(x, y) / FAR);
    if (deck.tug >= 1) spot('cable');
  };
  const free = () => { from.current = null; setOff({ x: 0, y: 0 }); if (!deck.found.has('cable')) deck.tug = 0; };
  useEffect(() => { deck.tug = +deck.found.has('cable'); }, []);
  cable.pull = () => pull(FAR, 0);
  const down = (event: PointerEvent<HTMLElement>) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); from.current = { x: event.clientX, y: event.clientY }; soundFX.playBlip(300); };
  return <i className="as-tug" data-plug="1" data-keep data-held={from.current ? '' : undefined} title={label} style={{ translate: `${off.x}px ${off.y}px` }}
    onPointerDown={down} onPointerMove={event => { if (from.current) pull(event.clientX - from.current.x, event.clientY - from.current.y); }} onPointerUp={free} onPointerCancel={free} />;
};
