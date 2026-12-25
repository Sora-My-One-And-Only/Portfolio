import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { RESCUE_WORDS } from '../../../content/world-words/rescue';
import { useTold } from '../useTold';

/** 湖の主に、のみこまれた画面。しばらくすると、何もなかったように、朝の岸へ戻る（合図は lib/stage/rescue/angling.ts） */
export const Swallowed: FC<{ locale: Locale }> = ({ locale }) => {
  const eaten = useTold('gulp') === 'in';
  return <div className="rs-swallowed" role="status" data-on={eaten || undefined}>{eaten && <p>{RESCUE_WORDS[locale].swallowed}</p>}</div>;
};
