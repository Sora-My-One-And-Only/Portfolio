import { useState, type CSSProperties, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { SUNDERPLATE_NOTES } from '../../../content/artbook/works';
import { DESIGN_COPY, PLAY_COPY } from '../../../content/works/copy';
import type { ProjectSpec } from '../../../content/works/types';
import { Plate } from '../book/Plate';
import { Spread } from '../book/Spread';
import { useDeck } from './useDeck';
import { WorkActions } from './WorkActions';

/** 表紙の絵の大きさ。引き線を、この目盛りで引く */
const W = 1560;
const H = 878;

/** SUNDERPLATE：黒い紙。騎士の体から引き線を出して、どこを傷つけると何が変わるかを書きこむ */
export const SunderplateSpread: FC<{ project: ProjectSpec; locale: Locale; page: number; chapter: string; onOpen: () => void }> = ({ project, locale, page, chapter, onOpen }) => {
  const deck = useDeck(project, locale);
  const { parts, steps } = SUNDERPLATE_NOTES;
  /** 指している部位 */
  const [part, setPart] = useState<number | null>(null);
  return (
    <article className="bk-work bk-sun" aria-labelledby="work-sunderplate">
      <Spread page={page} left={chapter} right={project.code} paper="black" bleed>
        <div className="bk-sun-art">
          <img src={project.image} width={W} height={H} alt="" loading="lazy" decoding="async" draggable={false} />
          <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            {parts.map(({ at, bar }, i) => (
              <g key={bar[2]} data-on={part === i || undefined}>
                <polyline pathLength={1} points={`${bar[0] * W / 100},${bar[2] * H / 100} ${bar[1] * W / 100},${bar[2] * H / 100} ${at[0] * W / 100},${at[1] * H / 100}`} />
                <circle cx={at[0] * W / 100} cy={at[1] * H / 100} r={6} />
              </g>
            ))}
          </svg>
          {parts.map(({ at }, i) => <span key={at[0]} aria-hidden="true" className="bk-sun-dot" style={{ left: `${at[0]}%`, top: `${at[1]}%` }}>{i + 1}</span>)}
        </div>
        <header className="bk-sun-title">
          <h3 id="work-sunderplate">SUNDERPLATE</h3>
          <p className="bk-lead">{project.summary[locale]}</p>
          <ul className="bk-facts">{project.metrics.map((m) => <li key={m.label.en}>{m.value[locale]}</li>)}</ul>
        </header>
        <ol className="bk-sun-parts">
          {parts.map(({ bar, name, note }, i) => (
            <li key={bar[2]} onMouseEnter={() => setPart(i)} onMouseLeave={() => setPart(null)}
              style={{ '--x': `${Math.min(bar[0], bar[1])}%`, '--w': `${Math.abs(bar[1] - bar[0])}%`, '--y': `${bar[2]}%` } as CSSProperties}>
              <strong>{name[locale]}</strong>
              <span>{note[locale]}</span>
            </li>
          ))}
        </ol>
      </Spread>

      <Spread page={page + 2} left={chapter} right={project.code} paper="black">
        <div className="bk-leaf">
          <Plate name="sun-screen" className="bk-top" source={deck.from(5)} caption={SUNDERPLATE_NOTES.screen[locale]} />
          <h4>{DESIGN_COPY[locale].intent}</h4>
          <p className="bk-text">{project.designIntent[locale]}</p>
          <h4>{PLAY_COPY[locale].role}</h4>
          <p className="bk-text">{project.role[locale]}</p>
        </div>
        <div className="bk-leaf">
          <Plate name="sun-arena" className="bk-top" source={deck.from(4)} caption={SUNDERPLATE_NOTES.arena[locale]} />
          <h4>{steps.title[locale]}</h4>
          <ol className="bk-sun-steps">
            {steps.items.map((it, i) => (
              <li key={it.plate}><Plate name={it.plate} source={deck.from(3)} caption={<><b>{i + 1}</b>{it.note[locale]}</>} /></li>
            ))}
          </ol>
          <WorkActions locale={locale} pages={deck.pages} onRead={() => deck.open()} onOpen={onOpen} />
        </div>
      </Spread>
      {deck.layer}
    </article>
  );
};
