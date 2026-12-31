import { useEffect, useEffectEvent, useRef, useState, type FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { OMOTE_COPY } from '../../content/omote/copy';
import { PLEA, PLEA_LIMIT } from '../../content/omote/plea';
import { VISITOR_TALK, callByName } from '../../content/omote/visitor';
import { EXTENDED_COPY } from '../../content/section-copy';
import { isSettledNow, settleNow, useFalseThanks } from '../../hooks/useFalseThanks';
import { usePounding } from '../../hooks/usePounding';
import { DARK_MS } from '../../lib/nightmare';
import { watchView } from '../../lib/in-view';
import { Decay } from './Decay';
import { EndingChoices, type Choice } from './EndingChoices';
import { TornText } from './TornText';

/** level は、2 つの問いを合わせて問い詰められた回数。暗さ・ボタンのいたずら・叩く音を決める。refusals は、問いごとに断った回数。問い詰める台詞は、これで 1 つめから順に進む。
 * pressed は、いまの質問が問い詰める台詞か（すなおに答えて次の質問へ進むと false） */
interface Stage { step: 'real' | 'know'; level: number; refusals: Record<'real' | 'know', number>; pressed: boolean }
/** 悪夢が済んだあとの、お礼の乱れ具合。言うつもりのなかった言葉までは混ざらない強さにする */
const TORN_LEVEL = 2;
const START: Stage = { step: 'real', level: 0, refusals: { real: 0, know: 0 }, pressed: false };

/**
 * 表版の終わり。表紙のうさぎが「最後に聞きたいことがある」と言っていた、その問いかけ。
 * 「真実ではない」「知りたい」と答えた人だけが、謎解きへ進む。ほかの答えでは何度も問い詰められ、そのたびに画面が暗く汚れ、断るほうのボタンが鍵をかけられたり、消えて隣と入れ替わったりする（EndingChoices）。箱は向こう側から叩かれ、やがて泣き声がする（hooks/usePounding.ts）。
 * PLEA_LIMIT 回断りきった人は、画面が一度こわれてから、何もなかったようにお礼を言われて終わる。そのあと、見えない所から本文が溶けていく（hooks/useMelting.ts）。上へ戻ると悪夢が始まる（lib/nightmare.ts）。
 * 悪夢が済んだ人（settled）には、はじめからお礼を出す。ただ、ときどき故障して、その下にあった問いかけとボタンが出てきては、また消える（hooks/useFalseThanks.ts）。
 * 断られても問い詰めず、お礼に戻る。一度答えた人には、読み込み直すまで、もう故障しない（calmed）。
 */
export const OmoteEnding: FC<{
  locale: Locale;
  /** うさぎに名乗った名前。知っていれば、名前を呼んで尋ねる */
  name: string;
  /** 前に来たとき、もう答えてくれたか */
  asked: boolean;
  /** 問いかけが目に入った */
  onAsk: () => void;
  /** 問い詰められている度合い（0〜1）が変わった */
  onPressed: (rage: number) => void;
  /** 断りきって、お礼を言われたあとか */
  finished: boolean;
  settled: boolean;
  /** 断りきった瞬間。画面を一度こわす */
  onSnap: () => void;
  onFinish: () => void;
  /** 問い詰められずに断って、お礼を言われた */
  onLeave: () => void;
  onAwake: () => void;
}> = ({ locale, name, asked, onAsk, onPressed, finished, settled, onSnap, onFinish, onLeave, onAwake }) => {
  const t = OMOTE_COPY[locale];
  const plea = PLEA[locale];
  const cardRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLParagraphElement>(null);
  const [{ step, level, refusals, pressed }, setStage] = useState(START);
  const [snapped, setSnapped] = useState(false);
  /** 悪夢が済んだあとの問いかけに、もう答えたか */
  const [calmed, setCalmed] = useState(isSettledNow);
  /** 問いかけが目に入ったか */
  const [met, setMet] = useState(false);
  /** お礼が故障して、問いかけと入れ替わり続けている間。「真実ではない」と答えた人には、もう隠さない */
  const torn = settled && !calmed && !finished && step === 'real';
  const asking = useFalseThanks(torn && met, cardRef);
  usePounding(cardRef, snapped ? 0 : level);

  const ask = useEffectEvent(onAsk);
  useEffect(() => {
    const title = titleRef.current;
    if (!title) return;
    const observer = watchView(entry => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setMet(true);
      ask();
    }, { threshold: 1 });
    observer.observe(title);
    return () => observer.disconnect();
  }, []);

  const press = useEffectEvent(onPressed);
  useEffect(() => {
    press(level / PLEA_LIMIT);
    return () => press(0);
  }, [level]);

  // ここから離れたら、暗がりも汚れも消して、最初の質問に戻す。
  useEffect(() => {
    const card = cardRef.current;
    if (!card || !level) return;
    const observer = watchView(entry => {
      if (!entry.isIntersecting) setStage(START);
    }, { rootMargin: '-15% 0px' });
    observer.observe(card);
    return () => observer.disconnect();
  }, [level]);

  const finish = useEffectEvent(onFinish);
  useEffect(() => {
    if (!snapped) return;
    const timer = window.setTimeout(() => {
      setSnapped(false);
      setStage(START);
      finish();
    }, DARK_MS);
    return () => window.clearTimeout(timer);
  }, [snapped]);

  function refuse() {
    if (snapped) return;
    if (settled) {
      settleNow();
      setCalmed(true);
      setStage(START);
      onLeave();
      return;
    }
    if (level < PLEA_LIMIT) {
      setStage({ step, level: level + 1, refusals: { ...refusals, [step]: refusals[step] + 1 }, pressed: true });
      return;
    }
    setSnapped(true);
    onSnap();
  }
  // こわれている間に、もう片方の答えを押しても進めない。
  const unlessSnapped = (choose: () => void) => () => { if (!snapped) choose(); };

  const { title, choices }: { title: string; choices: Choice[] } = finished || (settled && calmed) ? { title: EXTENDED_COPY[locale].endingTitle, choices: [] } : {
    real: {
      title: pressed ? plea.real[refusals.real - 1] : asked ? VISITOR_TALK[locale].askRealAgain(name) : name ? VISITOR_TALK[locale].askReal(name) : t.askReal,
      choices: [{ label: t.real, onChoose: refuse, refusal: true }, { label: t.notReal, onChoose: unlessSnapped(() => setStage({ step: 'know', level, refusals, pressed: false })) }],
    },
    know: { title: pressed ? plea.know[refusals.know - 1] : t.askKnow, choices: [{ label: t.wantToKnow, onChoose: unlessSnapped(onAwake) }, { label: t.noThanks, onChoose: refuse, refusal: true }] },
  }[step];
  const spoken = pressed ? callByName(title, name) : title;
  const shown = torn && !asking ? EXTENDED_COPY[locale].endingTitle : spoken;

  return (
    <div ref={cardRef} className="max-w-4xl mx-auto px-6 pt-14 pb-6 card-3d-console">
      {/* 台詞の長さが変わっても、ボタンの位置が動かないように高さを取っておく */}
      <p ref={titleRef} aria-live={torn ? 'off' : 'polite'} className="min-h-36 sm:min-h-28 grid place-items-center font-editorial text-2xl sm:text-4xl font-semibold tracking-tight leading-normal">
        <span key={torn ? 'torn' : spoken} className="omote-ending-title">
          <span className="sr-only">{spoken}</span>
          <TornText text={shown} level={torn && met ? TORN_LEVEL : level} slips={plea.slips} />
        </span>
      </p>
      <div className="omote-flicker" data-hidden={(torn && !asking) || undefined}>
        <EndingChoices choices={choices} level={level} />
      </div>
      {level > 0 && <Decay rage={level / PLEA_LIMIT} focusRef={titleRef} />}
    </div>
  );
};
