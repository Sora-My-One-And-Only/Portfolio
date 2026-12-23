import { useEffect, useEffectEvent, useRef, type FC } from 'react';
import { breathAt, darknessAt, isSinking } from '../../lib/abyss';
import { pageDepth, watchDepth } from '../../lib/page-depth';

/**
 * 連絡先のあとの余白を下りるほど暗くなり、最後の問いが出た瞬間（lit）に、その箱のまわりだけが明るくなる。
 * 下りている間は、明かりが息をするように弱まっては戻る。真っ暗へ向かう所に出入りするたびに onSink を呼ぶ（電球の明滅は Lamp に任せる）。
 * 暗さは lib/abyss.ts、見た目は styles/omote-abyss.css。active でなくなると、すぐ消える。
 */
export const Abyss: FC<{ active: boolean; lit: boolean; onSink: (sinking: boolean) => void }> = ({ active, lit, onSink }) => {
  const shade = useRef<HTMLDivElement>(null);
  const breath = useRef<HTMLDivElement>(null);
  const sink = useEffectEvent(onSink);
  useEffect(() => {
    const cover = shade.current;
    const ending = document.getElementById('ending');
    if (!active || !cover || !ending) return;
    let sinking = false;
    const tell = (now: boolean) => {
      if (now !== sinking) sink(now);
      sinking = now;
    };
    const update = () => {
      const dark = darknessAt(ending.getBoundingClientRect().top / window.innerHeight);
      cover.style.opacity = dark.toFixed(3);
      cover.toggleAttribute('data-near', dark >= 1);
      breath.current?.style.setProperty('--breath', breathAt(pageDepth(), dark).toFixed(3));
      tell(isSinking(dark));
      const box = dark > 0 && ending.querySelector('.card-3d-console')?.getBoundingClientRect();
      if (!box) return;
      // 明るい所は、スクロールしても箱に付いてくる。
      const place = { '--x': box.left + box.width / 2, '--y': box.top + box.height / 2, '--w': box.width, '--h': box.height };
      Object.entries(place).forEach(([name, value]) => cover.style.setProperty(name, `${value.toFixed(1)}px`));
    };
    const stopWatching = watchDepth(update);
    // 箱の大きさは、台詞の長さと画面の幅で変わる。
    const sizes = new ResizeObserver(update);
    sizes.observe(ending);
    return () => {
      stopWatching();
      sizes.disconnect();
      tell(false);
    };
  }, [active]);
  return active && (
    <>
      <div ref={breath} className="omote-breath" data-lit={lit} aria-hidden="true" />
      <div ref={shade} className="omote-abyss" data-lit={lit} aria-hidden="true">
        <i className="omote-abyss-around" />
        <i className="omote-abyss-dark" />
      </div>
    </>
  );
};
