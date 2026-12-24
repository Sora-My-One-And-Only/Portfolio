import { useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react';
import { KEEP_MS, LAUGH_MS, OFFERS_AT, OFFER_MS, WRITE_MS } from '../lib/ghostwriter';
import { atCover, isCalm } from '../lib/omote';
import { PEN_BOX, penAt } from '../lib/pen';
import { soundFX } from '../lib/sound';

/** 線が散って消えるまで（styles/omote-cursor.css の other-hand-gone と合わせる） */
const GONE_MS = 520;
/** 逃げた人が表紙に着いたかを見に行く間隔（ミリ秒）と、その回数 */
const FLED_MS = 1200;
const FLED_TRIES = 9;

/**
 * 「メールを送る」が押された回数を数える。press は、代わりに書き始める回のときだけ true を返す
 * （メールの画面が開くと、書いているところが隠れるので、その回だけは開かせない）。
 */
export function useSendPresses(active: boolean) {
  const count = useRef(0);
  const [offers, setOffers] = useState(0);
  function press() {
    if (!active) return false;
    count.current += 1;
    if (count.current % OFFERS_AT) return false;
    setOffers(offers + 1);
    return true;
  }
  return { offers, press };
}

/**
 * offers が増えるたびに、うさぎが「書いてあげる」と言い（onOffer）、笑い声のあと、だれかのマウスが出てきて、画面に文字を書く。
 * 書いている間は、訪問者が動いてもやめない。書き終えてしばらくするか、連絡先の章から上へ離れると、散って消える。
 * 書き始める前に離れたら、書かない。「書いてあげる」と聞いてから表紙まで逃げた人には、うさぎがひとこと言う（onFled。1 回だけ）。
 */
export function useOtherHand(boardRef: RefObject<HTMLElement | null>, active: boolean, offers: number, onOffer: () => void, onFled: () => boolean) {
  const offer = useEffectEvent(onOffer);
  const flee = useEffectEvent(onFled);
  const scolded = useRef(false);
  /** もう応えた回。2 階層目から戻ったときに、また書き始めないため */
  const answered = useRef(0);
  useEffect(() => {
    const board = boardRef.current;
    const chapter = document.getElementById('contact');
    if (!active || !board || !chapter || offers <= answered.current) return;
    const strokes = [...board.querySelectorAll<SVGPathElement>('[data-stroke]')];
    const cursor = board.querySelector<SVGElement>('.second-cursor')!;
    const timers = new Set<number>();
    const later = (ms: number, act: () => void) => { timers.add(window.setTimeout(act, ms)); };
    let frame = 0;
    let writing = false;

    const draw = (elapsed: number) => {
      const { place: [x, y], drawn, done } = penAt(elapsed);
      const { left, top, width, height } = board.getBoundingClientRect();
      cursor.style.translate = `${left + (x / PEN_BOX.width) * width - 1}px ${top + (y / PEN_BOX.height) * height - 1}px`;
      strokes.forEach((stroke, i) => {
        stroke.style.strokeDashoffset = String(1 - drawn[i]);
        // 長さ 0 でも丸い端だけ描かれてしまうので、書き始めるまでは隠す。
        stroke.style.visibility = drawn[i] > 0 ? 'visible' : 'hidden';
      });
      return done;
    };
    /** 何も書かれていない状態に戻す。線の visibility は親より優先されるので、1 本ずつ隠さないと、消えたはずの線が残る */
    const wipe = () => {
      board.dataset.state = '';
      cursor.dataset.state = '';
      strokes.forEach(stroke => { stroke.style.visibility = 'hidden'; });
    };
    const stop = () => {
      timers.forEach(timer => window.clearTimeout(timer));
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', leave);
    };
    const scatter = () => {
      stop();
      board.dataset.state = 'gone';
      cursor.dataset.state = 'caught';
      later(GONE_MS, wipe);
    };
    /** 表紙に着いたら話す。本文へ戻ったら、もう何も言わない */
    const scold = (tries: number) => {
      if (scolded.current || !tries) return;
      later(FLED_MS, () => {
        // ほかの話の途中なら、終わるのを待つ。
        if (!atCover() || !flee()) return scold(tries - 1);
        scolded.current = true;
      });
    };
    // ほかの章を読んでいる人の前には、書かない。残しもしない。
    const leave = () => {
      if (chapter.getBoundingClientRect().top <= window.innerHeight) return;
      if (writing) return scatter();
      stop();
      if (answered.current === offers) scold(FLED_TRIES);
      answered.current = offers;
    };
    const write = () => {
      writing = true;
      board.dataset.state = 'writing';
      cursor.dataset.state = 'following';
      const started = performance.now();
      const step = () => {
        // 動きを減らす設定の人には、書いていく様子を省いて、書き終えたものだけを見せる。
        if (draw(isCalm() ? Infinity : performance.now() - started)) later(KEEP_MS, scatter);
        else frame = requestAnimationFrame(step);
      };
      step();
    };

    window.addEventListener('scroll', leave, { passive: true });
    later(OFFER_MS, () => {
      answered.current = offers;
      offer();
    });
    later(LAUGH_MS, () => { soundFX.playLaugh(true); });
    later(WRITE_MS, write);
    return () => {
      stop();
      wipe();
    };
  }, [boardRef, active, offers]);
}
