import { useEffect, useRef, useState, useSyncExternalStore, type FC } from 'react';
import { ARCANE_EGGS } from '../../../content/world-words/arcane';
import { lap } from '../../../lib/scene/arcane-lap';
import { WIDE } from '../../../lib/scene/arcane-sheet';
import { watchView } from '../../../lib/in-view';
import type { EndingProps } from '../props';
import { ThanksTitle } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { WorldMark } from '../WorldMark';
import { ArcaneEgg } from './ArcaneEgg';

/** お礼：書き終えた陣から遠ざかって、呪文が放たれる */
export const ArcaneEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <section id="ending" className="ac-chapter ac-ending">
    <div className="ac-stage">
      {/* 書き終えた陣の場所（大きさは CSS、描くのは紙のほう）。輪の上で、うさぎが眠っている */}
      <div className="ac-disc">
        <Middle />
        <ArcaneEgg name="lap" label={ARCANE_EGGS[locale].lap} make={lap} locale={locale} />
      </div>
      <div className="ac-thanks ac-ink">
        <ThanksTitle locale={locale} />
        <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
      </div>
      <WorldColophon world="arcane" locale={locale} />
    </div>
  </section>
);

const listen = (heard: () => void) => { WIDE.addEventListener('change', heard); return () => WIDE.removeEventListener('change', heard); };
/** 陣の真ん中の標志。紙を回して読む画面では、表紙の標志が、紙と一緒に小さくなってここへ来る。縦に流れる画面では、表紙は上へ流れていくので、ここにもう 1 つ置く（近づいてから用意する） */
const Middle: FC = () => {
  const wide = useSyncExternalStore(listen, () => WIDE.matches), ref = useRef<HTMLDivElement>(null), [close, setClose] = useState(false);
  useEffect(() => {
    if (wide || close) return;
    const view = watchView(entry => { if (entry.isIntersecting) setClose(true); }, { rootMargin: '120% 0px' });
    view.observe(ref.current!);
    return () => view.disconnect();
  }, [wide, close]);
  return wide ? null : <div ref={ref} className="ac-core">{close && <WorldMark world="arcane" day />}</div>;
};
