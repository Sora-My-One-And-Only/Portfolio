import { useEffect, type FC, type PointerEvent } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { CYBER_WORDS } from '../../../content/world-words/cyber';
import { SIGHT } from '../../../lib/scene/cyber-ads';
import { point, poke } from '../../../lib/stage/egg';
import '../../../styles/world-eggs.css';
import '../../../styles/world-cyber-eggs.css';
import { useTold } from '../useTold';

const see = (event: { clientX: number; clientY: number }) => { SIGHT.at = [event.clientX / innerWidth, event.clientY / innerHeight]; };

/** 通りの広告の、押す所。街はいつも流れているので、画面いっぱいで受けて、その先に広告があるかは、場面の側（lib/scene/cyber-ads.ts）が決める */
export const CyberAds: FC<{ locale: Locale; room: number }> = ({ locale, room }) => {
  useEffect(() => () => { point('ads', false); SIGHT.at = null; }, []);
  // 指で触る端末では、押した所だけを使う（指が離れたあとまで、指していることにしない）
  const over = (event: PointerEvent) => { if (event.pointerType === 'mouse') { see(event); point('ads', true); } };
  const leave = () => { point('ads', false); SIGHT.at = null; };
  return (
    <span className="egg-seat">
      <button
        type="button" className="egg cy-ads" data-quiet data-in={room} aria-label={CYBER_WORDS[locale].ads}
        onPointerEnter={over} onPointerMove={see} onPointerLeave={leave}
        // キーボードで選んだときは、いちばん大きく見えている広告になる
        onFocus={event => { if (event.currentTarget.matches(':focus-visible')) { SIGHT.at = null; point('ads', true); } }}
        onBlur={leave}
        onClick={event => { if (event.detail) see(event); poke('ads'); }}
      />
    </span>
  );
};

/** 停電の間、表紙の板や流れる帯も暗くするための印（html の data-power） */
export const CyberPower: FC = () => {
  const power = useTold('power');
  useEffect(() => {
    const root = document.documentElement;
    if (power) root.dataset.power = power; else delete root.dataset.power;
    return () => { delete root.dataset.power; };
  }, [power]);
  return null;
};
