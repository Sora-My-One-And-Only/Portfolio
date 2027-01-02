import { useEffect, useImperativeHandle, useRef, useState, type FC, type Ref } from 'react';
import type { Locale } from '../../content/interface-copy';
import { WORLD_COPY } from '../../content/worlds';
import { useCurtain } from '../../hooks/useCurtain';
import { compactGraphics } from '../../lib/graphics';
import { curtain } from '../../lib/curtain';
import { finest, modest } from '../../lib/ident/device.js';
import { soundFX } from '../../lib/sound';
import { load } from '../../lib/ident/editions.js';
import { landing, useLanding } from '../../lib/passage/landing';
import type { Emblem } from '../../lib/passage/run';
import { placeOf, type Place } from '../../lib/worlds';
import { StudioMark } from '../common/StudioMark';

type Player = ReturnType<typeof import('../../lib/ident/studio.js').playCover>;

export interface IdentControl {
  /** この行き先の、整った標志にして、待たせる。null なら、そこからまた流れ始める（lib/ident/studio.js の show） */
  show: (place: Place | null) => void;
  present: (key: string, fromMap: boolean) => Promise<boolean>;
  skip: () => void;
  /** 入るときに渡す、この行き先の標志。まだ描けていなければ、何も描いていない絵を渡す */
  emblem: (key: string) => Emblem | null;
}

/** 標志。流れ続けていて、押すと、いま見えている標志の世界へ入る（原版の標志は、いつものサイトの表紙へ）。まだページのない標志は、押しても何も起きない */
export const StudioIdent: FC<{
  locale: Locale;
  onEnter: (world: Place, key: string) => void;
  /** 見えている標志が、切り替わった。next は、その次に出る標志の世界 */
  onShow?: (world: Place | null, next: Place | null) => void;
  ref?: Ref<IdentControl>;
}> = ({ locale, onEnter, onShow, ref: control }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const player = useRef<Player | null>(null);
  const [playing, setPlaying] = useState(false);
  /** いつものサイトから戻るとき、飛んできたうさぎが、この標志に降りるまで、隠したまま、はじめの標志で待つ */
  const flying = useLanding();
  /** 幕切れの宇宙で組み上がった標志が、そっくり同じ姿で、この標志に入れ替わるまで、隠しておく */
  const covered = useCurtain('mark') && curtain.formed();
  /** いま見えている標志の世界。ページがなければ null */
  const [world, setWorld] = useState<{ id: Place; key: string; name: string } | null>(null);
  /** 押し始めたときに見えていた世界。離すまでの間に標志が切り替わっても、押したほうへ入る */
  const pressed = useRef<{ id: Place; key: string } | null>(null);
  const shown = useRef(onShow);
  shown.current = onShow;

  const emblem = (key: string): Emblem | null => {
    const [now, live] = [player.current, ref.current];
    if (!live) return null;
    if (now && live.dataset.edition === key) return { live, portrait: now.portrait(key), hold: now.hold };
    const portrait = document.createElement('canvas');
    portrait.width = portrait.height = 1;
    return { live, portrait, hold: still => now?.hold(still), bare: true };
  };
  useImperativeHandle(control, () => ({
    show: place => player.current?.show(place),
    present: (key, fromMap) => player.current?.present(key, fromMap) ?? Promise.resolve(false),
    skip: () => player.current?.skip(),
    emblem,
  }), []);

  useEffect(() => {
    let active = true;
    soundFX.gate.prepare(modest());
    let forget: (() => void) | undefined;
    const failed = (error: unknown) => {
      if (active) setPlaying(false);
      console.error('Studio ident unavailable', error);
    };
    void Promise.all([import('../../lib/ident/studio.js'), load()]).then(([{ playCover }]) => {
      if (!active || !ref.current) return;
      const canvas = ref.current;
      // The material, relief and mip chain all scale with area. A high-DPI
      // screen already supplies the supersampling we need for the thin strokes.
      const density = Math.max(1.2, window.devicePixelRatio || 1);
      const limit = new URLSearchParams(location.search).get('quality') === 'full' ? finest() : compactGraphics() ? 576 : 768;
      canvas.width = canvas.height = Math.max(480, Math.min(limit, finest(), Math.round(canvas.clientWidth * density)));
      player.current = playCover(canvas, (name: string) => {
        if (!active) return;
        setPlaying(true);
        const key = canvas.dataset.edition ?? '';
        const id = placeOf(key);
        setWorld(id && { id, key, name });
        shown.current?.(id, placeOf(canvas.dataset.next ?? ''));
      }, failed, true, landing.awaited() || (curtain.covers('mark') && curtain.formed()), soundFX.gate);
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
    <div data-seat="gate" className={`transition-opacity duration-150 ${flying || covered ? 'opacity-0' : ''} relative aspect-square w-[var(--mark)]`}>
      <h1 className="sr-only">Sora Studio</h1>
      {/* 標志の用意ができるまでの代わり。立体の組は、図面の線から縫い上がっていくので、先に線の標志を見せず、待たせすぎたときだけ出す */}
      {!playing && (
        <div aria-hidden="true" className={`${modest() ? '' : 'ident-late '}absolute inset-0 flex flex-col items-center justify-center text-[var(--cover-ink)] font-logo`}>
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
            onEnter(id, key);
          }}
        />
      )}
    </div>
  );
};
