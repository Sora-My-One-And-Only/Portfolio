import type { FC } from 'react';
import evening from '../../../assets/scenes/mario/evening.webp';
import type { EndingProps } from '../props';
import { thanksWords } from '../ThanksTitle';
import { WorldColophon } from '../WorldColophon';
import { WorldEndingActions } from '../WorldEndingActions';
import { Letters, Photo, Seat, Side } from './MarioBits';

/** お礼：夕方の大通り。帽子は、とうとう持ち主の頭に戻る。うさぎは目を覚まし、帽子を取って、深くおじぎをする */
export const MarioEnding: FC<EndingProps> = ({ locale, onTop, onLeave }) => (
  <Side id="ending">
    <Photo name="evening" src={evening} size={[1800, 1080]} />
    <Seat name="hare" />
    <div className="mo-thanks"><h2 className="mo-title" aria-label={thanksWords(locale).join('')}><Letters words={thanksWords(locale).flatMap(part => part.split(' '))} /></h2></div>
    <WorldEndingActions locale={locale} onTop={onTop} onLeave={onLeave} />
    <WorldColophon world="mario" locale={locale} />
  </Side>
);
