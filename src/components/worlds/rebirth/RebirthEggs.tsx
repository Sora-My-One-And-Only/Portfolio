import type { CSSProperties, FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { REBIRTH_WORDS } from '../../../content/world-words/rebirth';
import '../../../styles/world-rebirth-eggs.css';
import { Egg } from '../Egg';
import { useTold } from '../useTold';

/** 彩蛋（何が起きるかは、lib/scene/rebirth-*.ts）の、押す所。大きさと形は styles/world-rebirth-eggs.css */

/** 花にまぎれたサボテン。走り去っている間は、押せない。飛ばした刺の数だけ、数字が跳ねる */
export const Cactus: FC<{ locale: Locale }> = ({ locale }) => {
  const away = useTold('cactus') === 'away';
  const [key, amount, x, y] = useTold('needles').split(' ');
  return (
    <>
      <div style={away ? { '--hit': 'none' } as CSSProperties : undefined}>
        <Egg name="cactus" label={REBIRTH_WORDS[locale].cactus} room={0} loose className="rb-cactus" />
      </div>
      {amount && (
        <b key={key} className="rb-hit" aria-hidden="true" data-huge={amount.length > 4 || undefined} style={{ '--x': `${x}px`, '--y': `${y}px` } as CSSProperties}>
          {[...amount].map((digit, i) => <i key={i} style={{ '--i': i } as CSSProperties}>{digit}</i>)}
        </b>
      )}
    </>
  );
};

/** 黄色い雛。見つけたあとは、どの章にもついてくるので、押す所も 1 つのまま、雛と一緒に動く */
export const Chick: FC<{ locale: Locale }> = ({ locale }) => {
  const t = REBIRTH_WORDS[locale], out = useTold('chick') === 'out';
  return <Egg name="chick" label={out ? t.chick : t.hiding} loose className="rb-chick" />;
};

export const Meteor: FC<{ locale: Locale }> = ({ locale }) => {
  const t = REBIRTH_WORDS[locale];
  return <Egg name="meteor" label={useTold('meteor') ? t.bloomed : t.meteor} room={5} loose className="rb-meteor" />;
};
