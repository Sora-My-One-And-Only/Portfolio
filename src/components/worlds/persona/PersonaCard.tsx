import type { CSSProperties, FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { CutText, longest } from './CutText';
import { PersonaRabbit } from './PersonaRabbit';

/** 予告状 1 枚：表は、作品の名前を脅迫状の字で貼ったもの（舞台と同じ形が入っている）。裏は、うさぎの面 */
export const PersonaCard: FC<{ name: string; kind: number; locale: Locale }> = ({ name, kind, locale }) => (
  <span className="ps-card-turn" data-kind={kind}>
    <span className="ps-card-face" style={{ '--many': longest(name) } as CSSProperties}><i aria-hidden="true" /><CutText text={name} locale={locale} ransom seed={kind * 7 + 2} quiet /></span>
    <span className="ps-card-back" aria-hidden="true"><PersonaRabbit /></span>
  </span>
);
