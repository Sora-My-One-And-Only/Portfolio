import type { CSSProperties, FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { PROJECTS_DATA } from '../../../content/works';
import { PersonaRabbit } from './PersonaRabbit';

/** 6 枚目の札で開く、5 作まとめての 1 枚：斜めに切った 5 本の帯が、上と下から交互に差しこまれ、最後に、面を外したうさぎが顔を出す。帯を押すと、その作品へ */
export const PersonaAll: FC<{ locale: Locale; onPick: (i: number) => void }> = ({ locale, onPick }) => (
  <div className="ps-all">
    {PROJECTS_DATA.map((one, i) => (
      <button key={one.id} type="button" onClick={() => onPick(i)} style={{ '--i': i } as CSSProperties} aria-label={one.title[locale]}><img src={one.image} alt="" style={{ objectPosition: one.focus }} draggable={false} /></button>
    ))}
    <PersonaRabbit bare />
  </div>
);
