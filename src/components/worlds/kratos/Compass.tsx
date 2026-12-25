import type { CSSProperties, FC } from 'react';
import type { WorldSiteProps } from '../sites';
import { WorldHeader } from '../WorldHeader';

/** 上端の羅針盤：目盛りの帯が横へ動き、いまの章が、いつも真ん中の針の下に来る */
export const Compass: FC<WorldSiteProps> = props => {
  const heading = props.nav.page.kind === 'main' ? ['about', 'works', 'analysis', 'contact'].indexOf(props.scroll.activeNavSection ?? '') : -1;
  return <div style={{ '--heading': heading < 0 ? 1.5 : heading } as CSSProperties}><WorldHeader {...props} className="kr-header" glyph={() => null} /></div>;
};
