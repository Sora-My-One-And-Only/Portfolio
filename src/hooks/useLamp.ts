import { useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react';
import { preload } from '../lib/audio/samples';
import { BREAKS_AFTER_MS, BULB_BREAK, FLICKERS, LAMP_SOUNDS, LAST_DEPTH, LAST_FLICKER, OUT_DEPTH, flickerFrames, rhythmOf } from '../lib/lamp';
import { atCover, isCalm } from '../lib/omote';
import { createBag } from '../lib/shuffle';
import { soundFX } from '../lib/sound';

/** 音の読み込みを待つ長さ。間に合わなければ、画面だけ先に暗くする */
const WAIT_SOUND_MS = 400;
const TICK_MS = 250;
/** 割れてから、暗い画面が見え始めるまでと、見えきるまで */
const BLACK_MS = 1300;
const ADAPT_MS = 2600;
/** 動きを減らす設定の人には、明滅させずに、ゆっくり暗くする */
const FADE_MS = 1600;

const delay = (ms: number) => new Promise<void>(done => { window.setTimeout(done, ms); });
/** 明滅の種類。続けて同じにならないように、混ぜて取り出す */
const nextKind = createBag(Object.keys(FLICKERS) as (keyof typeof FLICKERS)[]);
const kindFrom = (kinds: readonly (keyof typeof FLICKERS)[]) => {
  let kind = nextKind();
  while (!kinds.includes(kind)) kind = nextKind();
  return FLICKERS[kind];
};

/**
 * 表版の明かり。画面にかぶせた暗がり（shade）を、電球の音に合わせて、ゆっくり薄暗くして戻す。
 * 表紙では、うさぎとの話を邪魔しないよう明滅させない。
 * 名前を探している人が自己紹介の 2 階層目（near）にいると、だんだん激しくなり、やがて割れる（onBreak）。
 */
export function useLamp(shade: RefObject<HTMLElement | null>, { active, searching, near, onBreak }: {
  /** 明かりが点いていて、明滅してよいか */
  active: boolean;
  searching: boolean;
  near: boolean;
  onBreak: () => void;
}) {
  /** 自己紹介の 2 階層目にいた時間の合計。いったん離れても、続きから数える */
  const stayed = useRef(0);
  const [breaking, setBreaking] = useState(false);
  const snap = useEffectEvent(onBreak);

  useEffect(() => { if (active) preload(LAMP_SOUNDS); }, [active]);

  // ---- 割れるまでの時間 ----
  const waiting = active && searching && near && !breaking;
  useEffect(() => {
    if (!waiting) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      stayed.current += TICK_MS;
      if (stayed.current >= BREAKS_AFTER_MS) setBreaking(true);
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [waiting]);

  // ---- ときどきの明滅 ----
  useEffect(() => {
    if (!active || breaking || isCalm()) return;
    let timer = 0;
    let gone = false;
    let running: Animation | undefined;
    const rhythm = () => rhythmOf(searching, near ? stayed.current / BREAKS_AFTER_MS : undefined);
    const flicker = async () => {
      const { kinds, depth, level } = rhythm();
      const kind = kindFrom(kinds);
      await Promise.race([soundFX.playLamp(kind.sound, level), delay(WAIT_SOUND_MS)]);
      if (gone) return;
      const { frames, ms } = flickerFrames(kind, depth);
      running = shade.current?.animate(frames, ms);
      await delay(ms);
    };
    const rest = () => {
      const [low, high] = rhythm().rest;
      timer = window.setTimeout(async () => {
        if (!document.hidden && !atCover()) await flicker();
        if (!gone) rest();
      }, low + Math.random() * (high - low));
    };
    rest();
    return () => {
      gone = true;
      window.clearTimeout(timer);
      running?.cancel();
    };
  }, [shade, active, breaking, searching, near]);

  // ---- 割れる。始まったら、2 階層目を閉じても最後まで続ける ----
  useEffect(() => {
    const cover = shade.current;
    if (!breaking || !cover) return;
    let gone = false;
    const playing: Animation[] = [];
    const show = (frames: Keyframe[], ms: number) => {
      const animation = cover.animate(frames, { duration: ms, fill: 'forwards' });
      playing.push(animation);
      return delay(ms);
    };
    const run = async () => {
      if (isCalm()) await show([{ opacity: 0 }, { opacity: OUT_DEPTH }], FADE_MS);
      else {
        await Promise.race([soundFX.playLamp(LAST_FLICKER.sound, 0.46), delay(WAIT_SOUND_MS)]);
        if (gone) return;
        const { frames, ms } = flickerFrames(LAST_FLICKER, LAST_DEPTH, OUT_DEPTH);
        await show(frames, ms);
      }
      if (gone) return;
      void soundFX.playLamp(BULB_BREAK, 0.6);
      cover.dataset.state = 'burst';
      // 明かりが消えているうちに、下のページを夜の色へ変える。
      snap();
      await delay(BLACK_MS);
      if (gone) return;
      await show([{ opacity: OUT_DEPTH }, { opacity: 0 }], ADAPT_MS);
      if (!gone) setBreaking(false);
    };
    void run();
    return () => {
      gone = true;
      stayed.current = 0;
      delete cover.dataset.state;
      playing.forEach(animation => animation.cancel());
    };
  }, [shade, breaking]);
}
