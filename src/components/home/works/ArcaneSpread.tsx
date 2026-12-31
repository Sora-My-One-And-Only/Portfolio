import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { ARCANE_NOTES } from '../../../content/artbook/works';
import { DESIGN_COPY, PLAY_COPY } from '../../../content/works/copy';
import type { ProjectSpec } from '../../../content/works/types';
import { Plate } from '../book/Plate';
import { Spread } from '../book/Spread';
import { useDeck } from './useDeck';
import { WorkActions } from './WorkActions';

/** 「L1 + △ → □ → ○」を、押すボタンの並びにする */
const keysOf = (input: string) => input.split(/\s*[+→]\s*/);

/** ARCANE CHRONICLE：見開きいっぱいの表紙の絵と、詠唱の 3 段階・4 つの属性・戦闘画面 */
export const ArcaneSpread: FC<{ project: ProjectSpec; locale: Locale; page: number; chapter: string; onOpen: () => void }> = ({ project, locale, page, chapter, onOpen }) => {
  const deck = useDeck(project, locale);
  const { stages, elements } = ARCANE_NOTES;
  return (
    <article className="bk-work bk-arc" aria-labelledby="work-arcane">
      <Spread page={page} left={chapter} right={project.code} bleed>
        <Plate name="arc-cover" className="bk-arc-cover" source={deck.from(1)} />
        <header className="bk-arc-title">
          <h3 id="work-arcane"><span>ARCANE</span> <span>CHRONICLE</span></h3>
          <p className="bk-arc-sub">{ARCANE_NOTES.subtitle[locale]}</p>
          <p className="bk-lead">{project.summary[locale]}</p>
        </header>
      </Spread>

      <Spread page={page + 2} left={chapter} right={project.code}>
        <div className="bk-leaf">
          <ul className="bk-facts">{project.metrics.map((m) => <li key={m.label.en}>{m.value[locale]}</li>)}</ul>
          <h4>{stages.title[locale]}</h4>
          <ol className="bk-arc-stages">
            {project.spellCommands.map((spell, i) => (
              <li key={spell.input}>
                <Plate name={stages.items[i].plate} source={deck.from(6)} />
                <strong>{stages.items[i].name[locale]}</strong>
                <span className="bk-keys">{keysOf(spell.input).map((key, n) => <kbd key={n}>{key}</kbd>)}</span>
                <p>{stages.items[i].note[locale]}</p>
              </li>
            ))}
          </ol>
          <h4>{DESIGN_COPY[locale].intent}</h4>
          <p className="bk-text">{project.designIntent[locale]}</p>
          <h4>{PLAY_COPY[locale].role}</h4>
          <p className="bk-text">{project.role[locale]}</p>
          <WorkActions locale={locale} pages={deck.pages} onRead={() => deck.open()} onOpen={onOpen} />
        </div>

        <div className="bk-leaf">
          <h4>{elements.title[locale]}</h4>
          <div className="bk-arc-elements">
            {elements.items.map((it) => (
              <Plate key={it.plate} name={it.plate} source={deck.from(9)} caption={<><kbd>{it.key}</kbd><strong>{it.name[locale]}</strong> {it.note[locale]}</>} />
            ))}
          </div>
          <Plate name="arc-screen" className="bk-arc-screen" source={deck.from(4)} caption={ARCANE_NOTES.screen[locale]} />
        </div>
      </Spread>
      {deck.layer}
    </article>
  );
};
