import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { LAST_WORDS } from '../../../content/world-words/last';
import '../../../styles/world-last-eggs.css';
import { Egg } from '../Egg';
import { useTold } from '../useTold';

/** 彩蛋（何が起きるかは、lib/stage/last/ の visit.ts と reader.ts）の、押す所と字幕。大きさと形は styles/world-last-eggs.css */

/** 右上に垂れたつた。引くと、キリンが顔を出し、押す所も、その顔へ移る */
export const Giraffe: FC<{ locale: Locale }> = ({ locale }) => {
  const here = useTold('giraffe') === 'here', t = LAST_WORDS[locale];
  return <Egg name="giraffe" label={here ? t.giraffe : t.leaves} room={5} loose className={here ? 'lt-face' : 'lt-leaves'} />;
};

/** 折れた防護柵に腰かけて、だじゃれの本を読むうさぎ。押すたびに、次のひとつを読み上げる：問いが出て、間があって、答えが出る */
export const Reader: FC<{ locale: Locale }> = ({ locale }) => {
  // 場面は、何番めかだけを言う。「!」が付いたら、答えまで
  const said = useTold('reader'), { reader, jokes } = LAST_WORDS[locale];
  const [asked, answered] = jokes[parseInt(said || '0') % jokes.length];
  return (
    <>
      <Egg name="reader" label={reader} room={0} loose className="lt-reader" />
      <p className="lt-line" aria-live="polite">
        {said && <span key={parseInt(said)}>{asked}</span>}
        {said.endsWith('!') && <b>{answered}</b>}
      </p>
    </>
  );
};
