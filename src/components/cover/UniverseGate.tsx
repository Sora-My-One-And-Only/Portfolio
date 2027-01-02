import { useRef, useState, type FC, type SyntheticEvent } from 'react';
import { motion } from 'motion/react';
import type { Locale } from '../../content/interface-copy';
import { useGateSettled } from '../../hooks/useGateSettled';
import { EASE_OUT_EXPO } from '../../lib/motion';
import type { Emblem } from '../../lib/passage/run';
import type { Place } from '../../lib/worlds';
import { GateSound } from './GateSound';
import { GateVoice } from './GateVoice';
import { MultiverseBackdrop } from './MultiverseBackdrop';
import { StudioIdent, type IdentControl } from './StudioIdent';
import { StarMap, type StarMapControl } from './starmap/StarMap';

/**
 * 宇宙の入口：里版がはじめに開く、1 画面だけの独立したページ。どのサイトの表紙でもなく、ここから、それぞれの世界へ分かれる。
 * 映画の会社ロゴの冒頭のように、標志を真ん中に留め、うしろの宇宙へ、いくつものゲームの世界のかけらが流れ出ていく。
 * 標志のまわりには、枠も、置いたままの説明の文字も出さない。着いたときに、うさぎが、左下の会話の枠で話すだけ（GateVoice）。流れている標志を押すと、その世界へ入る：原版の標志は、自分の表紙を持ついつものサイトへ、ほかは、そのゲームの世界のページへ。
 * 待たずに行き先を選びたい人のために、標志の下に銀河が浮かび、押すと、この宇宙から外へ引いて、すべての世界を抱えた銀河を、外から眺められる（starmap/）。
 * 右上の隅の小さな印は、曲と効果音の音量（GateSound）。
 */
export const UniverseGate: FC<{
  locale: Locale;
  /** 標志を押した。その世界へ入る */
  onEnter: (world: Place, emblem: Emblem) => Promise<void>;
  /** これから入るかもしれない世界（いまの標志と、次の標志）。入るときの絵を、先に用意しておくため */
  onNear: (...worlds: (Place | null)[]) => void;
}> = ({ locale, onEnter, onNear }) => {
  const stage = useRef<HTMLDivElement>(null);
  const ident = useRef<IdentControl>(null);
  const map = useRef<StarMapControl>(null);
  const [showing, setShowing] = useState<Place | null>(null);
  /** 標志か銀河を押した。うさぎは、話をやめる */
  const [busy, setBusy] = useState(false);
  const [entering, setEntering] = useState(false);
  const settled = useGateSettled();
  /** 標志の絵が間に合わないので、標志なしで飛びこむ */
  const [late, setLate] = useState(false);
  const locked = useRef(false);

  async function enter(place: Place, key: string, flight?: Promise<void>) {
    const player = ident.current;
    if (!player || locked.current) return;
    locked.current = true;
    setEntering(true);
    setBusy(true);
    const skip = (event: KeyboardEvent) => { if (event.key === 'Escape') player.skip(); };
    const again = (event: PointerEvent) => { if (event.button === 0 && event.isPrimary) player.skip(); };
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', again);
    try {
      // 遅い回線では、標志の絵が届かないことがある。ここでやめると、押しても何も起きないように見えるので、標志なしで、そのまま入る
      if (!await player.present(key, !!flight)) {
        setLate(true);
        // ふだんは、標志が現れたときに用意し始める道のり。飛んでいる間に組み立てておかないと、着いてから、何もない宇宙で待たせる
        onNear(place);
      }
      await flight;
      if (player !== ident.current) return;
      const emblem = player.emblem(key);
      if (emblem) await onEnter(place, emblem);
    } finally {
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', again);
      locked.current = false;
      if (player === ident.current) {
        player.show(null);
        setLate(false);
        setEntering(false);
      }
    }
  }
  // 音量を変えている間は、うさぎに、そのまま話させる
  const press = ({ target }: SyntheticEvent) => { if (!(target as Element).closest('.cover-sound')) setBusy(true); };
  return (
    <main className="cover-space cover-locked relative isolate flex h-dvh w-full select-none flex-col items-center justify-center overflow-hidden bg-[var(--cover-bg)] pointer-events-none" onClickCapture={press} onPointerDownCapture={press}>
      <div className="absolute inset-0"><MultiverseBackdrop stage={stage} /></div>
      <div ref={stage} inert={entering} className="cover-logo relative z-20">
        <motion.div
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.3, ease: EASE_OUT_EXPO }}
        >
          <StudioIdent ref={ident} locale={locale} onShow={(world, next) => { setShowing(world); onNear(world, next); }} onEnter={(world, key) => { if (!map.current?.open()) void enter(world, key); }} />
        </motion.div>
      </div>
      <GateVoice locale={locale} hushed={busy} />
      <StarMap ref={map} locale={locale} stage={stage} showing={showing} settled={settled} entering={entering} late={late} onPreview={place => ident.current?.show(place)}
        onEnter={(place, flight) => enter(place, place, flight)} />
      <GateSound locale={locale} shown={settled && !entering} />
      <div className="cover-dark z-10" aria-hidden="true" />
    </main>
  );
};
