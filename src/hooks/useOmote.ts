import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
  clearMark, currentVisit, readMark, readSearching, readUnsealed,
  saveMark, saveSearching, saveUnsealed, saveVisit,
  type SeenPoint,
} from '../lib/omote';
import { freshStart } from '../lib/fresh-start';
import { previewEntry } from '../lib/preview-entry';
import { signGuestbook } from '../lib/guestbook';
import { takeOpenLink, watchOpenLink } from '../lib/open-link';
import { endedByReload, readNightmare, saveNightmare, struggle, wakeUp, type Nightmare } from '../lib/nightmare';
import { readVisitor, saveVisitor, type Visitor } from '../lib/omote-visitor';
import { readAbsence, saveLastVisit } from '../lib/visitor-traces';
import { useKnocking } from './useKnocking';

const SITE_TITLE = 'Sora | Game Design Portfolio';
const PLAIN_TITLE = 'Game Design Portfolio';

/**
 * 表版（ところどころ伏せられた作品集と、その奥の謎解き）と里版（本来のサイト）の切り替え。
 * 作品や記事への直接リンクで来た人と、アドレスに #open を付けて開いた人（lib/open-link.ts）には、謎解きをはさまずに里版を見せる。
 */
export function useOmote(startsAtTop: boolean) {
  const [sealed, setSealed] = useState(() => {
    takeOpenLink();
    return startsAtTop && !readUnsealed();
  });
  useEffect(watchOpenLink, []);
  // 試遊中は、表に戻したあとにブラウザの履歴をたどっても、表示をアドレスに合わせる。
  useEffect(() => {
    if (!previewEntry) return;
    const restore = () => setSealed(!readUnsealed());
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);
  /** 最後の問いかけに「知りたい」と答えて、名前を探しているか */
  const [searching, setSearching] = useState(readSearching);
  /** 前に来てから、どれだけ経ったか */
  const [absence] = useState(() => readAbsence());
  /** 最後の問いを断りきった人の悪夢。作品や記事への直接リンクで来ただけなら、抜け出そうとした回数に数えない */
  const [nightmare, setNightmare] = useState(() => (sealed ? wakeUp() : readNightmare()));
  /** 悪夢が終わって、何もかも元どおりになった回数。見た所も話も、はじめて開いたときからやり直す（omote/OmoteEntrance が作り直す） */
  const [reborn, setReborn] = useState(() => {
    if (!sealed || !endedByReload()) return 0;
    clearMark();
    return 1;
  });
  /** 「はじめから」を選んだ回数と、いまの話がそこから始まったものか */
  const [restarts, setRestarts] = useState({ count: 0, fresh: false });
  // うさぎにとっては、また新しく来た人になる。
  const [visits, setVisits] = useState(() => currentVisit() + reborn);
  const dream = (next: Nightmare) => {
    saveNightmare(next);
    setNightmare(next);
  };
  /** ページを開いたときに残っていた記録と、開いてから見た所 */
  const [mark, setMark] = useState(readMark);
  const [seen, setSeen] = useState<SeenPoint[]>([]);
  /** 電球が割れて、画面が暗いままになったか。覚えておかないので、読み込み直すと、また点いている */
  const [lampOut, setLampOut] = useState(false);
  /** うさぎに名乗った名前と、どこから来たか */
  const [visitor, setVisitor] = useState(readVisitor);
  const pass = useCallback((point: SeenPoint) => {
    if (point !== 'poster') saveMark(point);
    setSeen(before => before.includes(point) ? before : [...before, point]);
  }, []);

  // 描画の前に変えて、里版の題名（答えの名前）が一瞬でも見えるのを防ぐ。
  useLayoutEffect(() => { document.title = sealed ? PLAIN_TITLE : SITE_TITLE; }, [sealed]);

  useKnocking(sealed, lampOut);
  useEffect(() => { 
    if (!sealed) return;
    saveVisit(visits);
    saveLastVisit();
  }, [sealed, visits]);

  return {
    sealed, searching: sealed && searching, nightmare, reborn: reborn > 0, lampOut,
    /** 表版をまるごと作り直した回数 */
    begun: reborn + restarts.count,
    /** 探すのをやめて、はじめから見直しているか */
    restarted: restarts.fresh,
    visits, absence, mark, seen, pass, visitor,
    meet(next: Visitor) {
      saveVisitor(next);
      setVisitor(next);
      void signGuestbook(next);
    },
    /** 最後の問いかけに答えて、お礼を言われた */
    leave: () => pass('answered'),
    /** 最後の問いを断りきった。ここから悪夢が始まる */
    fallAsleep() {
      saveMark('answered');
      dream({ state: 'during', tries: 0 });
    },
    /** 悪夢の中で、目を閉じる。最後の 1 回なら、開けたときには、何もかも元どおりになっている */
    struggle() {
      const next = struggle(nightmare);
      dream(next);
      if (next.state !== 'over') return;
      clearMark();
      setMark('');
      setSeen([]);
      setLampOut(false);
      setVisits(visits + 1);
      setReborn(reborn + 1);
      window.scrollTo(0, 0);
    },
    /** 最後の問いかけに「知りたい」と答えた。同じページのまま、名前を探し始める */
    search() {
      saveMark('answered');
      saveSearching(true);
      setSearching(true);
    },
    breakLamp: () => setLampOut(true),
    unseal() {
      saveUnsealed(true);
      setLampOut(false);
      setSealed(false);
      window.scrollTo(0, 0);
    },
    /** 探すのをやめて、はじめからにする。異変も、見た所も、話した台詞も残さない。ただ、うさぎは、やめたことを覚えている（content/omote/regulars.ts の restart） */
    startOver() {
      saveSearching(false);
      clearMark();
      freshStart();
      setMark('');
      setSeen([]);
      setSearching(false);
      setLampOut(false);
      setRestarts(({ count }) => ({ count: count + 1, fresh: true }));
      window.scrollTo(0, 0);
    },
    /** 里版から、表版の最初の姿に戻す。済んだ悪夢だけは、済んだままにする */
    reseal() {
      freshStart();
      setRestarts(({ count }) => ({ count, fresh: false }));
      saveUnsealed(false);
      saveSearching(false);
      clearMark();
      setMark('');
      setSeen([]);
      setSearching(false);
      setLampOut(false);
      setSealed(true);
      window.scrollTo(0, 0);
    },
  };
}

export type Omote = ReturnType<typeof useOmote>;
