import { useEffect, useRef, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { RING_NOTES, RING_WORDS } from '../../../content/world-words/ring';
import { reading, type MessageId } from '../../../lib/scene/ring-messages';
import { useTold } from '../useTold';

/** 開いた書き置き。幻影の頭の上に体力の帯が出て、「いいね」を付けると、満ちる。ほかの所を押すか、Esc か、読み進むと閉じる */
export const RingMessage: FC<{ locale: Locale }> = ({ locale }) => {
  const id = useTold('note') as MessageId | '', praised = useTold('praised').split(' ').includes(id);
  const panel = useRef<HTMLDivElement>(null), sign = useRef<HTMLElement | null>(null), close = useRef<HTMLButtonElement>(null);
  const words = RING_WORDS[locale];
  const shut = () => {
    const inside = panel.current?.contains(document.activeElement);
    reading.close();
    if (inside) sign.current?.focus({ preventScroll: true });
  };
  const praise = () => {
    // 押したボタンは消えるので、焦点を、となりへ渡しておく
    if (panel.current?.contains(document.activeElement)) close.current?.focus({ preventScroll: true });
    reading.praise();
  };
  useEffect(() => {
    if (!id) return;
    const from = scrollY, now = document.activeElement;
    // キーボードで開いたときは、そのまま中へ移り、閉じると、元の書き置きへ戻る
    sign.current = now instanceof HTMLElement && now.matches('.egg') ? now : null;
    if (sign.current?.matches(':focus-visible')) panel.current?.querySelector('button')?.focus({ preventScroll: true });
    const away = ({ target }: Event) => { if (!(target instanceof Element && target.closest('.rg-message, .egg'))) reading.close(); };
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') shut(); };
    const moved = () => { if (Math.abs(scrollY - from) > innerHeight * 0.3) reading.close(); };
    addEventListener('pointerdown', away);
    addEventListener('keydown', key);
    addEventListener('scroll', moved, { passive: true });
    return () => {
      removeEventListener('pointerdown', away);
      removeEventListener('keydown', key);
      removeEventListener('scroll', moved);
    };
  }, [id]);
  // 専用ページや、ほかの世界へ移ったら、閉じておく
  useEffect(() => () => reading.close(), []);
  if (!id) return null;
  return (
    <>
      <i key={`life-${id}`} className="rg-life" data-pin="ghost" data-loose data-full={praised || undefined} aria-hidden="true" />
      <div key={id} ref={panel} className="rg-message" data-note={id} role="group" aria-label={words.sign}>
        <p role="status">{RING_NOTES[locale][id].map(line => <span key={line}>{line}</span>)}</p>
        <div>
          {praised ? <em role="status">{words.healed}</em> : <button type="button" data-quiet onClick={praise}>{words.praise}</button>}
          <button ref={close} type="button" data-quiet onClick={shut}>{words.close}</button>
        </div>
      </div>
    </>
  );
};
