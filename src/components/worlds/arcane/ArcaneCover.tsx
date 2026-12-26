import { useEffect, useState, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { ARCANE_EGGS, ARCANE_WORDS } from '../../../content/world-words/arcane';
import { WORLD_COPY } from '../../../content/worlds';
import type { ScrollTarget } from '../../../lib/navigation';
import { useLanding } from '../../../lib/passage/landing';
import { mage } from '../../../lib/scene/arcane-mage';
import { chaptersOf } from '../chapters';
import { WorldMark } from '../WorldMark';
import { ArcaneEgg } from './ArcaneEgg';

/** 入口から飛んできたうさぎが、標志の場所に重なるまでか。帰るときは、紙が墨でおおわれるまで見せておくので、着いたあとは、もう隠さない */
function useAway() {
  const flying = useLanding(), [away, setAway] = useState(flying);
  useEffect(() => { if (!flying) setAway(false); }, [flying]);
  return away;
}

/** 表紙：魔法陣の真ん中。標志のまわりに、最初の輪が書かれていく。左の余白に目次、右の余白に、このゲームのひとこと */
export const ArcaneCover: FC<{ locale: Locale; onGo: (id: ScrollTarget) => void }> = ({ locale, onGo }) => {
  const away = useAway();
  return (
    <section id="top" className="ac-chapter ac-cover">
      <div className="ac-stage">
        <h1 className="sr-only">Sora Studio</h1>
        <div className="ac-mark" data-seat><WorldMark world="arcane" day className={away ? 'opacity-0' : ''} /></div>
        <p className="ac-job ac-ink">{EDITORIAL_COPY[locale].titleMain}</p>
        <nav className="ac-index" aria-label={WORLD_COPY[locale].pages}>
          {chaptersOf(locale).map(({ id, label }, i) => (
            <button key={id} type="button" className="ac-ink" data-chapter={id} data-slot={i + 1} data-wash="0" style={{ '--n': i } as React.CSSProperties} onClick={() => onGo(id)}>{label}</button>
          ))}
        </nav>
        <p className="ac-motto ac-ink">{ARCANE_WORDS[locale].motto.map(line => <span key={line}>{line}</span>)}</p>
        <ArcaneEgg name="chant" label={ARCANE_EGGS[locale].chant} make={mage} locale={locale} />
      </div>
    </section>
  );
};
