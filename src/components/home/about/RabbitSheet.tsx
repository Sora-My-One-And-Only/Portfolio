import { useEffect, useRef, useState, type CSSProperties, type FC, type PointerEvent } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { RABBIT_NOTES } from '../../../content/artbook/rabbit';
import { watchView } from '../../../lib/in-view';
import { plate } from '../../../lib/plates';
import { Plate } from '../book/Plate';

/**
 * 標志のうさぎの設定画。線画の上に、同じ形の仕上げの絵を重ね、画面に入ると、左から色が付いていく。
 * マウスを乗せている間は、その場所が、線画と仕上げの境目になる（styles/book-about.css の --inked）
 */
const Turnaround: FC<{ locale: Locale }> = ({ locale }) => {
  const sheet = useRef<HTMLDivElement>(null);
  const [painted, setPainted] = useState(false);

  useEffect(() => {
    const view = watchView((entry) => {
      if (!entry.isIntersecting) return;
      setPainted(true);
      view.disconnect();
    }, { threshold: 0.45 });
    view.observe(sheet.current!);
    return () => view.disconnect();
  }, []);

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.dataset.held = '';
    event.currentTarget.style.setProperty('--inked', `${(event.clientX - box.left) / box.width * 100}%`);
  };
  const leave = (event: PointerEvent<HTMLDivElement>) => {
    delete event.currentTarget.dataset.held;
    event.currentTarget.style.removeProperty('--inked');
  };

  const { src, width, height } = plate('rabbit-views');
  return (
    <div
      ref={sheet}
      className="bk-turn"
      data-painted={painted || undefined}
      onPointerMove={follow}
      onPointerLeave={leave}
      style={{ '--line': `url("${plate('rabbit-views-ink').src}")`, aspectRatio: `${width} / ${height}` } as CSSProperties}
    >
      <i aria-hidden="true" className="bk-turn-line" />
      <img src={src} width={width} height={height} alt={RABBIT_NOTES.sheet[locale]} loading="lazy" decoding="async" draggable={false} />
    </div>
  );
};

/** 左のページ：標志のうさぎの設定画（三面図・細部・使っている色） */
export const RabbitSheet: FC<{ locale: Locale }> = ({ locale }) => (
  <div className="bk-leaf bk-rabbit">
    <h3>{RABBIT_NOTES.title[locale]}</h3>
    <p className="bk-text">{RABBIT_NOTES.lead[locale]}</p>
    <Turnaround locale={locale} />
    <ul className="bk-turn-names" aria-hidden="true">{RABBIT_NOTES.views.map((view) => <li key={view.en}>{view[locale]}</li>)}</ul>
    <ul className="bk-rabbit-details">
      {RABBIT_NOTES.details.map((it) => <li key={it.plate}><Plate name={it.plate} caption={it.note[locale]} /></li>)}
    </ul>
    <ul className="bk-colours">
      {RABBIT_NOTES.colours.map((it) => <li key={it.tone}><i aria-hidden="true" style={{ background: it.tone }} />{it.name[locale]}</li>)}
    </ul>
  </div>
);
