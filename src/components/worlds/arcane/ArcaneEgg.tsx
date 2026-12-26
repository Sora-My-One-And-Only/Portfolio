import { useReducer, useState, type FC, type MouseEvent } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { CALM } from '../../../lib/scene/arcane-sheet';
import type { Doodler } from '../../../lib/scene/arcane-doodle';
import { soundFX } from '../../../lib/sound';
import { WorldCanvas } from '../WorldCanvas';

/**
 * 余白に隠した落書き（彩蛋）。印も説明も付けない：指すと少しだけ動き、押すと何かが起きる。
 * 絵は、章の中の画布に描くので、紙を回すと、章の文章と一緒に動く。場所と大きさは styles/world-arcane-eggs.css
 */
export const ArcaneEgg: FC<{ name: string; label: string; make: Doodler; locale: Locale }> = ({ name, label, make, locale }) => {
  const [doodle] = useState(() => make(CALM.matches)), [near, setNear] = useState(false), [, again] = useReducer((n: number) => n + 1, 0);
  const point = () => { setNear(true); soundFX.prepareEggs(doodle.sounds); };
  const poke = (event: MouseEvent<HTMLElement>) => {
    const { offsetWidth, offsetHeight } = event.currentTarget, at = spot(event.currentTarget);
    doodle.poke({ x: at.x + offsetWidth / 2, y: at.y + offsetHeight / 2, size: offsetWidth });
    again();
  };
  return (
    <div className={`ac-egg ac-egg-${name}`}>
      <WorldCanvas draw={pen => doodle.draw(pen, { near, locale })} rest={0} />
      <button type="button" data-quiet aria-label={label} onClick={poke} onPointerEnter={point} onPointerLeave={() => setNear(false)} onFocus={point} onBlur={() => setNear(false)} />
    </div>
  );
};
/** 章の左上から見た場所。紙を回していても同じになるよう、画面の上ではなく、割り付けの上で測る */
function spot(el: HTMLElement) {
  let x = 0, y = 0;
  for (let at: HTMLElement | null = el; at && !at.classList.contains('ac-stage'); at = at.offsetParent as HTMLElement | null) { x += at.offsetLeft; y += at.offsetTop; }
  return { x, y };
}
