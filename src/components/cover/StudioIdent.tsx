import { useEffect, useRef, useState, type FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { WORLD_COPY } from '../../content/worlds';
import { curtain } from '../../lib/curtain';
import { landing, useLanding } from '../../lib/passage/landing';
import type { Emblem } from '../../lib/passage/run';
import { placeOf, type Place } from '../../lib/worlds';
import { StudioMark } from '../common/StudioMark';

type Player = ReturnType<typeof import('../../lib/ident/studio.js').playCover>;

/** 標志。流れ続けていて、押すと、いま見えている標志の世界へ入る（原版の標志は、いつものサイトの表紙へ）。まだページのない標志は、押しても何も起きない */
export const StudioIdent: FC<{ locale: Locale; onEnter: (world: Place, emblem: Emblem) => void }> = ({ locale, onEnter }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const player = useRef<Player | null>(null);
  const [playing, setPlaying] = useState(false);
  /** いつものサイトから戻るとき、飛んできたうさぎが、この標志に降りるまで、隠したまま、はじめの標志で待つ */
  const flying = useLanding();
  /** いま見えている標志の世界。ページがなければ null */
  const [world, setWorld] = useState<{ id: Place; key: string; name: string } | null>(null);
  /** 押し始めたときに見えていた世界。離すまでの間に標志が切り替わっても、押したほうへ入る */
  const pressed = useRef<{ id: Place; key: string } | null>(null);

  useEffect(() => {
    let active = true;
    let forget: (() => void) | undefined;
    const failed = (error: unknown) => {
      if (active) setPlaying(false);
      console.error('Studio ident unavailable', error);
    };
    void import('../../lib/ident/studio.js').then(({ playCover }) => {
      if (!active || !ref.current) return;
      const canvas = ref.current;
      canvas.width = canvas.height = Math.max(480, Math.min(960, Math.round(canvas.clientWidth * (window.devicePixelRatio || 1) * 1.45)));
      player.current = playCover(canvas, (name: string) => {
        if (!active) return;
        setPlaying(true);
        const key = canvas.dataset.edition ?? '';
        const id = placeOf(key);
        setWorld(id && { id, key, name });
      }, failed, true);
      // 幕切れの絵が覆っている間は、はじめの標志のまま待ち、覆いが取れてから流れ始める
      if (curtain.covers('mark')) {
        player.current.hold(true);
        forget = curtain.onRaise('mark', () => player.current?.hold(false));
      } else if (landing.awaited()) player.current.hold(true);
    }).catch(failed);
    return () => {
      active = false;
      forget?.();
      player.current?.dispose();
      player.current = null;
    };
  }, []);

  useEffect(() => { if (!flying && !curtain.covers('mark')) player.current?.hold(false); }, [flying]);

  return (
    <div data-seat="gate" className={`transition-opacity duration-150 ${flying ? 'opacity-0' : ''} relative aspect-square w-[min(94vw,61svh,548px)]`}>
      <h1 className="sr-only">Sora Studio</h1>
      {!playing && (
        <div aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center text-[var(--cover-ink)] font-logo">
          <StudioMark className="w-[62%]" />
          <span className="mt-[4%] text-[min(10vw,6svh,54px)] font-semibold leading-none tracking-[0.12em] pl-[0.12em]">SORA</span>
          <span className="mt-[3%] text-[min(3vw,2svh,16px)] tracking-[0.65em] pl-[0.65em]">STUDIO</span>
        </div>
      )}
      <canvas ref={ref} aria-hidden="true" className={`relative block aspect-square w-full ${playing ? '' : 'invisible'}`} />
      {world && (
        <button
          type="button"
          aria-label={WORLD_COPY[locale].enter(world.name)}
          className="cover-enter pointer-events-auto absolute inset-[8%] cursor-pointer"
          onPointerDown={() => { pressed.current = world; }}
          onClick={event => {
            // キーボードで押したときは、押し始めの記録がない
            const { id, key } = event.detail && pressed.current || world;
            const now = player.current;
            if (ref.current && now) onEnter(id, { live: ref.current, portrait: now.portrait(key), hold: now.hold });
          }}
        />
      )}
    </div>
  );
};
