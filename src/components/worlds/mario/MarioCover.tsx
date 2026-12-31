import type { FC } from 'react';
import avenue from '../../../assets/scenes/mario/avenue.webp';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { MARIO_WORDS } from '../../../content/world-words/mario';
import { WorldMark } from '../WorldMark';
import { Photo, Seat, Side } from './MarioBits';

/** 表紙：大通りの写真と、赤い帯。帽子が、写真の中の黄色い車に載ると、車が、写真の縁を越えて起き上がる */
export const MarioCover: FC<{ locale: Locale }> = ({ locale }) => (
  <Side id="top">
    <h1 className="sr-only">Sora Studio</h1>
    <div className="mo-band" aria-hidden="true" />
    <Photo name="avenue" src={avenue} size={[1800, 1260]} />
    <WorldMark world="mario" className="mo-mark" />
    <div className="mo-slogan"><p className="mo-job">{EDITORIAL_COPY[locale].titleMain}</p><p className="mo-tagline">{MARIO_WORDS[locale].tagline}</p></div>
    <Seat name="cab" />
  </Side>
);
