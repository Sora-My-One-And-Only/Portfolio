import { useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react';
import { preload } from '../lib/audio/samples';
import { BLACK_MS, BREAKS_AFTER_MS, BULB_BREAK, FLICKERS, LAMP_SOUNDS, LAST_DEPTH, LAST_FLICKER, WAKE_MS, flickerFrames, rhythmOf } from '../lib/lamp';
import { director } from '../lib/director';
import { atCover, isCalm } from '../lib/omote';
import { onBuzz } from '../lib/forewarning';
import { createBag } from '../lib/shuffle';
import { soundFX } from '../lib/sound';

/** 音の読み込みを待つ長さ。間に合わなければ、画面だけ先に暗くする */
const WAIT_SOUND_MS = 400;
const TICK_MS = 250;
/** ほかの異変のすぐあとで明滅できなかったとき、もう一度試すまで */
const RETRY_MS = 8000;
/** 真っ暗へ向かう所に入ってから、1 回目に明滅するまで。早く通り過ぎる人にも見せる */
const SINK_MS = 450;
/** 明滅が終わっても、電球の音の余韻が残っている長さ */
const TAIL_MS = 1200;
/** 動きを減らす設定の人には、明滅させずに、ゆっくり暗くする */
const FADE_MS = 1600;

const delay = (ms: number) => new Promise<void>(done => { window.setTimeout(done, ms); });
/** 電球の音を鳴らし、耳に届くまでの遅れ（ミリ秒）を返す */
const ring = async (sound: string, level: number) =>
  1000 * await Promise.race([soundFX.playLamp(sound, level), delay(WAIT_SOUND_MS).then(() => 0)]);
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
export function useLamp(shade: RefObject<HTMLElement | null>, { active, searching, near, sinking, onBreak }: {
  /** 明かりが点いていて、明滅してよいか */
  active: boolean;
  searching: boolean;
  near: boolean;
  /** 連絡先より下の、真っ暗になっていく所を下りている */
  sinking: boolean;
  onBreak: () => void;
}) {
  /** 自己紹介の 2 階層目にいた時間の合計。いったん離れても、続きから数える */
  const stayed = useRef(0);
  const [breaking, setBreaking] = useState(false);
  /** 明滅の音が鳴り終わる時刻。それまでは割らない（音が重なると、画面と合わなくなる） */
  const busyUntil = useRef(0);
  const snap = useEffectEvent(onBreak);

  useEffect(() => { if (active) preload(LAMP_SOUNDS); }, [active]);

  // ---- 割れるまでの時間 ----
  const waiting = active && searching && near && !breaking;
  useEffect(() => {
    if (!waiting) return;
    // 割れるまでは、ほかに何も起こさず、明かりだけに気を取られるようにする。
    director.hush(BREAKS_AFTER_MS);
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      stayed.current += TICK_MS;
      if (stayed.current >= BREAKS_AFTER_MS && performance.now() > busyUntil.current) setBreaking(true);
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [waiting]);

  // ---- ときどきの明滅 ----
  useEffect(() => {
    if (!active || breaking || isCalm()) return;
    let timer = 0;
    let gone = false;
    let running: Animation | undefined;
    const rhythm = () => rhythmOf(searching, near ? Math.min(1, stayed.current / BREAKS_AFTER_MS) : undefined, sinking);
    const flicker = async (chosen?: typeof FLICKERS.double) => {
      const { kinds, depth, level } = rhythm();
      const kind = chosen ?? kindFrom(kinds);
      busyUntil.current = performance.now() + kind.length * 1000 + TAIL_MS;
      const late = await ring(kind.sound, level);
      if (gone) return;
      const { frames, ms } = flickerFrames(kind, depth);
      running = shade.current?.animate(frames, { duration: ms, delay: late });
      await delay(late + ms);
    };
    const rest = (first?: number) => {
      const [low, high] = rhythm().rest;
      timer = window.setTimeout(async () => {
        if (document.hidden || atCover()) return rest();
        // 割れるのが近いときと、真っ暗へ下りていく間は、明滅そのものが見せ場なので、ほかの異変を待たない。
        if (!near && !sinking && !director.claim('slight')) return rest(RETRY_MS);
        await flicker();
        if (!gone) rest();
      }, first ?? low + Math.random() * (high - low));
    };
    // 出入りを繰り返しても、前の明滅とは間を空ける（光に敏感な人のため）。
    rest(sinking ? Math.max(SINK_MS, busyUntil.current - performance.now()) : undefined);
    // うさぎが言っていた「明かりが鳴る」音（lib/forewarning.ts）。
    const stopBuzz = onBuzz(() => { void flicker(FLICKERS.double); });
    return () => {
      gone = true;
      stopBuzz();
      window.clearTimeout(timer);
      running?.cancel();
    };
  }, [shade, active, breaking, searching, near, sinking]);

  // ---- 割れる。始まったら、2 階層目を閉じても最後まで続ける ----
  useEffect(() => {
    const cover = shade.current;
    if (!breaking || !cover) return;
    director.note('strong');
    let gone = false;
    const playing: Animation[] = [];
    const show = (frames: Keyframe[], ms: number, late = 0) => {
      playing.push(cover.animate(frames, { duration: ms, delay: late, fill: 'forwards' }));
      return delay(late + ms);
    };
    const run = async () => {
      if (isCalm()) await show([{ opacity: 0 }, { opacity: 1 }], FADE_MS);
      else {
        const late = await ring(LAST_FLICKER.sound, 0.46);
        if (gone) return;
        const { frames, ms } = flickerFrames(LAST_FLICKER, LAST_DEPTH, true);
        await show(frames, ms, late);
      }
      if (gone) return;
      await delay(await ring(BULB_BREAK, 0.6));
      if (gone) return;
      // 割れた音と同時に、真っ暗にする。明かりが消えているうちに、下のページを夜の色へ変える。
      cover.dataset.state = 'black';
      playing.splice(0).forEach(animation => animation.cancel());
      snap();
      await delay(BLACK_MS);
      if (gone) return;
      cover.dataset.state = 'waking';
      await delay(WAKE_MS);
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
