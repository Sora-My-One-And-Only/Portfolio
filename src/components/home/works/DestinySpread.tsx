import type { CSSProperties, FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { DESTINY_NOTES } from '../../../content/artbook/works';
import { DESIGN_COPY, PLAY_COPY } from '../../../content/works/copy';
import type { ProjectSpec } from '../../../content/works/types';
import { Plate } from '../book/Plate';
import { Spread } from '../book/Spread';
import { useDeck } from './useDeck';
import { WorkActions } from './WorkActions';

/** DESTINY BREAKER：砂色の紙。世界の絵を見開きに通し、次の見開きに、手札とダイス、敵とボスを並べる */
export const DestinySpread: FC<{ project: ProjectSpec; locale: Locale; page: number; chapter: string; onOpen: () => void }> = ({ project, locale, page, chapter, onOpen }) => {
  const deck = useDeck(project, locale);
  const { cards, odds } = DESTINY_NOTES;
  return (
    <article className="bk-work bk-des" aria-labelledby="work-destiny">
      <Spread page={page} left={chapter} right={project.code} paper="sand" bleed>
        <header className="bk-des-title">
          <h3 id="work-destiny">DESTINY BREAKER</h3>
          <div>
            <p className="bk-lead">{project.summary[locale]}</p>
            <ul className="bk-facts">{project.metrics.map((m) => <li key={m.label.en}>{m.value[locale]}</li>)}</ul>
          </div>
        </header>
        <Plate name="des-world" className="bk-des-world" source={deck.from(4)} caption={DESTINY_NOTES.world[locale]} />
      </Spread>

      <Spread page={page + 2} left={chapter} right={project.code} paper="sand">
        <div className="bk-leaf">
          <h4>{cards.title[locale]}</h4>
          <ul className="bk-des-cards">
            {cards.items.map((it) => (
              <li key={it.plate}><Plate name={it.plate} source={deck.from(7)} caption={<><strong>{it.name[locale]}</strong>{it.note[locale]}</>} /></li>
            ))}
          </ul>
          <h4>{odds.title[locale]}</h4>
          <div className="bk-des-odds">
            <Plate name="des-dice" source={deck.from(8)} />
            <dl>
              {odds.items.map((it) => (
                <div key={it.rate} style={{ '--rate': `${it.rate}%` } as CSSProperties}>
                  <dt>{it.label[locale]}</dt>
                  <dd>{it.rate}<small>%</small></dd>
                </div>
              ))}
            </dl>
          </div>
          <h4>{DESIGN_COPY[locale].intent}</h4>
          <p className="bk-text">{project.designIntent[locale]}</p>
        </div>
        <div className="bk-leaf">
          <Plate name="des-boss" className="bk-top" source={deck.from(10)} caption={DESTINY_NOTES.boss[locale]} />
          <Plate name="des-foes" className="bk-des-foes" source={deck.from(10)} caption={DESTINY_NOTES.foes[locale]} />
          <h4>{PLAY_COPY[locale].role}</h4>
          <p className="bk-text">{project.role[locale]}</p>
          <WorkActions locale={locale} pages={deck.pages} onRead={() => deck.open()} onOpen={onOpen} />
        </div>
      </Spread>
      {deck.layer}
    </article>
  );
};
