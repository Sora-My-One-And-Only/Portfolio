import { useContext, useEffect, useRef, useState, type CSSProperties, type FC } from 'react';
import { NOTICED_MS, STANDS, comeCloser } from '../../lib/far-figure';
import { LampContext } from '../../lib/lamp';

/** 片方だけ折れた耳と、長すぎる腕。目も口も描かない */
const SHAPE = [
  'M26 37C19 25 15 9 19 3c4-5 10 3 12 14 1 8 1 14 0 20Z',
  'M31 37c0-13 4-24 11-25 8-1 12 9 12 20 0 9-2 16-5 16-4 0-3-6-4-12-1-7-3-11-5-10-3 1-3 7-3 12Z',
  'M30 30c7 0 12 6 12 13 0 8-4 15-12 15s-12-7-12-15c0-7 5-13 12-13Z',
  'M26 55h8c1 4 9 4 11 9 3 9 4 24 5 37 1 11 2 18 0 22-1 3-3 2-3-1-1-14-5-33-7-43 0 12 2 30 2 45l-2 52h-7l-2-50h-2l-2 50h-7l-2-52c0-15 2-33 2-45-2 10-6 29-7 43 0 3-2 4-3 1-2-4-1-11 0-22 1-13 2-28 5-37 2-5 10-5 11-9Z',
];

/** 画面からこれだけ離れるまでは、立つ所を変えない。背が伸びた分が、画面の端からのぞかないようにする */
const OUT_OF_SIGHT = '90%';

/** 章の終わりに立っている、だれか（近づき方は lib/far-figure.ts、見た目は styles/omote-far.css） */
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
    const near = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (entry.isIntersecting) timer = window.setTimeout(() => { noticed.current = true; }, NOTICED_MS);
    });
    const far = new IntersectionObserver(([entry]) => {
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
      style={stand && { height: `${stand.height * 100}svh`, right: `${stand.right}%`, '--floor': `${stand.floor * 100}svh`, '--there': mood === 'out' ? stand.dark : stand.lit } as CSSProperties}>
      {stand && (
        <svg viewBox="0 0 60 176" className="h-full">{SHAPE.map(d => <path key={d} d={d} />)}</svg>
      )}
    </div>
  );
};
