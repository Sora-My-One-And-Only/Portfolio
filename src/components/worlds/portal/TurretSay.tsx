import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { TURRET_LINES } from '../../../content/world-words/portal';
import { useTold } from '../useTold';

/** 出口の番人の台詞（lib/stage/portal/turret.ts が、いま話している行の番号を知らせる）。広い画面では頭の上、狭い画面では画面の下に出る */
export const TurretSay: FC<{ locale: Locale }> = ({ locale }) => {
  const line = useTold('portal-turret');
  return <p className="pt-say" data-pin="turret-say" aria-live="polite">{line && <span key={line}>{TURRET_LINES[locale][+line]}</span>}</p>;
};
