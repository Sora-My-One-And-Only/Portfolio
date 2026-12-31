import { useContext, useEffect, useRef, useState, type CSSProperties, type FC } from 'react';
import { NOTICED_MS, STANDS, comeCloser } from '../../lib/far-figure';
import { LampContext } from '../../lib/lamp';
import { watchView } from '../../lib/in-view';
import { StudioMark } from '../common/StudioMark';

/** 画面からこれだけ離れるまでは、立つ所を変えない。背が伸びた分が、画面の端からのぞかないようにする */
const OUT_OF_SIGHT = '90%';

/** カードの列の向こうからのぞく、表紙のうさぎと同じ形の影（近づき方は lib/far-figure.ts、見た目は styles/omote-far.css） */
export const FarFigure: FC = () => {
  const mood = useContext(LampContext);
  const active = mood !== 'lit';
  const [step, setStep] = useState(0);
  const mark = useRef<HTMLDivElement>(null);
  const noticed = useRef(false);

  useEffect(() => {
    const figure = mark.current;
    if (!active || !figure) return;
    let timer = 0;
    const near = watchView(entry => {
      window.clearTimeout(timer);
      if (entry.isIntersecting) timer = window.setTimeout(() => { noticed.current = true; }, NOTICED_MS);
    });
    const far = watchView(entry => {
      if (entry.isIntersecting) return;
      const seen = noticed.current;
      noticed.current = false;
      setStep(now => comeCloser(now, seen));
    }, { rootMargin: `${OUT_OF_SIGHT} 0px` });
    near.observe(figure);
    far.observe(figure);
    return () => {
      window.clearTimeout(timer);
      near.disconnect();
      far.disconnect();
    };
  }, [active]);

  const stand = active ? STANDS[step - 1] : undefined;
  return (
    <div ref={mark} className="omote-far" aria-hidden="true"
      style={stand && { height: `${stand.height * 100}svh`, right: `${stand.right}%`, '--there': mood === 'out' ? stand.dark : stand.lit } as CSSProperties}>
      {stand && (
        <StudioMark frameless className="h-full" />
      )}
    </div>
  );
};
