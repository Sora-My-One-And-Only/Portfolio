import type { CSSProperties, FC } from 'react';
import { GAME_ANALYSES } from '../../../content/game-analysis';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { PROJECTS_DATA } from '../../../content/works';
import { NIER_WORDS } from '../../../content/world-words/nier';
import { cue } from '../../../lib/nier/unit';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldMark } from '../WorldMark';
import { NierSpot } from './NierSpot';

/** 表紙：左は、墨の升の上に、標志と、起動の記録（4 行が、そのまま目次）。右は、文章のない所いっぱいに、複製された街。墨の範囲（data-dark）は、街の升そのものが裏返って、縁からほどける */
export const NierCover: FC<{ locale: Locale; scroll: WorldSiteProps['scroll'] }> = ({ locale, scroll }) => {
  const t = NIER_WORDS[locale], many: Record<string, number> = { works: PROJECTS_DATA.length, analysis: GAME_ANALYSES.length };
  return (
    <section id="top" className="ni-cover">
      <h1 className="sr-only">Sora Studio</h1>
      <div className="ni-dark" data-dark aria-hidden="true" />
      <div className="ni-cover-mark" data-clear><WorldMark world="nier" /></div>
      <div className="ni-boot" data-clear>
        <p className="ni-job ni-heading">{EDITORIAL_COPY[locale].titleMain}</p>
        <p className="ni-boot-head">{t.boot.head}</p>
        <ul>
          {chaptersOf(locale).map(({ id, label }, i) => (
            <li key={id} style={{ '--i': i } as CSSProperties}>
              <button type="button" className="ni-row" onClick={() => scroll.scrollToSection(id)}><i aria-hidden="true" /><span>{label}</span><b aria-hidden="true" /><small>{t.boot[id as 'about'].replace('{n}', String(many[id] ?? ''))}</small></button>
            </li>
          ))}
        </ul>
      </div>
      <NierSpot id="flag" tall={8} label={t.rabbit} onPress={() => cue('raise')} />
      <i className="ni-mate" data-stand="mate-a" data-tall="11" aria-hidden="true" /><i className="ni-mate" data-stand="mate-b" data-tall="5" aria-hidden="true" /><i className="ni-mate" data-stand="mate-c" data-tall="13" aria-hidden="true" />
    </section>
  );
};
